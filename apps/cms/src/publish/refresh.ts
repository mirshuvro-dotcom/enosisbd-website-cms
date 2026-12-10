import { can } from '../access/permissions'
import type { SqlRunner } from '../routes/registry'
import { enqueueInvalidation } from './outbox'
import {
  audit,
  publishPhases,
  transaction,
  PublishError,
  type Actor,
  type Database,
  type PublishItem,
  type PublishSource,
} from './publish'

/**
 * Out-of-date embeds. Sections such as `testimonial`, `team_grid`, `proof_strip`, `offer_variants`, `media_text` and
 * `contact_details` COPY approved content into the snapshot when a page is published. When the source is edited later (a quote
 * is reworded, an offer renamed, an image's alt text fixed, a settings phone number changes) the live page keeps the old copy.
 * This finds those pages by rebuilding every live snapshot from its own approved revision and comparing it with what is live,
 * and refreshes them in ONE audited batch. It never changes what a reviewer approved (same revision, same hash): only the
 * copied values move. Anything that can no longer be built (an embedded testimonial expired, a result lost approval) is
 * reported and left as it is: the live page keeps serving (invariant 2) until someone fixes the source or the page.
 */
interface StaleEmbed extends PublishItem {
  path: string | null
}
interface BlockedEmbed extends PublishItem {
  path: string | null
  message: string
}

const canon = (v: unknown): string =>
  JSON.stringify(v, (_k, x: unknown) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : x,
  )

export async function findStaleEmbeds(
  q: SqlRunner,
  source: PublishSource,
): Promise<{ stale: StaleEmbed[]; blocked: BlockedEmbed[] }> {
  const rows = (
    await q(
      `select entity_type, entity_id, revision_id, path, payload from pub.snapshot where is_current and entity_type not in ('navigation','site_settings')`,
      [],
    )
  ).rows
  const stale: StaleEmbed[] = []
  const blocked: BlockedEmbed[] = []
  for (const r of rows) {
    const item: PublishItem = {
      entityType: String(r['entity_type']),
      entityId: String(r['entity_id']),
      revisionId: String(r['revision_id']),
    }
    const path = typeof r['path'] === 'string' ? r['path'] : null
    try {
      const l = await source.load(item, q)
      if (canon(JSON.parse(JSON.stringify(l.snapshot))) !== canon(r['payload'])) stale.push({ ...item, path })
    } catch (e) {
      // Only a page that CHANGED could matter; a page that cannot be rebuilt at all is reported, never silently skipped.
      blocked.push({ ...item, path, message: e instanceof Error ? e.message.slice(0, 300) : 'cannot be rebuilt' })
    }
  }
  return { stale, blocked }
}

export async function refreshStaleEmbeds(
  db: Database,
  source: PublishSource,
  input: { actor: Actor; reason: string; requestId?: string },
): Promise<{ batchId: string | null; refreshed: StaleEmbed[]; blocked: BlockedEmbed[] }> {
  if (!can(input.actor, 'publish')) throw new PublishError('forbidden', 'Publishing needs the publisher role.')
  if (input.reason.trim() === '') throw new PublishError('reason_required', 'A reason is required to publish.')
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const { stale, blocked } = await findStaleEmbeds(q, source)
    if (stale.length === 0) return { batchId: null, refreshed: [], blocked }
    const batch = (
      await q(`insert into pub.publish_batch(initiated_by, reason) values ($1,$2) returning id, seq`, [
        input.actor.id,
        `Refresh copied content: ${input.reason.trim()}`.slice(0, 500),
      ])
    ).rows[0]
    if (!batch) throw new Error('batch insert returned no row')
    const batchId = String(batch['id'])
    const report = {}
    await publishPhases(q, source, batchId, [stale], report)
    await audit(
      q,
      input.actor,
      'publish.refresh_embeds',
      input.reason,
      { batchId, items: stale.map((s) => `${s.entityType}/${s.entityId}`) },
      input.requestId,
    )
    await q(
      `update pub.publish_batch set status = 'committed', committed_at = now(), validation_report = $2::jsonb where id = $1`,
      [batchId, JSON.stringify(report)],
    )
    await enqueueInvalidation(q, batchId, Number(batch['seq']))
    return { batchId, refreshed: stale, blocked }
  })
}
