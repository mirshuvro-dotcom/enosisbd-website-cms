import { randomUUID } from 'node:crypto'
import { changedAreas, settingsImpact, type SettingsImpact } from '@enosis/content-rules'
import {
  buildSiteSettings,
  type MediaFacts,
  type SettingsDraft,
  type SiteSettingsSnapshot,
} from '@enosis/snapshot-builder'
import { can } from '../access/permissions'
import { hashOf } from '../workflow/hash'
import { createRevision } from '../workflow/revisions'
import { enqueueTags } from './outbox'
import { audit, PublishError, transaction, type Actor, type Database } from './publish'

/**
 * Publish the site settings (SET-01, GLB-01..03; doc 06: `publish.global`). Like navigation, settings are ONE singleton entity
 * whose snapshot is fully resolved (`buildSiteSettings`: media -> url/alt/size, disabled notices gone, every flag a boolean).
 * Publishing never touches a page snapshot, canonical or the sitemap. The draft is validated again here with the editor's
 * rules, so a draft that bypassed the collection hooks still cannot go live.
 */
const SETTINGS_ENTITY_ID = '00000000-0000-4000-8000-00000000a002'

export interface SettingsSource {
  load(): Promise<{ draft: SettingsDraft; media: readonly MediaFacts[] } | null>
}

/** Areas that make up the settings snapshot, as named in the impact report. */
const AREAS = ['organization', 'logos', 'contacts', 'social', 'defaultOg', 'notices', 'features'] as const

const idOf = (v: unknown): string | null => {
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && v !== null && 'id' in v) return idOf(v.id)
  return null
}
const rec = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {}

/** Map a `site_settings` document (depth 0 or populated) to builder input, and list the media ids it references. */
export function settingsDraftFromDoc(doc: Record<string, unknown>): { draft: SettingsDraft; mediaIds: string[] } {
  const logos = rec(doc['logos'])
  const ref = (v: unknown) => idOf(v)
  const draft: SettingsDraft = {
    organization: rec(doc['organization']),
    logos: { light: ref(logos['light']), dark: ref(logos['dark']), mark: ref(logos['mark']) },
    contacts: rec(doc['contacts']),
    social: (doc['social'] as SettingsDraft['social']) ?? [],
    defaultOgImage: ref(doc['defaultOgImage']),
    notices: (doc['notices'] as SettingsDraft['notices']) ?? [],
    features: rec(doc['features']),
  }
  const mediaIds = [draft.logos?.light, draft.logos?.dark, draft.logos?.mark, draft.defaultOgImage].filter(
    (x): x is string => typeof x === 'string' && x !== '',
  )
  return { draft, mediaIds }
}

/** Media facts the builder needs, from `media` documents. */
export function mediaFactsFromDoc(d: Record<string, unknown>): MediaFacts | null {
  const id = idOf(d['id'])
  if (!id) return null
  const sizes = rec(d['sizes'])
  const w960 = rec(sizes['w960_webp'])
  const url = typeof w960['url'] === 'string' ? w960['url'] : typeof d['url'] === 'string' ? d['url'] : null
  const num = (v: unknown) => (typeof v === 'number' ? v : null)
  return {
    id,
    kind: typeof d['kind'] === 'string' ? d['kind'] : null,
    url,
    alt: typeof d['alt'] === 'string' ? d['alt'] : null,
    width: num(d['width']),
    height: num(d['height']),
  }
}

async function build(source: SettingsSource) {
  const loaded = await source.load()
  if (!loaded) throw new PublishError('not_found', 'There are no site settings to publish.')
  const byId = new Map(loaded.media.map((m) => [m.id, m]))
  const built = buildSiteSettings(loaded.draft, (id) => byId.get(id))
  if (!built.ok) throw new PublishError('validation_failed', `Settings are not valid: ${built.issues.join(' ')}`)
  return built.snapshot
}

export async function publishSettings(
  db: Database,
  source: SettingsSource,
  input: { actor: Actor; reason: string; requestId?: string },
): Promise<{ batchId: string; seq: number; settings: SiteSettingsSnapshot }> {
  if (!can(input.actor, 'publish.global'))
    throw new PublishError('forbidden', 'Publishing settings needs the publisher role.')
  if (input.reason.trim() === '') throw new PublishError('reason_required', 'A reason is required to publish.')
  const settings = await build(source)
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const rev = await createRevision(q, {
      entityType: 'site_settings',
      entityId: SETTINGS_ENTITY_ID,
      content: { ...settings },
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
      `update pub.snapshot set is_current = false where entity_type = 'site_settings' and entity_id = $1 and is_current`,
      [SETTINGS_ENTITY_ID],
    )
    await q(
      `insert into pub.snapshot(batch_id, entity_type, entity_id, revision_id, path, payload, content_hash, indexable)
       values ($1,'site_settings',$2,$3,null,$4::jsonb,$5,false)`,
      [batchId, SETTINGS_ENTITY_ID, rev.id, JSON.stringify(settings), hashOf(settings)],
    )
    await audit(q, input.actor, 'publish.site_settings', input.reason, { batchId, revisionId: rev.id }, input.requestId)
    await q(`update pub.publish_batch set status = 'committed', committed_at = now() where id = $1`, [batchId])
    await enqueueTags(q, `batch:${batchId}`, ['site-settings'])
    return { batchId, seq: Number(batch['seq']), settings }
  })
}

/**
 * What publishing the current draft would change, and which published routes will show it (GLB-03). Compares the draft's
 * built snapshot with the live one; `valid: false` carries the reasons the draft cannot be published yet.
 */
export async function settingsImpactReport(
  db: Database,
  source: SettingsSource,
): Promise<{ valid: boolean; issues: string[]; changed: string[]; impact: SettingsImpact }> {
  const loaded = await source.load()
  const c = await db.connect()
  let live: Record<string, unknown> | undefined
  let routes: { entityType: string; path: string }[]
  try {
    live = (await c.query(`select payload from pub.snapshot where entity_type = 'site_settings' and is_current`))
      .rows[0]?.['payload'] as Record<string, unknown> | undefined
    routes = (
      await c.query(`select entity_type, path from pub.snapshot where is_current and path is not null`)
    ).rows.map((r) => ({ entityType: String(r['entity_type']), path: String(r['path']) }))
  } finally {
    c.release()
  }
  if (!loaded)
    return {
      valid: false,
      issues: ['There are no site settings yet.'],
      changed: [],
      impact: settingsImpact([], routes),
    }
  const byId = new Map(loaded.media.map((m) => [m.id, m]))
  const built = buildSiteSettings(loaded.draft, (id) => byId.get(id))
  if (!built.ok) return { valid: false, issues: built.issues, changed: [], impact: settingsImpact([], routes) }
  const after = { ...built.snapshot, defaultOg: built.snapshot.defaultOg ?? null } as Record<string, unknown>
  const changed = changedAreas(live ? { ...live, defaultOg: live['defaultOg'] ?? null } : null, after, [...AREAS])
  return { valid: true, issues: [], changed, impact: settingsImpact(changed, routes) }
}
