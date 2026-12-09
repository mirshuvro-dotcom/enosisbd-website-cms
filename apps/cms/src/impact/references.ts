import { sql } from '@payloadcms/db-postgres/drizzle'
import type { CollectionConfig, Field, Payload, PayloadRequest } from 'payload'

/** One relationship field somewhere in a collection: `owner.path` points at `target`. */
interface ReferenceField {
  owner: string
  /** Dotted path as Payload queries it, e.g. `serviceLinks.service` (arrays are transparent). */
  path: string
  target: string
  /** True for `relationTo: [a, b]` fields: queried by `<path>.value` and `<path>.relationTo`. */
  polymorphic: boolean
}

const walk = (
  fields: readonly Field[],
  prefix: string,
  out: { path: string; targets: string[]; polymorphic: boolean }[],
): void => {
  for (const f of fields) {
    if (f.type === 'tabs') {
      for (const tab of f.tabs) walk(tab.fields, 'name' in tab && tab.name ? `${prefix}${tab.name}.` : prefix, out)
      continue
    }
    if (!('name' in f) || !f.name) {
      if ('fields' in f) walk(f.fields, prefix, out) // row / collapsible
      continue
    }
    const path = `${prefix}${f.name}`
    if (f.type === 'relationship' || f.type === 'upload') {
      const rel = f.relationTo
      out.push({ path, targets: Array.isArray(rel) ? rel : [rel], polymorphic: Array.isArray(rel) })
    } else if (f.type === 'array' || f.type === 'group') walk(f.fields, `${path}.`, out)
    else if (f.type === 'blocks') for (const b of f.blocks) walk(b.fields, `${path}.`, out) // block fields are queried as `<blocks>.<field>` across every block type
  }
}

/**
 * Every relationship in the collection configs, derived (not listed by hand) so a new relation field is covered by the
 * impact report the day it is added. This is the ONE place that knows who refers to whom (invariant 3).
 */
export function referenceFields(collections: readonly CollectionConfig[]): ReferenceField[] {
  const refs: ReferenceField[] = []
  for (const c of collections) {
    if (c.slug.startsWith('payload-')) continue // Payload's own bookkeeping (locks, preferences), not content
    const found: { path: string; targets: string[]; polymorphic: boolean }[] = []
    walk(c.fields, '', found)
    for (const f of found)
      for (const target of f.targets) refs.push({ owner: c.slug, path: f.path, target, polymorphic: f.polymorphic })
  }
  return refs
}

interface Referrer {
  entityType: string
  entityId: string
  field: string
  label: string
}

interface ImpactReport {
  routes: string[]
  menus: string[]
  inboundLinks: { entityType: string; entityId: string; field: string; label: string }[]
  sharedBlocks: string[]
  /** True when something still refers to the entity: the database refuses the delete (`ON DELETE RESTRICT`). */
  blocksDeletion: boolean
}

const MAX_PER_FIELD = 200

/** Who refers to `entityType/id`, drafts included (a draft that links it would break the day it is published). */
async function findReferrers(req: PayloadRequest, entityType: string, id: string): Promise<Referrer[]> {
  const payload: Payload = req.payload
  const owners = new Map(payload.config.collections.map((c) => [c.slug, c]))
  const out: Referrer[] = []
  for (const ref of referenceFields(payload.config.collections).filter((r) => r.target === entityType)) {
    const owner = owners.get(ref.owner)
    if (!owner) continue
    const res = await payload.find({
      collection: ref.owner as never,
      where: ref.polymorphic
        ? { and: [{ [`${ref.path}.value`]: { equals: id } }, { [`${ref.path}.relationTo`]: { equals: entityType } }] }
        : { [ref.path]: { equals: id } },
      depth: 0,
      limit: MAX_PER_FIELD,
      pagination: false,
      ...(owner.versions && owner.versions.drafts ? { draft: true } : {}),
      req,
      overrideAccess: false,
      user: req.user,
    })
    const useAs = owner.admin.useAsTitle
    for (const d of res.docs as unknown as Record<string, unknown>[]) {
      const label = useAs && typeof d[useAs] === 'string' ? d[useAs] : String(d['id'])
      out.push({ entityType: ref.owner, entityId: String(d['id']), field: ref.path, label })
    }
  }
  return out
}

type Db = { execute: (q: ReturnType<typeof sql>) => Promise<{ rows: Record<string, unknown>[] }> }

/** Public paths of the referring pages: what a change to the entity would touch on the live site (only `live` routes are public). */
async function liveRoutes(req: PayloadRequest, links: readonly Referrer[]): Promise<string[]> {
  const ids = [...new Set(links.map((l) => l.entityId))]
  if (ids.length === 0) return []
  const db = (req.payload.db as unknown as { drizzle: Db }).drizzle
  const res = await db.execute(
    sql`select path from cms.route where state = 'live' and entity_id in (${sql.join(
      ids.map((i) => sql`${i}::uuid`),
      sql`, `,
    )}) order by path`,
  )
  return res.rows.map((r) => String(r['path']))
}

/**
 * Impact report for deleting or changing an entity. `routes` are the live paths of the referring pages
 * (RTE-01); `menus` and `sharedBlocks` stay empty until NVG-02 and PUB-01; they are part of the contract already.
 */
export async function buildImpactReport(req: PayloadRequest, entityType: string, id: string): Promise<ImpactReport> {
  const inboundLinks = await findReferrers(req, entityType, id)
  return {
    routes: await liveRoutes(req, inboundLinks),
    menus: [],
    inboundLinks,
    sharedBlocks: [],
    blocksDeletion: inboundLinks.length > 0,
  }
}
