/** Proof and evidence rules (MOD-03, AGENTS invariant 7: never fabricate proof). PURE. Vocabularies mirror the SQL enums. */

export const INDUSTRY_TIERS = ['core', 'conditional', 'validate'] as const
export type IndustryTier = (typeof INDUSTRY_TIERS)[number]
export const EVIDENCE_STATES = ['unverified', 'in_validation', 'approved', 'rejected'] as const
export type EvidenceState = (typeof EVIDENCE_STATES)[number]
export const PERMISSION_STATES = [
  'not_requested',
  'requested',
  'named_approved',
  'anonymized_approved',
  'denied',
] as const
export type PermissionState = (typeof PERMISSION_STATES)[number]

/** Reasons an industry may not go live. Conditional and validate tiers need approved evidence; core does not. */
export function industryPublishBlockers(i: { tier: IndustryTier; evidenceState: EvidenceState }): string[] {
  return i.tier !== 'core' && i.evidenceState !== 'approved'
    ? [`Industry tier "${i.tier}" needs evidence_state "approved" before publishing (currently "${i.evidenceState}").`]
    : []
}

export type ClientVisibility = 'named' | 'anonymised' | 'hidden'

/** What may be shown about a client. Expired permission hides it (the expiry date itself is still valid). */
export function clientVisibility(
  c: { permissionState: PermissionState; permissionExpiresAt?: string | null },
  now: Date,
): ClientVisibility {
  if (c.permissionExpiresAt && c.permissionExpiresAt < now.toISOString().slice(0, 10)) return 'hidden'
  if (c.permissionState === 'named_approved') return 'named'
  if (c.permissionState === 'anonymized_approved') return 'anonymised'
  return 'hidden'
}

export interface CredentialLike {
  verifiedBy?: string | null
  verifiedAt?: string | null
}

/** Credentials are shown only when someone verified them (author credentials, doc 04). */
export const renderableCredentials = <T extends CredentialLike>(items: readonly T[]): T[] =>
  items.filter((c) => Boolean(c.verifiedBy) && Boolean(c.verifiedAt))

export interface CaseResultLike {
  statement: string
  source?: string | null
  approvalState: EvidenceState
  expiresAt?: string | null
}

const today = (now: Date) => now.toISOString().slice(0, 10)
const unexpired = (expiresAt: string | null | undefined, now: Date) => !expiresAt || expiresAt >= today(now)

/** Case results are verified results only: approved, with a source, not expired. Order is the editor's order. */
export const visibleCaseResults = <T extends CaseResultLike>(results: readonly T[], now: Date): T[] =>
  results.filter((r) => r.approvalState === 'approved' && Boolean(r.source?.trim()) && unexpired(r.expiresAt, now))

/**
 * What a case study may say about its client. The case's anonymised flag always wins ("Client name withheld");
 * naming needs the case AND the client record to be `named_approved` and the client's permission unexpired.
 */
export function caseClientDisplay(
  c: {
    isAnonymized: boolean
    casePermission: PermissionState
    clientPermission: PermissionState | null
    clientPermissionExpiresAt?: string | null
  },
  now: Date,
): ClientVisibility {
  if (c.isAnonymized)
    return c.casePermission === 'anonymized_approved' || c.casePermission === 'named_approved' ? 'anonymised' : 'hidden'
  if (c.clientPermission === null) return 'hidden'
  const client = clientVisibility(
    { permissionState: c.clientPermission, permissionExpiresAt: c.clientPermissionExpiresAt ?? null },
    now,
  )
  if (c.casePermission === 'named_approved' && client === 'named') return 'named'
  const anonymisable = (p: PermissionState) => p === 'anonymized_approved' || p === 'named_approved'
  if (client !== 'hidden' && anonymisable(c.casePermission) && anonymisable(c.clientPermission)) return 'anonymised'
  return 'hidden'
}

/** Testimonials appear only when tied to a case or client, approved, sourced and unexpired. */
export const testimonialShowable = (
  t: {
    caseStudyId: string | null
    clientId: string | null
    approvalState: EvidenceState
    source?: string | null
    expiresAt?: string | null
  },
  now: Date,
): boolean =>
  (t.caseStudyId !== null || t.clientId !== null) &&
  t.approvalState === 'approved' &&
  Boolean(t.source?.trim()) &&
  unexpired(t.expiresAt, now)
