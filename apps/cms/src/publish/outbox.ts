import { signPayload, SIGNATURE_HEADER } from '@enosis/webhook'
import type { SqlRunner } from '../routes/registry'
import type { Database } from './publish'

/**
 * Cache invalidation outbox (PUB-03). The publish/rollback transaction inserts one `cache.invalidate` row, so a committed
 * batch always has its event and a rolled-back one never does. A worker delivers rows as a signed webhook with retry,
 * backoff and a dead-letter state; payloads carry cache TAGS only, never content (invariant 1).
 */
const TAG_LIMIT = 500
const BACKOFF_BASE_MS = 5_000
const BACKOFF_CAP_MS = 60_000
const LEASE_MS = 60_000

interface TaggedItem {
  entityType: string
  entityId: string
  path: string
}

/** Pure. Deduplicated, sorted tags; over the limit collapses to the purge-everything tag `*`. */
export function invalidationTags(items: readonly TaggedItem[], extraPaths: readonly string[] = []): string[] {
  const tags = new Set<string>(['sitemap', ...extraPaths.map((p) => `page:${p}`)])
  for (const i of items) {
    tags.add(`page:${i.path}`)
    tags.add(`entity:${i.entityType}:${i.entityId}`)
  }
  return tags.size > TAG_LIMIT ? ['*'] : [...tags].sort()
}

/** Delay before attempt n+1, after n failed attempts. */
export function backoffMs(failedAttempts: number): number {
  return Math.min(BACKOFF_BASE_MS * 2 ** Math.max(0, failedAttempts - 1), BACKOFF_CAP_MS)
}

/** Inside the publish transaction. Reads the batch's own snapshots so rollback and publish share one path. */
export async function enqueueInvalidation(
  q: SqlRunner,
  batchId: string,
  seq: number,
  sourceBatchId = batchId,
  extraPaths: readonly string[] = [],
) {
  const rows = (
    await q(`select entity_type, entity_id, path from pub.snapshot where batch_id = $1 or batch_id = $2`, [
      batchId,
      sourceBatchId,
    ])
  ).rows
  const tags = invalidationTags(
    rows.map((r) => ({
      entityType: String(r['entity_type']),
      entityId: String(r['entity_id']),
      path: String(r['path']),
    })),
    extraPaths,
  )
  await q(
    `insert into ops.outbox_event(topic, idempotency_key, payload) values ('cache.invalidate', $1, $2::jsonb)
     on conflict (idempotency_key) do nothing`,
    [`batch:${batchId}`, JSON.stringify({ batchSeq: seq, tags })],
  )
}

/** An invalidation that is not tied to a publish batch (redirect changes). `batchSeq` 0 marks it as such. Idempotent per key. */
export async function enqueueTags(q: SqlRunner, idempotencyKey: string, tags: readonly string[]) {
  await q(
    `insert into ops.outbox_event(topic, idempotency_key, payload) values ('cache.invalidate', $1, $2::jsonb)
     on conflict (idempotency_key) do nothing`,
    [idempotencyKey, JSON.stringify({ batchSeq: 0, tags: invalidationTags([], [...tags]) })],
  )
}

export interface OutboxRow {
  id: string
  payload: { batchSeq: number; tags: string[] }
  attempts: number
}
/** Deliver one event. Resolve = delivered; throw = retry. */
type Sender = (row: OutboxRow) => Promise<void>

interface DeliverResult {
  delivered: number
  retried: number
  dead: string[]
}

/**
 * Claim due events (pending/failed whose time has come, and in_flight whose lease expired: a crashed worker) with
 * SKIP LOCKED so concurrent workers never double-send, then deliver each. Attempts count at claim time.
 */
export async function deliverDue(
  db: Database,
  opts: { send: Sender; now?: Date; limit?: number; onDead?: (id: string, error: string) => void },
): Promise<DeliverResult> {
  const now = opts.now ?? new Date()
  const c = await db.connect()
  const q: SqlRunner = (text, params) => c.query(text, params)
  const out: DeliverResult = { delivered: 0, retried: 0, dead: [] }
  try {
    const claimed = (
      await q(
        `update ops.outbox_event set status = 'in_flight', attempts = attempts + 1, next_attempt_at = $1
         where id in (
           select id from ops.outbox_event
           where topic = 'cache.invalidate' and status in ('pending','failed','in_flight') and next_attempt_at <= $2
           order by created_at limit $3 for update skip locked)
         returning id, payload, attempts, max_attempts`,
        [new Date(now.getTime() + LEASE_MS), now, opts.limit ?? 20],
      )
    ).rows
    for (const r of claimed) {
      const row: OutboxRow = {
        id: String(r['id']),
        payload: r['payload'] as OutboxRow['payload'],
        attempts: Number(r['attempts']),
      }
      try {
        await opts.send(row)
        await q(
          `update ops.outbox_event set status = 'delivered', delivered_at = $2, last_error = null where id = $1`,
          [row.id, now],
        )
        out.delivered++
      } catch (e) {
        const error = (e instanceof Error ? e.message : 'send failed').slice(0, 500)
        if (row.attempts >= Number(r['max_attempts'])) {
          await q(`update ops.outbox_event set status = 'dead', dead_at = $2, last_error = $3 where id = $1`, [
            row.id,
            now,
            error,
          ])
          out.dead.push(row.id)
          opts.onDead?.(row.id, error)
        } else {
          await q(
            `update ops.outbox_event set status = 'failed', next_attempt_at = $2, last_error = $3 where id = $1`,
            [row.id, new Date(now.getTime() + backoffMs(row.attempts)), error],
          )
          out.retried++
        }
      }
    }
    return out
  } finally {
    c.release()
  }
}

/** Operator action after the receiver is fixed: dead events go back to pending with a fresh attempt budget. */
export async function requeueDead(db: Database, now = new Date()): Promise<number> {
  const c = await db.connect()
  try {
    const r = await c.query(
      `update ops.outbox_event set status = 'pending', attempts = 0, next_attempt_at = $1, dead_at = null
       where topic = 'cache.invalidate' and status = 'dead' returning id`,
      [now],
    )
    return r.rows.length
  } finally {
    c.release()
  }
}

interface OutboxStats {
  pending: number
  dead: number
  /** Seconds since the oldest undelivered event became due (0 when none). */
  lagSeconds: number
}

export async function outboxStats(q: SqlRunner, now = new Date()): Promise<OutboxStats> {
  const r = (
    await q(
      `select count(*) filter (where status in ('pending','failed','in_flight')) as pending,
              count(*) filter (where status = 'dead') as dead,
              min(created_at) filter (where status in ('pending','failed','in_flight')) as oldest
       from ops.outbox_event where topic = 'cache.invalidate'`,
    )
  ).rows[0]
  const oldest = r?.['oldest'] ? new Date(r['oldest'] as string | Date) : null
  return {
    pending: Number(r?.['pending'] ?? 0),
    dead: Number(r?.['dead'] ?? 0),
    lagSeconds: oldest ? Math.max(0, Math.round((now.getTime() - oldest.getTime()) / 1000)) : 0,
  }
}

const LAG_ALERT_SECONDS = 300

/** Pure. Empty = healthy. */
export function checkAlerts(s: OutboxStats): string[] {
  const alerts: string[] = []
  if (s.dead > 0) alerts.push(`${String(s.dead)} cache invalidation event(s) are dead-lettered`)
  if (s.lagSeconds > LAG_ALERT_SECONDS)
    alerts.push(`oldest undelivered invalidation is ${String(s.lagSeconds)}s old (limit ${String(LAG_ALERT_SECONDS)}s)`)
  return alerts
}

/** A committed batch with no event (pre-PUB-03 history, pruned rows) gets a purge-everything event. Returns how many. */
export async function reconcileMissing(q: SqlRunner): Promise<number> {
  const r = await q(
    `insert into ops.outbox_event(topic, idempotency_key, payload)
     select 'cache.invalidate', 'reconcile:' || b.id, jsonb_build_object('batchSeq', b.seq, 'tags', jsonb_build_array('*'))
     from pub.publish_batch b
     where b.status in ('committed','rolled_back')
       and not exists (select 1 from ops.outbox_event e where e.idempotency_key in ('batch:' || b.id, 'reconcile:' || b.id))
     returning id`,
  )
  return r.rows.length
}

/** HTTP sender: signed JSON POST, 5 s timeout, any non-2xx is a failure. */
export function httpSender(url: string, secret: string, fetchImpl: typeof fetch = fetch): Sender {
  return async (row) => {
    const body = JSON.stringify({ eventId: row.id, batchSeq: row.payload.batchSeq, tags: row.payload.tags })
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', [SIGNATURE_HEADER]: signPayload(secret, body, new Date()) },
      body,
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) throw new Error(`receiver answered ${String(res.status)}`)
  }
}
