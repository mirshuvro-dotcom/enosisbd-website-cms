import { canPublish, validatePublish, type Finding, type PublishFacts } from '@enosis/content-rules'
import type { PageSnapshotBody } from '@enosis/snapshot-builder'
import { can } from '../access/permissions'
import { RouteError, transitionRoute, type SqlRunner } from '../routes/registry'
import { hashOf } from '../workflow/hash'
import { enqueueInvalidation } from './outbox'

/**
 * Atomic publish (PUB-02, invariant 2). One database transaction validates every item, writes every new snapshot, flips every
 * route and the audit row, or none of it: a failure leaves the previous snapshots live. Pure orchestration over SQL; what to
 * publish for an entity (its snapshot body and validation facts) comes from the injected `PublishSource`, so the same code
 * serves every entity type and is testable without Payload.
 */
export interface PublishItem {
  entityType: string
  entityId: string
  revisionId: string
}

/** What the source returns per item: the built snapshot (PUB-01) and the facts VAL-01 judges. */
export interface Loaded {
  snapshot: PageSnapshotBody
  facts: PublishFacts
  indexable: boolean
  lastmod: Date | null
}

export interface PublishSource {
  load(item: PublishItem, q: SqlRunner): Promise<Loaded>
  inspect?(item: Omit<PublishItem, 'revisionId'>, doc: Record<string, unknown>, q: SqlRunner): Promise<PublishFacts>
}

export interface Connection {
  query: SqlRunner
  release(): void
}
/** A `pg.Pool` satisfies this. */
export interface Database {
  connect(): Promise<Connection>
}

export interface Actor {
  id: string
  roles: readonly string[]
}

export class PublishError extends Error {
  constructor(
    readonly code:
      | 'forbidden'
      | 'reason_required'
      | 'empty_batch'
      | 'idempotency_conflict'
      | 'duplicate_item'
      | 'validation_failed'
      | 'path_conflict'
      | 'route_not_live'
      | 'not_found'
      | 'already_rolled_back'
      | 'superseded'
      | 'route_changed'
      | 'invalid_path'
      | 'path_taken'
      | 'unchanged_path'
      | 'already_current',
    message: string,
    readonly report: Record<string, Finding[]> = {},
  ) {
    super(message)
  }
}

interface PublishInput {
  items: readonly PublishItem[]
  actor: Actor
  /** Audited and stored on the batch. Required. */
  reason: string
  /** A retry with the same key returns the committed batch instead of publishing again. */
  idempotencyKey?: string
  requestId?: string
  /** Restore the last publication only if the route still has the observed withdrawn state. */
  restoreSnapshotId?: string
}

interface PublishResult {
  batchId: string
  seq: number
  replayed: boolean
}

const key = (i: { entityType: string; entityId: string }) => `${i.entityType}/${i.entityId}`

/**
 * The committed batch an idempotency key belongs to, if any. Reusing a key for a DIFFERENT request is a conflict, never a
 * silent replay of the old result (the caller would believe its new request was published).
 */
async function replayOf(
  q: SqlRunner,
  idempotencyKey: string,
  items: readonly PublishItem[],
): Promise<PublishResult | null> {
  const prior = (await q(`select id, seq from pub.publish_batch where idempotency_key = $1`, [idempotencyKey])).rows[0]
  if (!prior) return null
  const stored = (
    await q(`select entity_type, entity_id, revision_id from pub.snapshot where batch_id = $1`, [prior['id']])
  ).rows
  const sig = (i: { entityType: string; entityId: string; revisionId: string }) =>
    `${i.entityType}/${i.entityId}/${i.revisionId}`
  const have = stored
    .map((r) =>
      sig({
        entityType: String(r['entity_type']),
        entityId: String(r['entity_id']),
        revisionId: String(r['revision_id']),
      }),
    )
    .sort()
  const want = items.map(sig).sort()
  if (have.length !== want.length || have.some((x, n) => x !== want[n]))
    throw new PublishError('idempotency_conflict', 'This Idempotency-Key was already used for a different request.')
  return { batchId: String(prior['id']), seq: Number(prior['seq']), replayed: true }
}

export async function transaction<T>(db: Database, fn: (q: SqlRunner) => Promise<T>): Promise<T> {
  const c = await db.connect()
  try {
    const run: SqlRunner = (text, params) => c.query(text, params)
    await run('begin')
    try {
      const out = await fn(run)
      await run('commit')
      return out
    } catch (e) {
      await run('rollback')
      throw e
    }
  } finally {
    c.release()
  }
}

async function oneShot<T>(db: Database, fn: (q: SqlRunner) => Promise<T>): Promise<T> {
  const c = await db.connect()
  try {
    return await fn((text, params) => c.query(text, params))
  } finally {
    c.release()
  }
}

export const audit = (q: SqlRunner, a: Actor, action: string, reason: string, after: unknown, requestId?: string) =>
  q(
    `insert into ops.audit_log(actor_id, actor_roles, action, reason, after, request_id)
     values ($1, $2::cms.role_key[], $3, $4, $5::jsonb, $6)`,
    [a.id, a.roles, action, reason.trim().slice(0, 500), JSON.stringify(after), requestId ?? null],
  )

/** The single place a snapshot becomes live: supersede the current one, insert the new one, make the route live. */
async function goLive(q: SqlRunner, batchId: string, item: PublishItem, loaded: Loaded): Promise<void> {
  const body = loaded.snapshot
  const route = (
    await q(
      `select id, state, path from cms.route where entity_type = $1 and entity_id = $2 and state in ('reserved','live','withdrawn')`,
      [item.entityType, item.entityId],
    )
  ).rows[0]
  if (!route || route['path'] !== body.path)
    throw new PublishError('route_not_live', `${key(item)} has no route at ${body.path}.`)
  await q(`update pub.snapshot set is_current = false where entity_type = $1 and entity_id = $2 and is_current`, [
    item.entityType,
    item.entityId,
  ])
  try {
    await q(
      `insert into pub.snapshot(batch_id, entity_type, entity_id, revision_id, path, payload, content_hash, indexable, lastmod)
       values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)`,
      [
        batchId,
        item.entityType,
        item.entityId,
        item.revisionId,
        body.path,
        JSON.stringify(body),
        hashOf(body),
        loaded.indexable,
        loaded.lastmod,
      ],
    )
  } catch (e) {
    if ((e as { code?: string }).code === '23505')
      throw new PublishError('path_conflict', `${body.path} is already served by another published page.`)
    throw e
  }
  if (route['state'] !== 'live') {
    try {
      await transitionRoute(q, String(route['id']), 'live')
    } catch (e) {
      if (e instanceof RouteError) throw new PublishError('route_not_live', e.message)
      throw e
    }
  }
}

/**
 * Load, validate and make live the items of one batch, phase by phase. A later phase sees the earlier phases' snapshots
 * (links resolve against them), which is how a slug change publishes the renamed page first and then its referrers (RTE-02).
 * Throws `validation_failed` with the whole report when anything blocks; the caller's transaction then rolls everything back.
 */
export async function publishPhases(
  q: SqlRunner,
  source: PublishSource,
  batchId: string,
  phases: readonly (readonly PublishItem[])[],
  report: Record<string, Finding[]>,
): Promise<void> {
  for (const phase of phases) {
    const loaded: [PublishItem, Loaded][] = []
    let blocked = false
    for (const item of [...phase].sort((a, b) => key(a).localeCompare(key(b)))) {
      const l = await source.load(item, q)
      const findings = validatePublish(l.facts)
      report[key(item)] = findings
      if (!canPublish(findings)) blocked = true
      loaded.push([item, l])
    }
    if (blocked)
      throw new PublishError('validation_failed', 'Blocking validation findings; nothing was published.', report)
    for (const [item, l] of loaded) await goLive(q, batchId, item, l)
  }
}

/**
 * Validate and publish a batch. Throws `PublishError('validation_failed')` with the full report when any blocking finding is
 * unwaived; nothing is published and a `failed` batch row records why (written outside the rolled-back transaction).
 */
export async function publishBatch(db: Database, source: PublishSource, input: PublishInput): Promise<PublishResult> {
  if (!can(input.actor, 'publish')) throw new PublishError('forbidden', 'Publishing needs the publisher role.')
  if (input.reason.trim() === '') throw new PublishError('reason_required', 'A reason is required to publish.')
  if (input.items.length === 0) throw new PublishError('empty_batch', 'Nothing to publish.')
  if (new Set(input.items.map(key)).size !== input.items.length)
    throw new PublishError('duplicate_item', 'An entity appears twice in the batch.')

  if (input.idempotencyKey) {
    const key_ = input.idempotencyKey
    const replay = await oneShot(db, (q) => replayOf(q, key_, input.items))
    if (replay) return replay
  }

  const report: Record<string, Finding[]> = {}
  try {
    return await transaction(db, async (q) => {
      // Serialise publishes: one batch at a time keeps `seq` order equal to commit order (PUB-03 relies on it).
      await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
      // A concurrent request with the same idempotency key may have committed while this one waited for the lock: replay it.
      if (input.idempotencyKey) {
        const replay = await replayOf(q, input.idempotencyKey, input.items)
        if (replay) return replay
      }
      // Re-checked UNDER the lock (the endpoint's precondition read is not): two concurrent publishes of the same revision
      // serialise here, and the loser is refused instead of writing a duplicate batch (T03-e).
      for (const i of input.items) {
        if (input.restoreSnapshotId) {
          const previous = (
            await q(
              `select s.id, s.revision_id from cms.route r join pub.snapshot s
                 on s.entity_type=r.entity_type and s.entity_id=r.entity_id and s.path=r.path
               where r.entity_type=$1 and r.entity_id=$2 and r.state='withdrawn'
               order by s.published_at desc, s.id desc limit 1`,
              [i.entityType, i.entityId],
            )
          ).rows[0]
          if (previous?.['id'] !== input.restoreSnapshotId || previous['revision_id'] !== i.revisionId)
            throw new PublishError(
              'superseded',
              'The last publication or route state changed. Reload the publish screen.',
            )
        }
        const live = (
          await q(
            `select 1 from pub.snapshot where entity_type = $1 and entity_id = $2 and revision_id = $3 and is_current`,
            [i.entityType, i.entityId, i.revisionId],
          )
        ).rows[0]
        if (live)
          throw new PublishError('already_current', `${key(i)} is already live at this revision; nothing to publish.`)
      }
      const batch = (
        await q(
          `insert into pub.publish_batch(initiated_by, reason, idempotency_key) values ($1,$2,$3) returning id, seq`,
          [input.actor.id, input.reason.trim(), input.idempotencyKey ?? null],
        )
      ).rows[0]
      if (!batch) throw new Error('batch insert returned no row')
      const batchId = String(batch['id'])
      await publishPhases(q, source, batchId, [input.items], report)
      await audit(
        q,
        input.actor,
        'publish.batch',
        input.reason,
        {
          batchId,
          items: input.items.map((i) => ({ ...i })),
          waived: Object.entries(report).flatMap(([k, f]) =>
            f.filter((x) => x.waived).map((x) => ({ item: k, rule: x.rule })),
          ),
        },
        input.requestId,
      )
      await q(
        `update pub.publish_batch set status = 'committed', committed_at = now(), validation_report = $2::jsonb where id = $1`,
        [batchId, JSON.stringify(report)],
      )
      await enqueueInvalidation(q, batchId, Number(batch['seq']))
      return { batchId, seq: Number(batch['seq']), replayed: false }
    })
  } catch (e) {
    if ((e as { code?: string }).code === '23505' && input.idempotencyKey) {
      // A concurrent request with the same key won: return its batch.
      const key_ = input.idempotencyKey
      const replay = await oneShot(db, (q) => replayOf(q, key_, input.items))
      if (replay) return replay
    }
    // Record the failure outside the rolled-back transaction so the attempt stays visible. Never lets the original error vanish.
    await oneShot(db, (q) =>
      q(
        `insert into pub.publish_batch(status, initiated_by, reason, validation_report) values ('failed',$1,$2,$3::jsonb)`,
        [
          input.actor.id,
          input.reason.trim(),
          JSON.stringify({ error: e instanceof Error ? e.message : 'unknown', findings: report }),
        ],
      ),
    ).catch(() => undefined)
    throw e
  }
}

/**
 * Roll back batch `batchId` as a NEW audited batch: every entity it published returns to the snapshot it replaced, and an
 * entity it published for the first time is withdrawn. Refuses if any of those entities has been published again since
 * (rolling back would silently discard newer work) or if a restored path would change (slug changes are RTE-02).
 */
export async function rollbackBatch(
  db: Database,
  input: { batchId: string; actor: Actor; reason: string; requestId?: string },
): Promise<PublishResult> {
  if (!can(input.actor, 'publish')) throw new PublishError('forbidden', 'Rolling back needs the publisher role.')
  if (input.reason.trim() === '') throw new PublishError('reason_required', 'A reason is required to roll back.')
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const target = (await q(`select id, status, kind from pub.publish_batch where id = $1 for update`, [input.batchId]))
      .rows[0]
    if (!target || target['status'] === 'failed') throw new PublishError('not_found', 'No such committed batch.')
    if (target['status'] === 'rolled_back')
      throw new PublishError('already_rolled_back', 'This batch was already rolled back.')
    const published = (
      await q(
        `select id, entity_type, entity_id, revision_id, path, is_current, published_at from pub.snapshot where batch_id = $1`,
        [input.batchId],
      )
    ).rows
    const batch = (
      await q(
        `insert into pub.publish_batch(initiated_by, reason, kind, rollback_of) values ($1,$2,'rollback',$3) returning id, seq`,
        [input.actor.id, input.reason.trim(), input.batchId],
      )
    ).rows[0]
    if (!batch) throw new Error('batch insert returned no row')
    const newId = String(batch['id'])
    const restored: { entity: string; to: string | null }[] = []
    for (const s of published) {
      const ref = { entityType: String(s['entity_type']), entityId: String(s['entity_id']) }
      if (s['is_current'] !== true)
        throw new PublishError(
          'superseded',
          `${key(ref)} has been published again since this batch; roll that back first.`,
        )
      const prev = (
        await q(
          `select revision_id, path, payload, content_hash, indexable, lastmod from pub.snapshot
           where entity_type = $1 and entity_id = $2 and published_at < $3 and id <> $4
           order by published_at desc limit 1`,
          [ref.entityType, ref.entityId, s['published_at'], s['id']],
        )
      ).rows[0]
      await q(`update pub.snapshot set is_current = false where id = $1`, [s['id']])
      const route = (
        await q(
          `select id, state from cms.route where entity_type=$1 and entity_id=$2 and state in ('live','withdrawn')`,
          [ref.entityType, ref.entityId],
        )
      ).rows[0]
      if (!prev) {
        if (route?.['state'] === 'live') await transitionRoute(q, String(route['id']), 'withdrawn')
        restored.push({ entity: key(ref), to: null })
        continue
      }
      if (prev['path'] !== s['path'])
        throw new PublishError(
          'route_changed',
          `${key(ref)} changed path since the earlier snapshot; rolling back across a slug change is not supported.`,
        )
      await q(
        `insert into pub.snapshot(batch_id, entity_type, entity_id, revision_id, path, payload, content_hash, indexable, lastmod)
         values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)`,
        [
          newId,
          ref.entityType,
          ref.entityId,
          prev['revision_id'],
          prev['path'],
          JSON.stringify(prev['payload']),
          prev['content_hash'],
          prev['indexable'],
          prev['lastmod'],
        ],
      )
      restored.push({ entity: key(ref), to: String(prev['revision_id']) })
    }
    await audit(
      q,
      input.actor,
      'publish.rollback',
      input.reason,
      { batchId: newId, rollbackOf: input.batchId, restored },
      input.requestId,
    )
    await q(`update pub.publish_batch set status = 'committed', committed_at = now() where id = $1`, [newId])
    await q(`update pub.publish_batch set status = 'rolled_back' where id = $1`, [input.batchId])
    await enqueueInvalidation(q, newId, Number(batch['seq']), input.batchId)
    return { batchId: newId, seq: Number(batch['seq']), replayed: false }
  })
}
