import { z } from 'zod'

/** Shared payload building blocks, so limits are stated once. PURE. */
/** Plain, trimmed, non-empty text of at most `max` characters. Rich text arrives with the sanitising pipeline; until then narrative is plain text. */
export const text = (max: number) => z.string().trim().min(1).max(max)
export const optText = (max: number) => z.string().trim().max(max).optional()
/** A reference to another entity by id (resolved to a route at snapshot time; never a URL: invariant 5). */
export const entityId = z.string().min(1).max(64)

/** `n` generated items, for fixtures. */
export const many = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i))
