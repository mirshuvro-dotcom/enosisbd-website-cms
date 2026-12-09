/**
 * Related-content engine (REL-01, CMP-06). PURE and deterministic: the same inputs always give the same output, in the
 * same order. One implementation: the snapshot builder (PUB-01) calls this; nothing else re-implements it (invariant 3).
 *
 * Order: pinned items first (editor order), then automatic matches by score (shared services weigh more than shared
 * industries, PROPOSED weights), then editorial priority, then recency, then id as the final tie-break.
 * Never filler: an automatic match must share at least one service or industry with the subject. Unpublished candidates
 * are never returned (not even when pinned). The subject itself and duplicates are dropped. Empty ⇒ `suppress`.
 */
export interface RelatedCandidate {
  id: string
  published: boolean
  serviceIds: readonly string[]
  industryIds: readonly string[]
  /** Higher first. Editorial priority; 0 when unset. */
  priority?: number
  /** ISO timestamp used for recency (meaningful update date). */
  updatedAt?: string | null
}

export interface RelatedSubject {
  id: string
  serviceIds: readonly string[]
  industryIds: readonly string[]
  /** Pinned candidate ids in the order the editor set. */
  pinnedIds?: readonly string[]
}

export const SERVICE_MATCH_WEIGHT = 2
export const INDUSTRY_MATCH_WEIGHT = 1

export interface RelatedResult {
  items: { id: string; reason: 'pinned' | 'auto'; score: number }[]
  /** True when there is nothing to show: the section must be omitted, not rendered empty. */
  suppress: boolean
}

const shared = (a: readonly string[], b: readonly string[]): number => {
  const s = new Set(a)
  return new Set(b.filter((x) => s.has(x))).size
}

export function relatedContent(
  subject: RelatedSubject,
  candidates: readonly RelatedCandidate[],
  cap: number,
): RelatedResult {
  const limit = Math.max(0, Math.floor(cap))
  const byId = new Map<string, RelatedCandidate>()
  for (const c of candidates) if (!byId.has(c.id)) byId.set(c.id, c) // first wins on duplicate ids
  const eligible = (c: RelatedCandidate | undefined): c is RelatedCandidate =>
    c !== undefined && c.published && c.id !== subject.id
  const score = (c: RelatedCandidate) =>
    shared(subject.serviceIds, c.serviceIds) * SERVICE_MATCH_WEIGHT +
    shared(subject.industryIds, c.industryIds) * INDUSTRY_MATCH_WEIGHT

  const items: RelatedResult['items'] = []
  const taken = new Set<string>()
  for (const id of subject.pinnedIds ?? []) {
    const c = byId.get(id)
    if (!eligible(c) || taken.has(id)) continue
    taken.add(id)
    items.push({ id, reason: 'pinned', score: score(c) })
  }
  const auto = [...byId.values()]
    .filter((c) => eligible(c) && !taken.has(c.id))
    .map((c) => ({ c, s: score(c) }))
    .filter((x) => x.s > 0)
    .sort(
      (a, b) =>
        b.s - a.s ||
        (b.c.priority ?? 0) - (a.c.priority ?? 0) ||
        (b.c.updatedAt ?? '').localeCompare(a.c.updatedAt ?? '') ||
        a.c.id.localeCompare(b.c.id),
    )
  for (const x of auto) items.push({ id: x.c.id, reason: 'auto', score: x.s })
  const out = items.slice(0, limit)
  return { items: out, suppress: out.length === 0 }
}
