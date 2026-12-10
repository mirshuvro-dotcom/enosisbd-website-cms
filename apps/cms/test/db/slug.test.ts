import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { PublishFacts } from '@enosis/content-rules'
import type { PageSnapshotBody } from '@enosis/snapshot-builder'
import {
  publishBatch,
  PublishError,
  type Actor,
  type Loaded,
  type PublishItem,
  type PublishSource,
} from '../../src/publish/publish'
import { changeRoutePath } from '../../src/publish/slug'
import { reserveRoute, resolvePath, type SqlRunner } from '../../src/routes/registry'
import { createRevision } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb(
    'enosis_rte02',
    [],
    ['wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql'],
  )
  pool = new pg.Pool({ connectionString: t.uri })
  q = (text, params) => pool.query(text, params) as never
})
afterAll(async () => {
  await pool.end()
  await t.stop()
})

const pubActor = (): Actor => ({ id: t.ids.publisher, roles: ['publisher'] })
const GOOD: PublishFacts = {
  indexable: true,
  h1: 'A page title',
  metaTitle: 'A page title for the test suite',
  sections: [{ id: 's', type: 'offering', primary: true }],
  metaDescription:
    'A meta description that is long enough to avoid the length warning in the validator for this test page.',
}
/** Like pageSource: the path comes from the route registry, links resolve against CURRENT published snapshots. */
const refsOf = new Map<string, string[]>()
let blockedRevision: string | null = null
const source: PublishSource = {
  async load(item: PublishItem, run: SqlRunner): Promise<Loaded> {
    const route = (
      await run(
        `select path from cms.route where entity_type=$1 and entity_id=$2 and state in ('reserved','live','withdrawn')`,
        [item.entityType, item.entityId],
      )
    ).rows[0]
    const path = String(route?.['path'])
    const links: PageSnapshotBody['links'] = {}
    for (const ref of refsOf.get(item.revisionId) ?? []) {
      const cur = (await run(`select path from pub.snapshot where entity_id=$1 and is_current`, [ref])).rows[0]
      if (cur) links[ref] = { path: String(cur['path']), title: 't' }
    }
    const snapshot = {
      entityType: 'page',
      entityId: item.entityId,
      path,
      template: { key: 'page-company' },
      h1: 'h',
      seo: {
        title: 't',
        description: 'd',
        canonical: `https://x.test${path}`,
        robots: 'index,follow',
        breadcrumbs: [],
      },
      toc: [],
      sections: [],
      links,
      related: {},
      jsonLdInputs: { name: 'n', description: 'd', url: path, sections: [] },
    } as PageSnapshotBody
    return {
      snapshot,
      facts: item.revisionId === blockedRevision ? { ...GOOD, h1: '' } : GOOD,
      indexable: true,
      lastmod: null,
    }
  },
}
let n = 0
async function livePage(refs: string[] = []) {
  const entityId = randomUUID()
  const path = `/s/page-${String(++n)}`
  await reserveRoute(q, { path, entityType: 'page', entityId })
  const r = await createRevision(q, { entityType: 'page', entityId, content: { n }, authorId: t.ids.editor })
  refsOf.set(r.id, refs)
  await publishBatch(pool, source, {
    items: [{ entityType: 'page', entityId, revisionId: r.id }],
    actor: pubActor(),
    reason: 'Go live',
  })
  return { entityId, path, revisionId: r.id }
}
const change = (entityId: string, newPath: string, extra: Partial<Parameters<typeof changeRoutePath>[2]> = {}) =>
  changeRoutePath(pool, source, {
    entityType: 'page',
    entityId,
    newPath,
    actor: pubActor(),
    reason: 'Rename for clarity',
    ...extra,
  })
const snap = async (entityId: string) =>
  (await q(`select path, payload->'links' as links from pub.snapshot where entity_id=$1 and is_current`, [entityId]))
    .rows[0]

describe('RTE-02 slug change', () => {
  it('old → one-hop 301 → new 200; the old route is retired and the new one is live', async () => {
    const a = await livePage()
    const res = await change(a.entityId, '/s/renamed-a')
    expect(res.oldPath).toBe(a.path)
    expect(await resolvePath(q, a.path)).toEqual({ kind: 'redirect', to: '/s/renamed-a', status: 301 })
    expect((await resolvePath(q, '/s/renamed-a')).kind).toBe('live')
    expect((await snap(a.entityId))?.['path']).toBe('/s/renamed-a')
    const old = (await q('select state, retired_status from cms.route where path=$1', [a.path])).rows[0]
    expect(old).toEqual({ state: 'retired', retired_status: 410 })
    // the old snapshot is no longer current, so the sitemap (current, indexable snapshots) lists only the new path
    expect((await q(`select 1 from pub.snapshot where path=$1 and is_current`, [a.path])).rows).toHaveLength(0)
  })

  it('rewrites links: pages that link to it are republished with the new path', async () => {
    const target = await livePage()
    const referrer = await livePage([target.entityId])
    expect((await snap(referrer.entityId))?.['links']).toEqual({ [target.entityId]: { path: target.path, title: 't' } })
    const res = await change(target.entityId, '/s/renamed-target')
    expect(res.republished.map((r) => r.entityId)).toEqual([referrer.entityId])
    expect((await snap(referrer.entityId))?.['links']).toEqual({
      [target.entityId]: { path: '/s/renamed-target', title: 't' },
    })
  })

  it('repoints earlier redirects so there is never a chain', async () => {
    const a = await livePage()
    await change(a.entityId, '/s/b-1')
    await change(a.entityId, '/s/b-2')
    expect(await resolvePath(q, a.path)).toEqual({ kind: 'redirect', to: '/s/b-2', status: 301 })
    expect(await resolvePath(q, '/s/b-1')).toEqual({ kind: 'redirect', to: '/s/b-2', status: 301 })
    const chains = (await q(`select 1 from cms.redirect r join cms.redirect r2 on r2.from_path = r.to_path`)).rows
    expect(chains).toHaveLength(0)
  })

  it('rejects collisions and loops, leaving everything as it was', async () => {
    const a = await livePage()
    const b = await livePage()
    await expect(change(a.entityId, b.path)).rejects.toMatchObject({ code: 'path_taken' })
    await expect(change(a.entityId, a.path)).rejects.toMatchObject({ code: 'unchanged_path' })
    await expect(change(a.entityId, '/Bad Path/')).rejects.toMatchObject({ code: 'invalid_path' })
    expect((await resolvePath(q, a.path)).kind).toBe('live')
    // going back to a retired path is refused: retired paths are never reused (no A → B → A loop)
    await change(a.entityId, '/s/elsewhere')
    await expect(change(a.entityId, a.path)).rejects.toMatchObject({ code: 'path_taken' })
    expect(await resolvePath(q, a.path)).toEqual({ kind: 'redirect', to: '/s/elsewhere', status: 301 })
  })

  it('is all-or-nothing: a referrer that fails validation rolls the whole change back', async () => {
    const target = await livePage()
    const referrer = await livePage([target.entityId])
    blockedRevision = referrer.revisionId
    try {
      await expect(change(target.entityId, '/s/should-not-happen')).rejects.toBeInstanceOf(PublishError)
    } finally {
      blockedRevision = null
    }
    expect((await resolvePath(q, target.path)).kind).toBe('live')
    expect((await q(`select 1 from cms.route where path='/s/should-not-happen'`)).rows).toHaveLength(0)
    expect((await q(`select 1 from cms.redirect where from_path=$1`, [target.path])).rows).toHaveLength(0)
    expect((await snap(target.entityId))?.['path']).toBe(target.path)
  })

  it('a never-published (reserved) route just moves; no redirect, no batch', async () => {
    const entityId = randomUUID()
    await reserveRoute(q, { path: '/s/draft-only', entityType: 'page', entityId })
    const res = await change(entityId, '/s/draft-moved')
    expect(res.batchId).toBeNull()
    expect((await q(`select path, state from cms.route where entity_id=$1`, [entityId])).rows).toEqual([
      { path: '/s/draft-moved', state: 'reserved' },
    ])
    expect((await q(`select 1 from cms.redirect where from_path='/s/draft-only'`)).rows).toHaveLength(0)
  })

  it('a document with no route gets its first path reserved (typed by the publisher), audited; collisions and bad paths are refused', async () => {
    const entityId = randomUUID()
    const res = await change(entityId, `/s/first-${String(++n)}`, { reason: 'Initial path' })
    expect(res).toMatchObject({ batchId: null, oldPath: '' })
    expect((await q(`select state from cms.route where entity_id=$1`, [entityId])).rows).toEqual([
      { state: 'reserved' },
    ])
    expect(
      (await q(`select reason from ops.audit_log where action='route.reserve' and after->>'entityId'=$1`, [entityId]))
        .rows,
    ).toEqual([{ reason: 'Initial path' }])
    const other = randomUUID()
    await expect(change(other, res.newPath)).rejects.toMatchObject({ code: 'path_taken' })
    await expect(change(other, 'Not A Path')).rejects.toMatchObject({ code: 'invalid_path' })
    expect((await q(`select 1 from cms.route where entity_id=$1`, [other])).rows).toHaveLength(0)
  })

  it('needs the publisher role and a reason; audits the change; one invalidation event covers old and new paths', async () => {
    const a = await livePage()
    await expect(change(a.entityId, '/s/x1', { actor: { id: t.ids.editor, roles: ['editor'] } })).rejects.toMatchObject(
      { code: 'forbidden' },
    )
    await expect(change(a.entityId, '/s/x1', { reason: ' ' })).rejects.toMatchObject({ code: 'reason_required' })
    const res = await change(a.entityId, '/s/x2')
    const audit = (
      await q(`select actor_id, reason, after from ops.audit_log where action='route.change' order by id desc limit 1`)
    ).rows[0]
    expect(audit?.['actor_id']).toBe(t.ids.publisher)
    expect(audit?.['reason']).toBe('Rename for clarity')
    const ev = (
      await q(`select payload from ops.outbox_event where idempotency_key=$1`, [`batch:${String(res.batchId)}`])
    ).rows[0]
    expect((ev?.['payload'] as { tags: string[] }).tags).toEqual(
      expect.arrayContaining([`page:${a.path}`, 'page:/s/x2', 'sitemap']),
    )
  })
})
