import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { PublishFacts } from '@enosis/content-rules'
import type { PageSnapshotBody } from '@enosis/snapshot-builder'
import { evaluateAlerts, createAlertRouter, createLogger, createMetrics, type Alert } from '@enosis/observability'
import { opsTick } from '../../src/publish/opsTick'
import { signPayload, verifySignature } from '@enosis/webhook'
import {
  backoffMs,
  deliverDue,
  enqueueInvalidation,
  httpSender,
  invalidationTags,
  outboxStats,
  reconcileMissing,
  requeueDead,
  type OutboxRow,
} from '../../src/publish/outbox'
import {
  publishBatch,
  rollbackBatch,
  type Actor,
  type Loaded,
  type PublishItem,
  type PublishSource,
} from '../../src/publish/publish'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { createRevision } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb(
    'enosis_pub03',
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

const publisher: Actor = { id: '', roles: ['publisher'] }
const GOOD: PublishFacts = {
  indexable: true,
  h1: 'A page title',
  metaTitle: 'A page title for the test suite',
  sections: [{ id: 's', type: 'offering', primary: true }],
  metaDescription:
    'A meta description that is long enough to avoid the length warning in the validator for this test page.',
}
const body = (path: string): PageSnapshotBody => ({
  entityType: 'page',
  entityId: 'x',
  path,
  template: { key: 'page-company' },
  h1: 'h',
  seo: { title: 't', description: 'd', canonical: `https://x.test${path}`, robots: 'index,follow', breadcrumbs: [] },
  toc: [],
  sections: [],
  links: {},
  related: {},
  jsonLdInputs: { name: 'n', description: 'd', url: path, sections: [] },
})
const paths = new Map<string, string>()
const source: PublishSource = {
  load(item: PublishItem): Promise<Loaded> {
    return Promise.resolve({
      snapshot: body(paths.get(item.revisionId) ?? '/x'),
      facts: GOOD,
      indexable: true,
      lastmod: null,
    })
  },
}
let n = 0
async function publishPage() {
  const entityId = randomUUID()
  const path = `/ob/page-${String(++n)}`
  await reserveRoute(q, { path, entityType: 'page', entityId })
  const r = await createRevision(q, { entityType: 'page', entityId, content: { n }, authorId: t.ids.editor })
  paths.set(r.id, path)
  const res = await publishBatch(pool, source, {
    items: [{ entityType: 'page', entityId, revisionId: r.id }],
    actor: { ...publisher, id: t.ids.publisher },
    reason: 'Go live',
  })
  // Events are stamped with the real clock; the tests drive a simulated one starting at T0.
  await q(`update ops.outbox_event set created_at = $2, next_attempt_at = $2 where idempotency_key = $1`, [
    `batch:${res.batchId}`,
    T0,
  ])
  return { ...res, entityId, path }
}
const events = async () =>
  (await q(`select * from ops.outbox_event where topic='cache.invalidate' order by created_at`)).rows
const T0 = new Date('2026-06-01T10:00:00Z')
const after = (s: number) => new Date(T0.getTime() + s * 1000)
const ok = () => Promise.resolve()

describe('PUB-03 pure helpers', () => {
  it('tags are deduplicated, sorted and capped', () => {
    expect(
      invalidationTags([
        { entityType: 'page', entityId: 'a', path: '/a' },
        { entityType: 'page', entityId: 'a', path: '/a' },
      ]),
    ).toEqual(['entity:page:a', 'page:/a', 'sitemap'])
    const many = Array.from({ length: 300 }, (_, i) => ({
      entityType: 'page',
      entityId: String(i),
      path: `/p${String(i)}`,
    }))
    expect(invalidationTags(many)).toEqual(['*'])
  })
  it('backoff doubles from 5 s and caps at 60 s', () => {
    expect([1, 2, 3, 4, 5, 6].map(backoffMs)).toEqual([5000, 10000, 20000, 40000, 60000, 60000])
  })
})

describe('PUB-03 outbox', () => {
  it('publish enqueues exactly one event in the same transaction, with tags only', async () => {
    const before = (await events()).length
    const p = await publishPage()
    const ev = (await events()).slice(before)
    expect(ev).toHaveLength(1)
    expect(ev[0]?.['idempotency_key']).toBe(`batch:${p.batchId}`)
    expect(ev[0]?.['payload']).toEqual({
      batchSeq: p.seq,
      tags: ['entity:page:' + p.entityId, 'page:' + p.path, 'sitemap'].sort(),
    })
  })

  it('a failed (rolled-back) publish leaves no event', async () => {
    const before = (await events()).length
    await expect(
      publishBatch(pool, source, { items: [], actor: { ...publisher, id: t.ids.publisher }, reason: 'x' }),
    ).rejects.toThrow()
    expect((await events()).length).toBe(before)
  })

  it('an idempotent replay does not enqueue a second event', async () => {
    const entityId = randomUUID()
    const path = `/ob/idem-${String(++n)}`
    await reserveRoute(q, { path, entityType: 'page', entityId })
    const r = await createRevision(q, { entityType: 'page', entityId, content: { n }, authorId: t.ids.editor })
    paths.set(r.id, path)
    const input = {
      items: [{ entityType: 'page', entityId, revisionId: r.id }],
      actor: { ...publisher, id: t.ids.publisher },
      reason: 'Go',
      idempotencyKey: `k-${entityId}`,
    }
    const a = await publishBatch(pool, source, input)
    const b = await publishBatch(pool, source, input)
    expect(b.replayed).toBe(true)
    const rows = (await q(`select 1 from ops.outbox_event where idempotency_key = $1`, [`batch:${a.batchId}`])).rows
    expect(rows).toHaveLength(1)
  })

  it('rollback enqueues its own event covering the restored entities', async () => {
    const p = await publishPage()
    const rb = await rollbackBatch(pool, {
      batchId: p.batchId,
      actor: { ...publisher, id: t.ids.publisher },
      reason: 'Undo',
    })
    const ev = (await q(`select payload from ops.outbox_event where idempotency_key = $1`, [`batch:${rb.batchId}`]))
      .rows[0]
    expect((ev?.['payload'] as { tags: string[] }).tags).toContain('page:' + p.path)
  })

  it('delivers due events, marks them delivered, and does not redeliver', async () => {
    await publishPage()
    await q(`update ops.outbox_event set next_attempt_at = $1 where status <> 'delivered'`, [T0])
    const sent: OutboxRow[] = []
    const r1 = await deliverDue(pool, {
      send: (row) => {
        sent.push(row)
        return ok()
      },
      now: after(0),
      limit: 100,
    })
    expect(r1.delivered).toBeGreaterThan(0)
    const r2 = await deliverDue(pool, { send: ok, now: after(1), limit: 100 })
    expect(r2.delivered).toBe(0)
    expect((await events()).every((e) => e['status'] === 'delivered')).toBe(true)
  })

  it('a purge failure is retried with backoff and converges within 5 minutes once the receiver recovers', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    const p = await publishPage()
    const key = `batch:${p.batchId}`
    let up = false
    let calls = 0
    const send = () => {
      calls++
      return up ? Promise.resolve() : Promise.reject(new Error('receiver answered 503'))
    }
    let clock = 0
    let deliveredAt: number | null = null
    // Receiver is down for the first 150 s; the worker ticks every second of simulated time.
    for (clock = 0; clock <= 300; clock++) {
      up = clock >= 150
      const r = await deliverDue(pool, { send, now: after(clock), limit: 100 })
      if (r.delivered > 0) {
        deliveredAt = clock
        break
      }
    }
    expect(deliveredAt).not.toBeNull()
    expect(deliveredAt).toBeLessThanOrEqual(300)
    const row = (await q(`select status, attempts, last_error from ops.outbox_event where idempotency_key=$1`, [key]))
      .rows[0]
    expect(row?.['status']).toBe('delivered')
    expect(Number(row?.['attempts'])).toBe(calls)
    expect(calls).toBeGreaterThan(2)
  })

  it('after max attempts the event is dead-lettered, alerts fire, and requeue revives it', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    const p = await publishPage()
    const dead: string[] = []
    let clock = 0
    for (clock = 0; clock <= 600 && dead.length === 0; clock++)
      await deliverDue(pool, {
        send: () => Promise.reject(new Error('down')),
        now: after(clock),
        limit: 100,
        onDead: (id) => dead.push(id),
      })
    expect(dead).toHaveLength(1)
    const row = (
      await q(`select status, attempts, last_error, dead_at from ops.outbox_event where idempotency_key=$1`, [
        `batch:${p.batchId}`,
      ])
    ).rows[0]
    expect(row?.['status']).toBe('dead')
    expect(Number(row?.['attempts'])).toBe(8)
    expect(row?.['last_error']).toBe('down')
    const s = await outboxStats(q, after(clock))
    expect(s.dead).toBe(1)
    expect(
      evaluateAlerts({
        outboxDead: s.dead,
        outboxLagSeconds: s.lagSeconds,
        publishFailures: 0,
        http: { total: 0, serverErrors: 0 },
        snapshotStaleSeconds: null,
        uptimeOk: null,
      }).map((a) => a.rule),
    ).toContain('outbox.dead')
    expect(await requeueDead(pool, after(clock))).toBe(1)
    const r = await deliverDue(pool, { send: ok, now: after(clock + 1), limit: 100 })
    expect(r.delivered).toBe(1)
    expect((await outboxStats(q, after(clock + 2))).dead).toBe(0)
  })

  it('an in_flight event whose worker crashed is reclaimed after the lease expires', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    const p = await publishPage()
    await q(`update ops.outbox_event set status='in_flight', attempts=1, next_attempt_at=$2 where idempotency_key=$1`, [
      `batch:${p.batchId}`,
      after(60),
    ])
    expect((await deliverDue(pool, { send: ok, now: after(30) })).delivered).toBe(0)
    expect((await deliverDue(pool, { send: ok, now: after(61) })).delivered).toBe(1)
  })

  it('concurrent workers never deliver the same event twice', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    for (let i = 0; i < 4; i++) await publishPage()
    const seen: string[] = []
    const send = (row: OutboxRow) => {
      seen.push(row.id)
      return new Promise<void>((r) => setTimeout(r, 10))
    }
    await Promise.all([1, 2, 3].map(() => deliverDue(pool, { send, now: after(0), limit: 100 })))
    expect(seen).toHaveLength(4)
    expect(new Set(seen).size).toBe(4)
  })

  it('reconcile enqueues a purge-everything event for a committed batch that has none, once', async () => {
    const p = await publishPage()
    await q(`delete from ops.outbox_event where idempotency_key = $1`, [`batch:${p.batchId}`])
    expect(await reconcileMissing(q)).toBeGreaterThanOrEqual(1)
    const ev = (await q(`select payload from ops.outbox_event where idempotency_key = $1`, [`reconcile:${p.batchId}`]))
      .rows[0]
    expect((ev?.['payload'] as { tags: string[] }).tags).toEqual(['*'])
    expect(await reconcileMissing(q)).toBe(0)
  })

  it('enqueueInvalidation is idempotent per batch', async () => {
    const p = await publishPage()
    await enqueueInvalidation(q, p.batchId, p.seq)
    expect(
      (await q(`select 1 from ops.outbox_event where idempotency_key = $1`, [`batch:${p.batchId}`])).rows,
    ).toHaveLength(1)
  })
})

describe('PUB-03 http sender', () => {
  const SECRET = 'w'.repeat(32)
  const row: OutboxRow = { id: 'e1', payload: { batchSeq: 9, tags: ['page:/a'] }, attempts: 1 }
  it('posts a verifiable signature and tags only; a non-2xx throws', async () => {
    let captured: { headers: Record<string, string>; body: string } | null = null
    const fetchImpl = ((_u: string, init: RequestInit) => {
      captured = { headers: init.headers as Record<string, string>, body: init.body as string }
      return Promise.resolve(new Response(null, { status: 204 }))
    }) as unknown as typeof fetch
    await httpSender('https://web.test/hook', SECRET, fetchImpl)(row)
    const c = captured as unknown as { headers: Record<string, string>; body: string }
    expect(JSON.parse(c.body)).toEqual({ eventId: 'e1', batchSeq: 9, tags: ['page:/a'] })
    expect(
      verifySignature({ secret: SECRET, header: c.headers['x-enosis-signature'], body: c.body, now: new Date() }).ok,
    ).toBe(true)
    const bad = (() => Promise.resolve(new Response(null, { status: 503 }))) as unknown as typeof fetch
    await expect(httpSender('https://web.test/hook', SECRET, bad)(row)).rejects.toThrow('503')
    expect(signPayload(SECRET, 'x', new Date())).toMatch(/^t=\d+,v1=[0-9a-f]{64}$/)
  })
})

describe('OPS-01 drill: a synthetic failure raises an alert within 5 minutes', () => {
  it('a dead receiver is detected, logged as a matchable alert line, metered and routed, then clears after requeue', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    const p = await publishPage()
    const lines: Record<string, unknown>[] = []
    const log = createLogger({
      service: 'cms-worker',
      write: (l) => lines.push(JSON.parse(l) as Record<string, unknown>),
    })
    const metrics = createMetrics()
    const routed: Alert[] = []
    let clock = 0
    const route = createAlertRouter(
      [
        (a) => {
          routed.push(...a)
        },
      ],
      { now: () => after(clock) },
    )
    const down = () => Promise.reject(new Error('receiver answered 503'))
    let firstAlertAt: number | null = null
    // The worker ticks every 5 s; the receiver never answers.
    for (clock = 0; clock <= 300 && firstAlertAt === null; clock += 5) {
      const r = await opsTick({ db: pool, send: down, metrics, log, route, now: after(clock) })
      if (r.sent.length > 0) firstAlertAt = clock
    }
    expect(firstAlertAt).not.toBeNull()
    expect(firstAlertAt).toBeLessThanOrEqual(300)
    expect(routed.map((a) => a.rule)).toContain('outbox.dead')
    expect(metrics.get('outbox.dead_count')).toBe(1)
    expect(metrics.get('cache.revalidate_failures')).toBeGreaterThan(0)
    expect(lines.some((l) => l['msg'] === 'cache invalidation dead-lettered' && l['level'] === 'error')).toBe(true)
    // no PII or secrets in what was logged
    expect(JSON.stringify(lines)).not.toMatch(/@|password|secret/i)
    // recovery: requeue + a healthy receiver clears the dead count
    await requeueDead(pool, after(clock))
    const ok = await opsTick({ db: pool, send: () => Promise.resolve(), metrics, log, route, now: after(clock + 1) })
    expect(ok.alerts.map((a) => a.rule)).not.toContain('outbox.dead')
    expect(metrics.get('outbox.dead_count')).toBe(0)
    expect(p.batchId).toBeTruthy()
  })

  it('a failed publish batch alerts', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    await expect(
      publishBatch(pool, source, { items: [], actor: { ...publisher, id: t.ids.publisher }, reason: 'x' }),
    ).rejects.toThrow()
    await expect(
      publishBatch(
        pool,
        { load: () => Promise.reject(new Error('boom')) },
        {
          items: [{ entityType: 'page', entityId: randomUUID(), revisionId: randomUUID() }],
          actor: { ...publisher, id: t.ids.publisher },
          reason: 'x',
        },
      ),
    ).rejects.toThrow('boom')
    const r = await opsTick({
      db: pool,
      metrics: createMetrics(),
      log: createLogger({ service: 's', write: () => undefined }),
      route: createAlertRouter([]),
    })
    expect(r.alerts.map((a) => a.rule)).toContain('publish.failed')
  })
})
