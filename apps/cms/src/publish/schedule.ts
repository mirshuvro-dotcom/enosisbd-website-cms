import type { Actor, Database, PublishItem, PublishSource } from './publish'
import { PublishError, publishBatch } from './publish'
import { can } from '../access/permissions'
import type { SqlRunner } from '../routes/registry'

/**
 * Scheduled publishing (PUB-02). Times are UTC instants. The job re-validates at run time (it goes through `publishBatch`) and
 * fires once: rows are claimed with `FOR UPDATE SKIP LOCKED` and the batch carries the idempotency key `scheduled:<id>`, so a
 * crash between publishing and marking the row done replays the same batch instead of publishing twice.
 */
export async function schedulePublish(
  q: SqlRunner,
  input: { item: PublishItem; runAt: Date; actor: Actor; now: Date },
): Promise<string> {
  if (!can(input.actor, 'publish')) throw new PublishError('forbidden', 'Scheduling needs the publisher role.')
  if (input.runAt.getTime() <= input.now.getTime())
    throw new PublishError('empty_batch', 'The schedule time must be in the future.')
  const res = await q(
    `insert into cms.scheduled_publish(entity_type, entity_id, revision_id, run_at, requested_by) values ($1,$2,$3,$4,$5) returning id`,
    [input.item.entityType, input.item.entityId, input.item.revisionId, input.runAt.toISOString(), input.actor.id],
  )
  return String(res.rows[0]?.['id'])
}

export async function cancelSchedule(q: SqlRunner, id: string): Promise<boolean> {
  const r = await q(
    `update cms.scheduled_publish set state='cancelled', finished_at=now() where id=$1 and state='pending' returning id`,
    [id],
  )
  return r.rows.length === 1
}

interface DueResult {
  id: string
  outcome: 'published' | 'replayed' | 'failed'
  error?: string
}

/**
 * Run every schedule that is due at `now`. `loadActor` returns the requester with their CURRENT roles (null when the account
 * is gone), so a publisher demoted after scheduling cannot still publish.
 */
export async function runDueSchedules(
  db: Database,
  source: PublishSource,
  opts: { now: Date; loadActor: (id: string) => Promise<Actor | null>; limit?: number },
): Promise<DueResult[]> {
  const c = await db.connect()
  const out: DueResult[] = []
  try {
    await c.query('begin')
    const due = (
      await c.query(
        `select id, entity_type, entity_id, revision_id, requested_by from cms.scheduled_publish
         where state = 'pending' and run_at <= $1 order by run_at, id limit $2 for update skip locked`,
        [opts.now.toISOString(), opts.limit ?? 20],
      )
    ).rows
    for (const row of due) {
      const id = String(row['id'])
      const finish = (state: 'done' | 'failed', batchId: string | null, error: string | null) =>
        c.query(`update cms.scheduled_publish set state=$2, batch_id=$3, error=$4, finished_at=now() where id=$1`, [
          id,
          state,
          batchId,
          error,
        ])
      try {
        const actor = await opts.loadActor(String(row['requested_by']))
        if (!actor) throw new PublishError('forbidden', 'The requester no longer exists.')
        const r = await publishBatch(db, source, {
          items: [
            {
              entityType: String(row['entity_type']),
              entityId: String(row['entity_id']),
              revisionId: String(row['revision_id']),
            },
          ],
          actor,
          reason: `Scheduled publish ${id}`,
          idempotencyKey: `scheduled:${id}`,
        })
        await finish('done', r.batchId, null)
        out.push({ id, outcome: r.replayed ? 'replayed' : 'published' })
      } catch (e) {
        const error = e instanceof Error ? e.message.slice(0, 500) : 'unknown error'
        await finish('failed', null, error)
        out.push({ id, outcome: 'failed', error })
      }
    }
    await c.query('commit')
  } catch (e) {
    await c.query('rollback').catch(() => undefined)
    throw e
  } finally {
    c.release()
  }
  return out
}
