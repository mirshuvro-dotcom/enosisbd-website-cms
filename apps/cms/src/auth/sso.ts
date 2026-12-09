/**
 * SSO adapter port (AUTH-02). No provider is chosen yet (open decision), so this is the contract plus the policy every
 * provider must pass through. A future adapter (OIDC/SAML) only has to produce a `VerifiedIdentity`.
 */
export interface VerifiedIdentity {
  issuer: string
  subject: string
  email: string
  emailVerified: boolean
}

export interface SsoProvider {
  readonly id: string
  /** Validate the provider's response (signature, audience, expiry, nonce) and return the identity, or null. */
  verify(request: Request): Promise<VerifiedIdentity | null>
}

interface KnownUser {
  id: string
  email: string
  disabled?: boolean
}

/**
 * Policy (pure, tested): SSO only signs in PRE-PROVISIONED users. No auto-creation (it would hand out roles), the
 * provider must assert a verified email, and matching is by exact lower-cased email. SSO never bypasses MFA enrolment
 * rules or the permission matrix: the resulting user is subject to the same canWithMfa checks.
 */
export function resolveSsoUser(identity: VerifiedIdentity | null, users: readonly KnownUser[]): KnownUser | null {
  if (!identity?.emailVerified) return null
  const email = identity.email.trim().toLowerCase()
  const match = users.find((u) => u.email.trim().toLowerCase() === email)
  return match && !match.disabled ? match : null
}
