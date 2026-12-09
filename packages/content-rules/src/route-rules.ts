/**
 * Route registry rules (RTE-01, SEO-01, Requirements §9). PURE; mirrored by CHECKs and a trigger in the database.
 * Deliberately says nothing about WHICH paths exist per entity type: route patterns are locked by FND-03 (open).
 */
export const ROUTE_STATES = ['reserved', 'live', 'withdrawn', 'retired'] as const
export type RouteState = (typeof ROUTE_STATES)[number]
export const RETIRED_STATUSES = [404, 410] as const

const SEGMENT = '[a-z0-9]+(?:-[a-z0-9]+)*'
/** Mirrors the `cms.route.path` CHECK in db/reference-schema.sql: lowercase, no trailing slash. */
export const ROUTE_PATH = new RegExp(`^/(?:${SEGMENT}(?:/${SEGMENT})*)?$`)
const ROUTE_PATH_MAX = 200
/**
 * First segments the CMS and its API own on the same host. PROPOSED default (the full list belongs to the FND-03 route lock): a
 * public page can never be given a path that shadows the admin or the API.
 */
const RESERVED_ROOTS = ['admin', 'api'] as const

/** Paths are validated, never silently "fixed": an uppercase letter or a trailing slash is an error for the editor to see. Returns a reason, or null when valid. */
export function routePathError(path: unknown): string | null {
  if (typeof path !== 'string' || path === '') return 'A path is required.'
  if (!path.startsWith('/')) return 'A path starts with "/".'
  if (/[?#]/.test(path)) return 'A path has no query string or fragment.'
  if (path.length > ROUTE_PATH_MAX) return `A path is at most ${String(ROUTE_PATH_MAX)} characters.`
  if (path !== path.toLowerCase()) return 'A path is lowercase.'
  if (path.length > 1 && path.endsWith('/')) return 'A path has no trailing slash.'
  if (path.includes('//')) return 'A path has no empty segments.'
  if (!ROUTE_PATH.test(path)) return 'Use lowercase letters, digits and single hyphens in each segment.'
  const root = path.split('/')[1] ?? ''
  if ((RESERVED_ROOTS as readonly string[]).includes(root)) return `/${root} is reserved for the CMS and its API.`
  return null
}

/** reserved → live | retired; live → withdrawn | retired; withdrawn → live | retired; retired is final (a retired path is never reused). */
const TRANSITIONS: Record<RouteState, readonly RouteState[]> = {
  reserved: ['live', 'retired'],
  live: ['withdrawn', 'retired'],
  withdrawn: ['live', 'retired'],
  retired: [],
}
export const canTransition = (from: RouteState, to: RouteState): boolean => TRANSITIONS[from].includes(to)

/** A retired route carries the intended HTTP status (410 gone, or 404); every other state carries none. */
export const retiredStatusValid = (state: RouteState, status: number | null): boolean =>
  state === 'retired' ? status === 404 || status === 410 : status === null
