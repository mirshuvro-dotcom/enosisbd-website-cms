import { z } from 'zod'

/** Shared payload building blocks, so limits are stated once. PURE. */
/** Plain, trimmed, non-empty text of at most `max` characters. Rich text arrives with the sanitising pipeline; until then narrative is plain text. */
export const text = (max: number) => z.string().trim().min(1).max(max)
export const optText = (max: number) => z.string().trim().max(max).optional()
/** A reference to another entity by id (resolved to a route at snapshot time; never a URL: invariant 5). */
export const entityId = z.string().min(1).max(64)

/**
 * A call to action: a visible label and the entity it leads to. PROPOSED default (doc 05 only says "CTA"): internal targets only,
 * by entity reference, so the link is resolved to a published route at snapshot time and can never dangle or be a typed URL
 * (invariant 5). External URLs wait for a decision on an allow-list and `rel`/tracking rules.
 */
export const cta = z.object({ label: text(40), targetRef: entityId })

/** `n` generated items, for fixtures. */
export const many = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i))
