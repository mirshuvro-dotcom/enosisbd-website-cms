/** MFA policy (AUTH-02): every role except a lone Analyst must have enrolled TOTP before the account can do anything. */
const MFA_EXEMPT_ROLES: readonly string[] = ['analyst']

interface MfaUser {
  roles?: unknown
  mfaEnrolled?: unknown
}

export function mfaRequired(user: MfaUser | null | undefined): boolean {
  const roles: unknown = user?.roles
  if (!Array.isArray(roles)) return true // unknown roles: fail closed
  return roles.some((r) => typeof r === 'string' && !MFA_EXEMPT_ROLES.includes(r))
}

/** True when the account has no outstanding MFA obligation. A password-only session for an unenrolled MFA role is powerless. */
export function mfaSatisfied(user: MfaUser | null | undefined): boolean {
  return !mfaRequired(user) || user?.mfaEnrolled === true
}
