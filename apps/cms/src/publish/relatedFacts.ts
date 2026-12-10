import type { RelatedCandidate } from '@enosis/content-rules'
import type { BuildContext, EntityRef } from '@enosis/snapshot-builder'

/**
 * Related-content inputs for ONE page (REL-01 / PUB-01 glue). PURE: rows in, facts out. The pool is every currently published
 * service, industry and article (their immutable revision content gives the typed links). PROPOSED defaults, because doc 05 only
 * says "pinned + auto":
 *  - what a service relates to: its industries (`industryLinks`); an industry relates to the services that list it;
 *    an article / case study relates to its `serviceLinks` and `industryLinks`;
 *  - editorial priority is 0 for every candidate (per-link priorities are not combined into one number yet);
 *  - recency is the candidate's last publish time.
 * Page kinds with no typed links (generic pages) get no automatic matches; their related sections show pins only.
 */
export interface PoolRow {
  entityType: string
  entityId: string
  path: string
  title: string
  lastmod: string | null
  /** The immutable revision content as stored (depth 0). */
  content: Record<string, unknown>
}

const idOf = (v: unknown): string | null =>
  typeof v === 'string' || typeof v === 'number'
    ? String(v)
    : typeof v === 'object' && v !== null && 'id' in v
      ? idOf(v.id)
      : null

/** Ids from a typed join array such as `industryLinks: [{ industry: id }]`. */
export function linkIds(content: Record<string, unknown>, field: string, as: string): string[] {
  const rows = content[field]
  if (!Array.isArray(rows)) return []
  return rows.flatMap((r) => {
    const id = r && typeof r === 'object' ? idOf((r as Record<string, unknown>)[as]) : null
    return id ? [id] : []
  })
}

/** The page types whose related sections get automatic matches. */
const OWN_LINKS: Record<string, { services: boolean; industries: boolean }> = {
  service: { services: false, industries: true },
  article: { services: true, industries: true },
  case_study: { services: true, industries: true },
}

export function relatedFacts(
  subject: { entityType: string; entityId: string; doc: Record<string, unknown> },
  pool: readonly PoolRow[],
): { related: NonNullable<BuildContext['related']>; entities: Map<string, EntityRef> } {
  const servicesOf = new Map<string, string[]>() // industry id -> published services that list it
  for (const r of pool)
    if (r.entityType === 'service')
      for (const ind of linkIds(r.content, 'industryLinks', 'industry'))
        servicesOf.set(ind, [...(servicesOf.get(ind) ?? []), r.entityId])

  const candidates: (RelatedCandidate & { entityType: string; group?: string })[] = pool.map((r) => {
    const own = {
      service: { s: [r.entityId], i: linkIds(r.content, 'industryLinks', 'industry') },
      industry: { s: servicesOf.get(r.entityId) ?? [], i: [r.entityId] },
      article: {
        s: linkIds(r.content, 'serviceLinks', 'service'),
        i: linkIds(r.content, 'industryLinks', 'industry'),
      },
      case_study: {
        s: linkIds(r.content, 'serviceLinks', 'service'),
        i: linkIds(r.content, 'industryLinks', 'industry'),
      },
    }[r.entityType] ?? { s: [], i: [] }
    return {
      id: r.entityId,
      entityType: r.entityType,
      published: true, // the pool holds current snapshots only
      serviceIds: own.s,
      industryIds: own.i,
      priority: 0,
      updatedAt: r.lastmod,
      // The category a service sits under, for the grouped hub listing.
      ...(r.entityType === 'service' && idOf(r.content['category'])
        ? { group: idOf(r.content['category']) as string }
        : {}),
    }
  })

  const mine = OWN_LINKS[subject.entityType]
  const doc = subject.doc
  const subjectServices =
    subject.entityType === 'service'
      ? [subject.entityId]
      : subject.entityType === 'industry'
        ? (servicesOf.get(subject.entityId) ?? [])
        : mine?.services
          ? linkIds(doc, 'serviceLinks', 'service')
          : []
  const subjectIndustries =
    subject.entityType === 'industry'
      ? [subject.entityId]
      : mine?.industries
        ? linkIds(doc, 'industryLinks', 'industry')
        : []

  return {
    related: {
      subject: { id: subject.entityId, serviceIds: subjectServices, industryIds: subjectIndustries },
      candidates,
    },
    entities: new Map(pool.map((r) => [r.entityId, { path: r.path, title: r.title, published: true }])),
  }
}
