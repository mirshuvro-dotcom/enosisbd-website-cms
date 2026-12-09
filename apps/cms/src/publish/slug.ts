import { routePathError } from '@enosis/content-rules'
import { can } from '../access/permissions'
import { reserveRoute, RouteError, transitionRoute, type SqlRunner } from '../routes/registry'
import { enqueueInvalidation } from './outbox'
import {
  audit,
  publishPhases,
  PublishError,
  transaction,
  type Actor,
  type Database,
  type PublishItem,
  type PublishSource,
} from './publish'
import type { Finding } from '@enosis/content-rules'

/**
 * Change the public path of a published entity (RTE-02, Requirements §9, A-09). ONE transaction, serialised with every
 * publish: the old route is retired (410 as the fallback if its redirect is ever removed), the new path is reserved, a 301
 * old→new is recorded, existing redirects that pointed at the old path are repointed (always one hop, never a chain), the
 * entity is republished at the new path, and every live page whose snapshot links to it is republished so its links carry the
 * new path. The sitemap is derived from current snapshots, so it follows; one invalidation event covers old and new paths.
 * Any failure (collision, validation of a referrer, …) rolls all of it back and the old path keeps serving.
 */
interface PathChangeInput {
  entityType: string
  entityId: string
  newPath: string
  actor: Actor
  reason: string
  requestId?: string
}

interface PathChangeResult {
  /** `null` when the entity was never published: its reservation simply moved (or was made, `oldPath` is then empty). */
  batchId: string | null
  oldPath: string
  newPath: string
  republished: PublishItem[]
}

export async function changeRoutePath(
  db: Database,
  source: PublishSource,
  input: PathChangeInput,
): Promise<PathChangeResult> {
  if (!can(input.actor, 'publish'))
    throw new PublishError('forbidden', 'Changing a published path needs the publisher role.')
  if (input.reason.trim() === '') throw new PublishError('reason_required', 'A reason is required to change a path.')
  const bad = routePathError(input.newPath)
  if (bad) throw new PublishError('invalid_path', bad)

  return transaction(db, async (q: SqlRunner) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const route = (
      await q(
        `select id, path, state from cms.route where entity_type = $1 and entity_id = $2 and state in ('reserved','live','withdrawn') for update`,
        [input.entityType, input.entityId],
      )
    ).rows[0]
    const ref = { entityType: input.entityType, entityId: input.entityId }
    if (!route) {
      // First assignment: a new document has no route yet. The path is typed by the publisher (no pattern is derived: route
      // patterns await the FND-03 lock); the same path rules and uniqueness apply, and the route stays `reserved` until publish.
      try {
        await reserveRoute(q, { path: input.newPath, ...ref })
      } catch (e) {
        if (e instanceof RouteError)
          throw new PublishError(
            e.code === 'path_taken' || e.code === 'redirect_collision' ? 'path_taken' : 'invalid_path',
            e.message,
          )
        throw e
      }
      await audit(q, input.actor, 'route.reserve', input.reason, { ...ref, newPath: input.newPath }, input.requestId)
      return { batchId: null, oldPath: '', newPath: input.newPath, republished: [] }
    }
    const oldPath = String(route['path'])
    if (oldPath === input.newPath) throw new PublishError('unchanged_path', 'The path is already ' + oldPath + '.')
    const state = String(route['state'])
    try {
      if (state === 'reserved') {
        // Never served: nothing links to it, so the reservation simply moves. (Only a reserved route may be deleted.)
        await q('delete from cms.route where id = $1', [route['id']])
        await reserveRoute(q, { path: input.newPath, ...ref })
        await audit(
          q,
          input.actor,
          'route.change',
          input.reason,
          { ...ref, oldPath, newPath: input.newPath },
          input.requestId,
        )
        return { batchId: null, oldPath, newPath: input.newPath, republished: [] }
      }
      const current = (
        await q(`select revision_id from pub.snapshot where entity_type = $1 and entity_id = $2 and is_current`, [
          input.entityType,
          input.entityId,
        ])
      ).rows[0]
      await transitionRoute(q, String(route['id']), 'retired', { retiredStatus: 410 })
      await reserveRoute(q, { path: input.newPath, ...ref })
      if (state === 'withdrawn' || !current) {
        // Not being served: no redirect, no republish.
        await audit(
          q,
          input.actor,
          'route.change',
          input.reason,
          { ...ref, oldPath, newPath: input.newPath },
          input.requestId,
        )
        return { batchId: null, oldPath, newPath: input.newPath, republished: [] }
      }
      // Existing redirects into the old path move to the new one (one hop), then the old path itself redirects.
      await q(`update cms.redirect set to_path = $2, updated_at = now() where to_path = $1`, [oldPath, input.newPath])
      await q(
        `insert into cms.redirect(from_path, to_path, status_code, reason, approved_by) values ($1,$2,301,$3,$4)
         on conflict (from_path) do update set to_path = excluded.to_path, status_code = 301, updated_at = now()`,
        [oldPath, input.newPath, input.reason.trim().slice(0, 500), input.actor.id],
      )
      const batch = (
        await q(`insert into pub.publish_batch(initiated_by, reason) values ($1,$2) returning id, seq`, [
          input.actor.id,
          `Path change ${oldPath} → ${input.newPath}: ${input.reason.trim()}`.slice(0, 500),
        ])
      ).rows[0]
      if (!batch) throw new Error('batch insert returned no row')
      const batchId = String(batch['id'])
      // Referrers: every other live snapshot whose links mention this entity. Republished from their own current revision.
      const referrers = (
        await q(
          `select entity_type, entity_id, revision_id from pub.snapshot
           where is_current and payload->'links' ? $1::text and not (entity_type = $2 and entity_id = $3::uuid)`,
          [input.entityId, input.entityType, input.entityId],
        )
      ).rows.map((r): PublishItem => ({
        entityType: String(r['entity_type']),
        entityId: String(r['entity_id']),
        revisionId: String(r['revision_id']),
      }))
      const report: Record<string, Finding[]> = {}
      await publishPhases(
        q,
        source,
        batchId,
        [[{ ...ref, revisionId: String(current['revision_id']) }], referrers],
        report,
      )
      await audit(
        q,
        input.actor,
        'route.change',
        input.reason,
        {
          ...ref,
          oldPath,
          newPath: input.newPath,
          batchId,
          republished: referrers.map((r) => `${r.entityType}/${r.entityId}`),
        },
        input.requestId,
      )
      await q(
        `update pub.publish_batch set status = 'committed', committed_at = now(), validation_report = $2::jsonb where id = $1`,
        [batchId, JSON.stringify(report)],
      )
      await enqueueInvalidation(q, batchId, Number(batch['seq']), batchId, [oldPath])
      return { batchId, oldPath, newPath: input.newPath, republished: referrers }
    } catch (e) {
      if (e instanceof RouteError)
        throw new PublishError(
          e.code === 'path_taken' || e.code === 'redirect_collision' ? 'path_taken' : 'invalid_path',
          e.message,
        )
      throw e
    }
  })
}
