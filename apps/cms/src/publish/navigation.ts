import { randomUUID } from 'node:crypto'
import { buildNavigation, type NavInput, type NavigationSnapshot } from '@enosis/snapshot-builder'
import { can } from '../access/permissions'
import { hashOf } from '../workflow/hash'
import { createRevision } from '../workflow/revisions'
import { enqueueTags } from './outbox'
import { audit, PublishError, transaction, type Actor, type Database } from './publish'

/**
 * Publish the menus (NVG-02, NAV-03/04/05; doc 06: `publish.global`). Navigation is ONE singleton entity whose snapshot is the
 * fully resolved tree (`buildNavigation`): disabled, scheduled-out, unpublished-target and empty-dropdown items are already
 * gone, so the public site renders it as is. Publishing it never touches any page snapshot, canonical or the sitemap
 * (invariant 6). The menu is resolved against what is published AT THIS MOMENT: publish again after publishing or renaming
 * the pages it links to (an automatic rebuild is a follow-up; redirects keep stale hrefs working meanwhile).
 */
export const NAVIGATION_ENTITY_ID = '00000000-0000-4000-8000-00000000a001'
const AUTO_TYPES: Record<string, string> = { service_categories: 'service_category', industries: 'industry' }

/** What the draft menu is, as stored. Production loads it with the Local API; tests may supply rows directly. */
export interface NavSource {
  load(): Promise<NavInput[]>
}

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null)
const idOf = (v: unknown): string | null => {
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && v !== null && 'id' in v) return idOf(v.id)
  return null
}

/** Map `nav_item` documents (depth 0) to builder input. Unknown shapes are skipped rather than guessed. */
export function navInputsFromDocs(docs: readonly Record<string, unknown>[]): NavInput[] {
  const out: NavInput[] = []
  for (const d of docs) {
    const id = idOf(d['id'])
    const t = d['target'] as { relationTo?: unknown; value?: unknown } | null | undefined
    const tid = t ? idOf(t.value) : null
    const type = d['targetType']
    if (!id || (type !== 'group' && type !== 'internal' && type !== 'external')) continue
    out.push({
      id,
      location: String(d['location']),
      parentId: idOf(d['parent']),
      label: String(d['label']),
      targetType: type,
      targetKey: typeof t?.relationTo === 'string' && tid ? `${t.relationTo}:${tid}` : null,
      externalUrl: str(d['externalUrl']),
      position: typeof d['position'] === 'number' ? d['position'] : 0,
      enabled: d['enabled'] !== false,
      visibleFrom: str(d['visibleFrom']),
      visibleUntil: str(d['visibleUntil']),
      autoSource: str(d['autoSource']),
    })
  }
  return out
}

export async function publishNavigation(
  db: Database,
  source: NavSource,
  input: { actor: Actor; reason: string; now?: Date; requestId?: string },
): Promise<{ batchId: string; seq: number; navigation: NavigationSnapshot }> {
  if (!can(input.actor, 'publish.global'))
    throw new PublishError('forbidden', 'Publishing navigation needs the publisher role.')
  if (input.reason.trim() === '') throw new PublishError('reason_required', 'A reason is required to publish.')
  const items = await source.load()
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    // Only PUBLISHED, routed entities can be linked or listed.
    const published = (
      await q(
        `select entity_type, entity_id, path, payload->>'h1' as title from pub.snapshot where is_current and path is not null`,
      )
    ).rows.map((r) => ({
      key: `${String(r['entity_type'])}:${String(r['entity_id'])}`,
      type: String(r['entity_type']),
      path: String(r['path']),
      title: typeof r['title'] === 'string' && r['title'] !== '' ? r['title'] : String(r['path']),
    }))
    const byKey = new Map(published.map((p) => [p.key, p]))
    const navigation = buildNavigation(items, {
      now: input.now ?? new Date(),
      resolve: (k) => byKey.get(k),
      auto: (s) => published.filter((p) => p.type === AUTO_TYPES[s]),
    })
    const rev = await createRevision(q, {
      entityType: 'navigation',
      entityId: NAVIGATION_ENTITY_ID,
      content: { items },
      authorId: input.actor.id,
    })
    const batch = (
      await q(
        `insert into pub.publish_batch(initiated_by, reason, idempotency_key) values ($1,$2,$3) returning id, seq`,
        [input.actor.id, input.reason.trim(), randomUUID()],
      )
    ).rows[0]
    if (!batch) throw new Error('batch insert returned no row')
    const batchId = String(batch['id'])
    await q(
      `update pub.snapshot set is_current = false where entity_type = 'navigation' and entity_id = $1 and is_current`,
      [NAVIGATION_ENTITY_ID],
    )
    await q(
      `insert into pub.snapshot(batch_id, entity_type, entity_id, revision_id, path, payload, content_hash, indexable)
       values ($1,'navigation',$2,$3,null,$4::jsonb,$5,false)`,
      [batchId, NAVIGATION_ENTITY_ID, rev.id, JSON.stringify(navigation), hashOf(navigation)],
    )
    await audit(q, input.actor, 'publish.navigation', input.reason, { batchId, revisionId: rev.id }, input.requestId)
    await q(`update pub.publish_batch set status = 'committed', committed_at = now() where id = $1`, [batchId])
    await enqueueTags(q, `batch:${batchId}`, ['nav'])
    return { batchId, seq: Number(batch['seq']), navigation }
  })
}
