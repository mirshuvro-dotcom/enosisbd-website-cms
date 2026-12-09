/** Page-identity rules shared by Payload validation, import and the publish validator. PURE (invariant 3). */
export const SLUG_MAX_LENGTH = 80
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** Mirrors `cms._page_base.slug` CHECK in db/reference-schema.sql (a test fails on drift). */
export const isValidSlug = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= SLUG_MAX_LENGTH && SLUG.test(value)

/**
 * Canonical override: absolute https URL, no credentials, no fragment, no whitespace.
 * Stricter than the SQL CHECK (`^https://`), which remains the backstop.
 */
export function isValidCanonicalOverride(value: unknown): value is string {
  if (typeof value !== 'string' || !value.startsWith('https://') || /\s/.test(value)) return false
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && u.hostname.length > 0 && u.username === '' && u.password === '' && u.hash === ''
  } catch {
    return false
  }
}
