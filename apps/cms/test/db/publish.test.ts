import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { PublishFacts } from '@enosis/content-rules'
import type { PageSnapshotBody } from '@enosis/snapshot-builder'
import {
  PublishError,
  publishBatch,
  rollbackBatch,
  type Actor,
  type Loaded,
  type PublishItem,
  type PublishSource,
} from '../../src/publish/publish'
import { cancelSchedule, runDueSchedules, schedulePublish } from '../../src/publish/schedule'
import { publicationRoutes, withdrawPublication } from '../../src/publish/visibility'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { createRevision } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb(
    'enosis_pub02',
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

const publisher = (): Actor => ({ id: t.ids.publisher, roles: ['publisher'] })
const editor = (): Actor => ({ id: t.ids.editor, roles: ['editor'] })
const GOOD: PublishFacts = {
  indexable: true,
  h1: 'A page title',
  metaTitle: 'A page title for the test suite',
  sections: [{ id: 's', type: 'offering', primary: true }],
  metaDescription:
    'A meta description that is long enough to avoid the length warning in the validator for this test page.',
}
const body = (path: string, marker: string): PageSnapshotBody => ({
  entityType: 'page',
  entityId: 'x',
  path,
  template: { key: 'page-company' },
  h1: marker,
  seo: { title: marker, description: 'd', canonical: `https://x.test${path}`, robots: 'index,follow', breadcrumbs: [] },
  toc: [],
  sections: [],
  links: {},
  related: {},
  jsonLdInputs: { name: marker, description: 'd', url: path, sections: [] },
})

interface Fx {
  path: string
  marker: string
  facts?: Partial<PublishFacts>
  fail?: boolean
}
const fixtures = new Map<string, Fx>()
const source: PublishSource = {
  load(item: PublishItem): Promise<Loaded> {
    const f = fixtures.get(item.revisionId)
    if (!f) return Promise.reject(new Error('no fixture'))
    if (f.fail) return Promise.reject(new Error('injected failure'))
    return Promise.resolve({
      snapshot: body(f.path, f.marker),
      facts: { ...GOOD, ...f.facts },
      indexable: true,
      lastmod: new Date('2026-06-01T00:00:00Z'),
    })
  },
}
let n = 0
async function entity(path?: string) {
  const entityId = randomUUID()
  const p = path ?? `/pub/page-${String(++n)}`
  await reserveRoute(q, { path: p, entityType: 'page', entityId })
  return { entityId, path: p }
}
async function revision(
  e: { entityId: string; path: string },
  marker: string,
  o: Partial<Fx> = {},
): Promise<PublishItem> {
  const r = await createRevision(q, {
    entityType: 'page',
    entityId: e.entityId,
    content: { marker, n: Math.random() },
    authorId: t.ids.editor,
  })
  fixtures.set(r.id, { path: e.path, marker, ...o })
  return { entityType: 'page', entityId: e.entityId, revisionId: r.id }
}
const pub = (items: PublishItem[], extra: Partial<Parameters<typeof publishBatch>[2]> = {}) =>
  publishBatch(pool, source, { items, actor: publisher(), reason: 'Go live', ...extra })
const current = async (entityId: string) =>
  (await q(`select payload->>'h1' as marker, batch_id from pub.snapshot where entity_id=$1 and is_current`, [entityId]))
    .rows[0]
const routeState = async (entityId: string) =>
  String((await q('select state from cms.route where entity_id=$1', [entityId])).rows[0]?.['state'])
const code = (p: Promise<unknown>) =>
  p.then(
    () => 'ok',
    (e: unknown) => (e instanceof PublishError ? e.code : String(e)),
  )

describe('PUB-02 atomic publish', () => {
  it('withdraws only the observed publication and can restore its reviewed revision', async () => {
    const page = await entity()
    const reviewed = await revision(page, 'Reviewed')
    await pub([reviewed])
    const first = (await publicationRoutes(q)).find(({ path }) => path === page.path)
    expect(first?.live).toBe(true)
    const input = { ...reviewed, snapshotId: first?.snapshotId ?? '', reason: 'Take offline locally' }
    expect(await code(withdrawPublication(pool, { ...input, actor: editor() }))).toBe('forbidden')
    await withdrawPublication(pool, { ...input, actor: publisher() })
    expect(await current(page.entityId)).toBeUndefined()
    expect(await routeState(page.entityId)).toBe('withdrawn')
    await revision(page, 'Unreviewed edit')
    await pub([reviewed], { restoreSnapshotId: input.snapshotId })
    expect((await current(page.entityId))?.['marker']).toBe('Reviewed')
    expect(await routeState(page.entityId)).toBe('live')
    expect(await code(withdrawPublication(pool, { ...input, actor: publisher() }))).toBe('superseded')
  })

  it('publishes a batch: snapshots current, routes live, audit row, committed batch with report', async () => {
    const a = await entity(),
      b = await entity()
    const r = await pub([await revision(a, 'A1'), await revision(b, 'B1')])
    expect(r.replayed).toBe(false)
    expect((await current(a.entityId))?.['marker']).toBe('A1')
    expect(await routeState(a.entityId)).toBe('live')
    expect(await routeState(b.entityId)).toBe('live')
    const batch = (
      await q('select status, kind, validation_report, committed_at from pub.publish_batch where id=$1', [r.batchId])
    ).rows[0]
    expect(batch).toMatchObject({ status: 'committed', kind: 'publish' })
    expect(batch?.['committed_at']).not.toBeNull()
    const au = (
      await q(`select actor_id, reason from ops.audit_log where action='publish.batch' and after->>'batchId'=$1`, [
        r.batchId,
      ])
    ).rows
    expect(au).toEqual([{ actor_id: t.ids.publisher, reason: 'Go live' }])
    const h = (await q('select content_hash from pub.snapshot where entity_id=$1', [a.entityId])).rows[0]
    expect(String(h?.['content_hash'])).toMatch(/^[0-9a-f]{64}$/)
  })

  it('T03: an injected failure on the second item leaves the previous snapshots live and nothing half-published', async () => {
    const a = await entity(),
      b = await entity()
    await pub([await revision(a, 'A1'), await revision(b, 'B1')])
    const next = [await revision(a, 'A2'), await revision(b, 'B2', { fail: true })]
    await expect(pub(next)).rejects.toThrow('injected failure')
    expect((await current(a.entityId))?.['marker']).toBe('A1')
    expect((await current(b.entityId))?.['marker']).toBe('B1')
    expect(
      Number((await q('select count(*) as c from pub.snapshot where entity_id=$1', [a.entityId])).rows[0]?.['c']),
    ).toBe(1)
    const failed = (
      await q(`select status, validation_report from pub.publish_batch where status='failed' order by seq desc limit 1`)
    ).rows[0]
    expect(JSON.stringify(failed?.['validation_report'])).toContain('injected failure')
  })

  it('a blocking finding blocks the whole batch and reports it per item; warnings do not block', async () => {
    const a = await entity(),
      b = await entity()
    const bad = [await revision(a, 'A1'), await revision(b, 'B1', { facts: { h1: '' } })]
    const err = await pub(bad).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(PublishError)
    expect((err as PublishError).code).toBe('validation_failed')
    expect(Object.keys((err as PublishError).report)).toHaveLength(2)
    expect(await routeState(a.entityId)).toBe('reserved') // the valid item did not go live either
    expect(await current(a.entityId)).toBeUndefined()
    const warn = await revision(a, 'A1', { facts: { copy: [{ path: 'x', text: 'Lorem ipsum' }] } })
    await expect(pub([warn])).resolves.toMatchObject({ replayed: false })
  })

  it('A-03: a waivable finding publishes with a waiver (audited); a non-waivable one does not', async () => {
    const a = await entity(),
      b = await entity()
    const waiver = { rule: 'PUB-PROOF-002', reason: 'Reference call booked', waivedBy: 'seo-reviewer' }
    const ok = await revision(a, 'A1', { facts: { proofRequired: true, approvedProofCount: 0, waivers: [waiver] } })
    const r = await pub([ok])
    const au = (
      await q(`select after from ops.audit_log where action='publish.batch' and after->>'batchId'=$1`, [r.batchId])
    ).rows[0]
    expect(JSON.stringify(au?.['after'])).toContain('PUB-PROOF-002')
    const no = await revision(b, 'B1', { facts: { h1: '', waivers: [{ ...waiver, rule: 'PUB-H1-001' }] } })
    expect(await code(pub([no]))).toBe('validation_failed')
  })

  it('needs the publisher role, a reason, a non-empty batch and distinct items', async () => {
    const a = await entity()
    const item = await revision(a, 'A1')
    expect(await code(publishBatch(pool, source, { items: [item], actor: editor(), reason: 'x' }))).toBe('forbidden')
    expect(await code(pub([item], { reason: '  ' }))).toBe('reason_required')
    expect(await code(pub([]))).toBe('empty_batch')
    expect(await code(pub([item, item]))).toBe('duplicate_item')
    expect(await current(a.entityId)).toBeUndefined()
  })

  it('refuses a snapshot whose path is not the entity route', async () => {
    const a = await entity()
    expect(await code(pub([await revision(a, 'A1', { path: '/pub/elsewhere' })]))).toBe('route_not_live')
  })

  it('is idempotent: a retry with the same key returns the same batch; concurrent retries publish once', async () => {
    const a = await entity()
    const item = await revision(a, 'A1')
    const [x, y] = await Promise.all([pub([item], { idempotencyKey: 'k1' }), pub([item], { idempotencyKey: 'k1' })])
    expect(x.batchId).toBe(y.batchId)
    const again = await pub([item], { idempotencyKey: 'k1' })
    expect(again).toMatchObject({ batchId: x.batchId, replayed: true })
    expect(
      Number((await q('select count(*) as c from pub.snapshot where entity_id=$1', [a.entityId])).rows[0]?.['c']),
    ).toBe(1)
    // The same key for a different request is a conflict, never a silent replay.
    const other = await revision(await entity(), 'B1')
    expect(await code(pub([other], { idempotencyKey: 'k1' }))).toBe('idempotency_conflict')
  })

  it('snapshots and finished batches are immutable; a snapshot may only stop being current', async () => {
    const a = await entity()
    const r = await pub([await revision(a, 'A1')])
    await expect(q(`update pub.snapshot set payload = '{}'::jsonb where entity_id=$1`, [a.entityId])).rejects.toThrow(
      /immutable/,
    )
    await expect(q(`delete from pub.snapshot where entity_id=$1`, [a.entityId])).rejects.toThrow(/never deleted/)
    await expect(q(`update pub.publish_batch set reason='x' where id=$1`, [r.batchId])).rejects.toThrow(/immutable/)
    await expect(q(`delete from pub.publish_batch where id=$1`, [r.batchId])).rejects.toThrow(/never deleted/)
    await expect(q(`update pub.snapshot set is_current = true where entity_id=$1`, [a.entityId])).rejects.toThrow(
      /immutable/,
    )
    await q(`update pub.snapshot set is_current = false where entity_id=$1`, [a.entityId])
  })

  it('batch rows need a reason and a rollback batch needs its target', async () => {
    await expect(q(`insert into pub.publish_batch(reason) values (' ')`)).rejects.toThrow(/publish_batch_reason_ck/)
    await expect(q(`insert into pub.publish_batch(reason, kind) values ('r','rollback')`)).rejects.toThrow(
      /publish_batch_rollback_ck/,
    )
  })
})

describe('PUB-02 scheduling (UTC)', () => {
  const now = new Date('2026-06-01T10:00:00Z')
  const loadActor =
    (roles: string[] = ['publisher']) =>
    (id: string) =>
      Promise.resolve({ id, roles })

  it('fires once at or after its time, re-validating at run time', async () => {
    const a = await entity()
    const item = await revision(a, 'A1')
    await schedulePublish(q, { item, runAt: new Date('2026-06-01T12:00:00Z'), actor: publisher(), now })
    expect(
      await runDueSchedules(pool, source, { now: new Date('2026-06-01T11:59:59Z'), loadActor: loadActor() }),
    ).toEqual([])
    expect(await current(a.entityId)).toBeUndefined()
    const due = new Date('2026-06-01T12:00:00Z')
    const [r1, r2] = await Promise.all([
      runDueSchedules(pool, source, { now: due, loadActor: loadActor() }),
      runDueSchedules(pool, source, { now: due, loadActor: loadActor() }),
    ])
    expect([...r1, ...r2].map((x) => x.outcome)).toEqual(['published']) // two runners, one publish
    expect((await current(a.entityId))?.['marker']).toBe('A1')
    expect(await runDueSchedules(pool, source, { now: due, loadActor: loadActor() })).toEqual([])
    const row = (await q(`select state, batch_id from cms.scheduled_publish where entity_id=$1`, [a.entityId])).rows[0]
    expect(row?.['state']).toBe('done')
  })

  it('a failing validation at run time marks the schedule failed and leaves the live snapshot', async () => {
    const a = await entity()
    await pub([await revision(a, 'A1')])
    const bad = await revision(a, 'A2', { facts: { h1: '' } })
    await schedulePublish(q, { item: bad, runAt: new Date('2026-06-02T00:00:00Z'), actor: publisher(), now })
    const [res] = await runDueSchedules(pool, source, { now: new Date('2026-06-02T00:00:01Z'), loadActor: loadActor() })
    expect(res?.outcome).toBe('failed')
    expect((await current(a.entityId))?.['marker']).toBe('A1')
    expect(
      (await q(`select state, error from cms.scheduled_publish where revision_id=$1`, [bad.revisionId])).rows[0],
    ).toMatchObject({ state: 'failed' })
  })

  it('a requester who lost the publisher role cannot publish; past times and non-publishers are rejected; cancel works', async () => {
    const a = await entity(),
      b = await entity()
    const item = await revision(a, 'A1')
    await schedulePublish(q, { item, runAt: new Date('2026-06-03T00:00:00Z'), actor: publisher(), now })
    const [res] = await runDueSchedules(pool, source, {
      now: new Date('2026-06-03T00:00:01Z'),
      loadActor: loadActor(['editor']),
    })
    expect(res?.outcome).toBe('failed')
    expect(await current(a.entityId)).toBeUndefined()
    const other = await revision(b, 'B1')
    expect(
      await code(schedulePublish(q, { item: other, runAt: new Date('2026-06-01T09:00:00Z'), actor: publisher(), now })),
    ).toBe('empty_batch')
    expect(
      await code(schedulePublish(q, { item: other, runAt: new Date('2026-07-01T00:00:00Z'), actor: editor(), now })),
    ).toBe('forbidden')
    const id = await schedulePublish(q, {
      item: other,
      runAt: new Date('2026-07-01T00:00:00Z'),
      actor: publisher(),
      now,
    })
    expect(await cancelSchedule(q, id)).toBe(true)
    expect(await cancelSchedule(q, id)).toBe(false)
    expect(
      await runDueSchedules(pool, source, { now: new Date('2026-08-01T00:00:00Z'), loadActor: loadActor() }),
    ).toEqual([])
  })
})

describe('PUB-02 rollback', () => {
  const rb = (batchId: string, extra: Partial<Parameters<typeof rollbackBatch>[1]> = {}) =>
    rollbackBatch(pool, { batchId, actor: publisher(), reason: 'Bad release', ...extra })

  it('restores the replaced snapshot as a NEW audited batch and marks the old one rolled back', async () => {
    const a = await entity()
    await pub([await revision(a, 'A1')])
    const second = await pub([await revision(a, 'A2')])
    const r = await rb(second.batchId)
    expect((await current(a.entityId))?.['marker']).toBe('A1')
    expect(r.batchId).not.toBe(second.batchId)
    expect(
      (await q('select kind, status, rollback_of from pub.publish_batch where id=$1', [r.batchId])).rows[0],
    ).toMatchObject({ kind: 'rollback', status: 'committed', rollback_of: second.batchId })
    expect((await q('select status from pub.publish_batch where id=$1', [second.batchId])).rows[0]?.['status']).toBe(
      'rolled_back',
    )
    expect(
      Number(
        (
          await q(
            `select count(*) as c from ops.audit_log where action='publish.rollback' and after->>'rollbackOf'=$1`,
            [second.batchId],
          )
        ).rows[0]?.['c'],
      ),
    ).toBe(1)
    expect(await code(rb(second.batchId))).toBe('already_rolled_back')
  })

  it('rolling back a first publication withdraws the page (route withdrawn, no current snapshot)', async () => {
    const a = await entity()
    const first = await pub([await revision(a, 'A1')])
    await rb(first.batchId)
    expect(await current(a.entityId)).toBeUndefined()
    expect(await routeState(a.entityId)).toBe('withdrawn')
  })

  it('refuses when the entity was published again since, and needs the publisher role and a reason', async () => {
    const a = await entity()
    const first = await pub([await revision(a, 'A1')])
    await pub([await revision(a, 'A2')])
    expect(await code(rb(first.batchId))).toBe('superseded')
    expect((await current(a.entityId))?.['marker']).toBe('A2') // refusal changed nothing
    expect(await code(rb(first.batchId, { actor: editor() }))).toBe('forbidden')
    expect(await code(rb(first.batchId, { reason: '' }))).toBe('reason_required')
    expect(await code(rb(randomUUID()))).toBe('not_found')
  })
})
