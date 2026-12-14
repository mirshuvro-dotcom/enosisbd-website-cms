/**
 * THE permission matrix (docs/phase-0/06 §1). Pure: no Payload, no I/O. Every access function, hook and endpoint
 * derives from `can()`; nothing else may decide who may do what (AGENTS.md: server-side RBAC, single source).
 * Roles inherit: `administrator` holds every content, review, SEO and publishing capability (no role switching), `superadmin` additionally
 * holds the protected security/system ones. Any reviewer may decide their own revision; such a decision is flagged as an override on the approval row and audited,
 * never a silent bypass. `workflow.override` only enables the one-step "Approve and publish" action. Changing a row here requires "ask first" approval AND the matching row in doc 06 — test/unit/permissions.test.ts fails otherwise.
 */
export const ROLE_KEYS = [
  'superadmin',
  'administrator',
  'editor',
  'subject_reviewer',
  'seo_reviewer',
  'publisher',
  'analyst',
] as const
export type Role = (typeof ROLE_KEYS)[number]

const ALL = ROLE_KEYS

/** Content, review, SEO and publishing authority held by Administrator and Super Admin alike. */
const ADMINS = ['administrator', 'superadmin'] as const

export const CAPABILITIES = {
  // Protected security / system capabilities: Super Admin only.
  'users.manage': ['superadmin'],
  'settings.system': ['superadmin'],
  'leads.read': ['superadmin'],
  'content.edit': ['editor', ...ADMINS],
  'sections.arrange': ['editor', ...ADMINS],
  'nav.edit': ['editor', ...ADMINS],
  'review.submit': ['editor', ...ADMINS],
  'review.content': ['subject_reviewer', ...ADMINS],
  'review.seo': ['seo_reviewer', ...ADMINS],
  'seo.canonical.edit': ['seo_reviewer', ...ADMINS],
  'redirect.create': ['seo_reviewer', ...ADMINS],
  'redirect.activate': ['publisher', ...ADMINS],
  publish: ['publisher', ...ADMINS],
  'publish.global': ['publisher', ...ADMINS],
  'retire.permanent': ['publisher', ...ADMINS],
  'findings.waive': ['publisher', ...ADMINS],
  'workflow.override': [...ADMINS], // one-step "Approve and publish" in the editor (self-review itself is open to every reviewer)
  'delete.referenced': [], // nobody: archive instead (ADM-04)
  'read.content': ALL,
} as const satisfies Record<string, readonly Role[]>

export type Capability = keyof typeof CAPABILITIES

type HasRoles = object

/** True iff any of the user's roles grants the capability. Unauthenticated / role-less users are always denied. */
export function can(user: HasRoles | null | undefined, capability: Capability): boolean {
  const allowed: readonly string[] = CAPABILITIES[capability]
  const roles: unknown = (user as { roles?: unknown } | null | undefined)?.roles
  return Array.isArray(roles) && roles.some((r) => typeof r === 'string' && allowed.includes(r))
}
