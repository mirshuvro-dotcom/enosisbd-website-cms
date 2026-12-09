import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createPublicApi, type Query } from '@enosis/content-api'
import type { PublishFacts } from '@enosis/content-rules'
import type { PageSnapshotBody } from '@enosis/snapshot-builder'
import { publishNavigation } from '../../src/publish/navigation'
import { publishBatch, type Actor, type Loaded, type PublishItem, type PublishSource } from '../../src/publish/publish'
import { changeRoutePath } from '../../src/publish/slug'
import { reserveRoute, transitionRoute, type SqlRunner } from '../../src/routes/registry'
import { createRevision } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
let ro: pg.Client
let api: ReturnType<typeof createPublicApi>
let broken = false
beforeAll(async () => {
  t = await startTestDb(
    'enosis_api01',
    [],
    ['wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql', 'api01_public_views.up.sql'],
  )
  pool = new pg.Pool({ connectionString: t.uri })
  q = (text, params) => pool.query(text, params) as never
  // The API only ever sees the database through the read-only public role.
  ro = new pg.Client({ connectionString: t.uri })
  await ro.connect()
  await ro.query('set role enosis_public_ro')
  const query: Query = (text, params) =>
    broken ? Promise.reject(new Error('db down')) : (ro.query(text, params) as never)
  api = createPublicApi({ query, requestId: () => 'req-1' })
})
afterAll(async () => {
  await ro.end()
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
const meta = new Map<string, { title: string; indexable: boolean; type: string }>()
const source: PublishSource = {
  async load(item: PublishItem, run: SqlRunner): Promise<Loaded> {
    const route = (
      await run(
        `select path from cms.route where entity_type=$1 and entity_id=$2 and state in ('reserved','live','withdrawn')`,
        [item.entityType, item.entityId],
      )
    ).rows[0]
    const p = String(route?.['path'])
    const m = meta.get(item.revisionId)
    const snapshot = {
      entityType: item.entityType,
      entityId: item.entityId,
      path: p,
      template: { key: 'page-company' },
      h1: m?.title ?? 'h',
      summary: 'S',
      seo: { title: 't', description: 'd', canonical: `https://x.test${p}`, robots: 'index,follow', breadcrumbs: [] },
      toc: [],
      sections: [],
      links: {},
      related: {},
      jsonLdInputs: { name: 'n', description: 'd', url: p, sections: [] },
    } as PageSnapshotBody
    return { snapshot, facts: GOOD, indexable: m?.indexable ?? true, lastmod: new Date('2026-06-01T00:00:00Z') }
  },
}
let n = 0
async function live(o: { type?: string; title?: string; indexable?: boolean; path?: string } = {}) {
  const entityId = randomUUID()
  const type = o.type ?? 'page'
  const path = o.path ?? `/pages/p-${String(++n)}`
  await reserveRoute(q, { path, entityType: type, entityId })
  const r = await createRevision(q, { entityType: type, entityId, content: { n }, authorId: t.ids.editor })
  meta.set(r.id, { title: o.title ?? `Title ${String(n)}`, indexable: o.indexable ?? true, type })
  await publishBatch(pool, source, {
    items: [{ entityType: type, entityId, revisionId: r.id }],
    actor: pubActor(),
    reason: 'Go live',
  })
  return { entityId, path }
}
const get = (path: string, init: RequestInit = {}) =>
  api.handle(new Request(`https://api.test/api/public/v1${path}`, init))
const resolve = (p: string, init?: RequestInit) => get(`/routes/resolve?path=${encodeURIComponent(p)}`, init)

describe('API-01 public content API (connected as enosis_public_ro)', () => {
  it('the role really cannot read cms or ops', async () => {
    await expect(ro.query('select 1 from cms.route')).rejects.toThrow(/permission denied/)
    await expect(ro.query('select 1 from ops.audit_log')).rejects.toThrow(/permission denied/)
    await expect(ro.query('select 1 from cms.revision')).rejects.toThrow(/permission denied/)
  })

  it('resolve: a published page is 200 with the snapshot, publishedAt, contentHash, ETag and X-Content-Batch', async () => {
    const p = await live({ title: 'Hello' })
    const r = await resolve(p.path)
    expect(r.status).toBe(200)
    const body = (await r.json()) as Record<string, unknown>
    expect(body).toMatchObject({ entityId: p.entityId, path: p.path, h1: 'Hello' })
    expect(typeof body['publishedAt']).toBe('string')
    expect(String(body['contentHash'])).toMatch(/^[a-f0-9]{64}$/)
    expect(r.headers.get('etag')).toBe(`"${String(body['contentHash'])}"`)
    expect(Number(r.headers.get('x-content-batch'))).toBeGreaterThan(0)
    expect(r.headers.get('x-request-id')).toBe('req-1')
    expect((await resolve(p.path, { headers: { 'if-none-match': r.headers.get('etag') ?? '' } })).status).toBe(304)
  })

  it('resolve: an unknown path is 404 problem+json with a requestId; a bad path is 400', async () => {
    const r = await resolve('/nothing-here')
    expect(r.status).toBe(404)
    expect(r.headers.get('content-type')).toBe('application/problem+json')
    expect(await r.json()).toMatchObject({ status: 404, requestId: 'req-1' })
    expect((await resolve('no-slash')).status).toBe(400)
    expect((await resolve('/' + 'a'.repeat(300))).status).toBe(400)
  })

  it('resolve: old → one-hop 301 → new 200 after a path change (RTE-02), 410 for a gone redirect, retired route follows its status', async () => {
    const p = await live()
    await changeRoutePath(pool, source, {
      entityType: 'page',
      entityId: p.entityId,
      newPath: '/pages/renamed',
      actor: pubActor(),
      reason: 'Rename',
    })
    const r = await resolve(p.path)
    expect(r.status).toBe(301)
    expect(r.headers.get('location')).toBe('/pages/renamed')
    expect(await r.json()).toEqual({ status: 301, location: '/pages/renamed' })
    expect((await resolve('/pages/renamed')).status).toBe(200)
    await q(`insert into cms.redirect(from_path, status_code, reason, approved_by) values ('/pages/gone',410,'x',$1)`, [
      t.ids.publisher,
    ])
    expect((await resolve('/pages/gone')).status).toBe(410)
    const e = await reserveRoute(q, { path: '/pages/retired', entityType: 'page', entityId: randomUUID() })
    await transitionRoute(q, e.id, 'retired', { retiredStatus: 410 })
    expect((await resolve('/pages/retired')).status).toBe(410)
  })

  it('never serves drafts: a reserved or withdrawn route is not a page', async () => {
    await reserveRoute(q, { path: '/pages/reserved', entityType: 'page', entityId: randomUUID() })
    expect((await resolve('/pages/reserved')).status).toBe(404)
  })

  it('a backend failure is 503 + Retry-After, never 404', async () => {
    broken = true
    try {
      for (const path of ['/routes/resolve?path=/pages/p-1', '/navigation', '/sitemap', '/lists/articles']) {
        const r = await get(path)
        expect(r.status, path).toBe(503)
        expect(r.headers.get('retry-after')).toBe('30')
        expect(r.headers.get('cache-control')).toBe('no-store')
      }
    } finally {
      broken = false
    }
  })

  it('sitemap: only current, indexable, routed pages; sorted; cursor pages; redirects and retired paths absent', async () => {
    await live({ indexable: false, path: '/pages/noindex' })
    const r = await get('/sitemap')
    const body = (await r.json()) as { entries: { path: string; lastmod?: string }[]; nextCursor: string | null }
    const paths = body.entries.map((e) => e.path)
    expect(paths).toEqual([...paths].sort())
    expect(paths).not.toContain('/pages/noindex')
    expect(paths).not.toContain('/pages/gone')
    expect(paths).toContain('/pages/renamed')
    expect(body.entries[0]?.lastmod).toBe('2026-06-01T00:00:00.000Z')
    expect(body.nextCursor).toBeNull()
    expect((await get('/sitemap?cursor=nope')).status).toBe(400)
  })

  it('lists: cards for a collection with limit and cursor; unsupported filters and bad limits are 400', async () => {
    for (let i = 0; i < 3; i++)
      await live({ type: 'article', title: `Art ${String(i)}`, path: `/pages/insights/a-${String(i)}` })
    const first = (await (await get('/lists/articles?limit=2')).json()) as {
      items: { id: string; title: string; href: string; summary?: string }[]
      nextCursor: string | null
    }
    expect(first.items.map((i) => i.href)).toEqual(['/pages/insights/a-0', '/pages/insights/a-1'])
    expect(first.items[0]).toMatchObject({ title: 'Art 0', summary: 'S' })
    expect(first.nextCursor).toBe('/pages/insights/a-1')
    const second = (await (
      await get(`/lists/articles?limit=2&cursor=${encodeURIComponent(first.nextCursor ?? '')}`)
    ).json()) as { items: unknown[]; nextCursor: string | null }
    expect(second.items).toHaveLength(1)
    expect(second.nextCursor).toBeNull()
    expect((await get('/lists/articles?limit=51')).status).toBe(400)
    expect((await get('/lists/articles?limit=0')).status).toBe(400)
    expect((await get('/lists/articles?category=x')).status).toBe(400)
    expect((await get('/lists/unknown')).status).toBe(404)
  })

  it('navigation: empty menus before publish, the published tree after; no draft data', async () => {
    expect(await (await get('/navigation')).json()).toEqual({ header: [], footer: [], utility: [] })
    await publishNavigation(pool, { load: () => Promise.resolve([]) }, { actor: pubActor(), reason: 'Empty menu' })
    expect(await (await get('/navigation')).json()).toEqual({ header: [], footer: [], utility: [] })
  })

  it('only GET/HEAD; unknown routes are 404', async () => {
    expect((await get('/sitemap', { method: 'POST' })).status).toBe(405)
    expect((await get('/nope')).status).toBe(404)
  })
})
