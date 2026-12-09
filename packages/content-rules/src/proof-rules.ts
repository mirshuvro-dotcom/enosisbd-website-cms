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
