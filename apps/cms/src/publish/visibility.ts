import { randomUUID } from 'node:crypto'
import { can } from '../access/permissions'
import { transitionRoute, type SqlRunner } from '../routes/registry'
import { enqueueTags, invalidationTags } from './outbox'
import { audit, PublishError, transaction, type Actor, type Database } from './publish'

export async function publicationRoutes(q: SqlRunner) {
  const result = await q(
    `select r.path, r.state, r.entity_type, r.entity_id, s.id, s.revision_id
     from cms.route r join lateral (
       select id, revision_id from pub.snapshot
       where entity_type=r.entity_type and entity_id=r.entity_id and path=r.path
         and (r.state='withdrawn' or is_current)
       order by published_at desc, id desc limit 1
     ) s on true
     where r.state in ('live','withdrawn') order by r.path`,
    [],
  )
  return result.rows.map((row) => ({
    path: String(row['path']),
    live: row['state'] === 'live',
    entityType: String(row['entity_type']),
    entityId: String(row['entity_id']),
    revisionId: String(row['revision_id']),
    snapshotId: String(row['id']),
  }))
}

export async function withdrawPublication(
  db: Database,
  input: { entityType: string; entityId: string; snapshotId: string; actor: Actor; reason: string; requestId?: string },
) {
  if (!can(input.actor, 'publish')) throw new PublishError('forbidden', 'Withdrawal needs the publisher role.')
  if (!input.reason.trim()) throw new PublishError('reason_required', 'A reason is required.')
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const row = (
      await q(
        `select r.id, r.path from cms.route r join pub.snapshot s
           on s.entity_type=r.entity_type and s.entity_id=r.entity_id and s.path=r.path
         where r.entity_type=$1 and r.entity_id=$2 and r.state='live' and s.id=$3 and s.is_current`,
        [input.entityType, input.entityId, input.snapshotId],
      )
    ).rows[0]
    if (!row) throw new PublishError('superseded', 'The live publication changed. Reload the publish screen.')
    const path = String(row['path'])
    await q('update pub.snapshot set is_current=false where id=$1', [input.snapshotId])
    await transitionRoute(q, String(row['id']), 'withdrawn')
    await audit(
      q,
      input.actor,
      'publish.withdraw',
      input.reason,
      { path, snapshotId: input.snapshotId },
      input.requestId,
    )
    await enqueueTags(q, `withdraw:${randomUUID()}`, ['navigation', ...invalidationTags([{ ...input, path }])])
    return { path, state: 'withdrawn' }
  })
}
