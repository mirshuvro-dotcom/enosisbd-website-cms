/**
 * THE permission matrix (docs/phase-0/06 §1). Pure: no Payload, no I/O. Every access function, hook and endpoint
 * derives from `can()`; nothing else may decide who may do what (AGENTS.md: server-side RBAC, single source).
 * Changing a row here requires "ask first" approval AND the matching row in doc 06 — test/unit/permissions.test.ts fails otherwise.
 */
export const ROLE_KEYS = [
  'administrator',
  'editor',
  'subject_reviewer',
  'seo_reviewer',
  'publisher',
  'analyst',
] as const
export type Role = (typeof ROLE_KEYS)[number]

const ALL = ROLE_KEYS

export const CAPABILITIES = {
  'users.manage': ['administrator'],
  'settings.system': ['administrator'],
  'content.edit': ['editor'],
  'sections.arrange': ['editor'],
  'nav.edit': ['editor'],
  'review.submit': ['editor'],
  'review.content': ['subject_reviewer'],
  'review.seo': ['seo_reviewer'],
  'seo.canonical.edit': ['seo_reviewer'],
  'redirect.create': ['seo_reviewer'],
  'redirect.activate': ['publisher'],
  publish: ['publisher'],
  'publish.global': ['publisher'],
  'retire.permanent': ['publisher'],
  'findings.waive': ['publisher'],
  'delete.referenced': [], // nobody: archive instead (ADM-04)
  'read.content': ALL,
  'leads.read': ['administrator'],
} as const satisfies Record<string, readonly Role[]>

export type Capability = keyof typeof CAPABILITIES

type HasRoles = object

/** True iff any of the user's roles grants the capability. Unauthenticated / role-less users are always denied. */
export function can(user: HasRoles | null | undefined, capability: Capability): boolean {
  const allowed: readonly string[] = CAPABILITIES[capability]
  const roles: unknown = (user as { roles?: unknown } | null | undefined)?.roles
  return Array.isArray(roles) && roles.some((r) => typeof r === 'string' && allowed.includes(r))
}
