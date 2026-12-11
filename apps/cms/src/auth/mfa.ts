/** MFA policy (AUTH-02): every role except a lone Analyst must have enrolled TOTP before the account can do anything. */
const MFA_EXEMPT_ROLES: readonly string[] = ['analyst']

interface MfaUser {
  email?: unknown
  roles?: unknown
  mfaEnrolled?: unknown
}

/**
 * Local-development exemption (DEV_MFA_EXEMPT_EMAILS). The list is validated at boot by `loadEnv` (loopback + development/test only)
 * and handed here once by payload.config. Never derived from a request. Default: nobody.
 */
let devExempt: ReadonlySet<string> = new Set()
export const configureDevMfaExemption = (emails: readonly string[]): void => {
  devExempt = new Set(emails.map((e) => e.toLowerCase()))
}
export const isDevMfaExempt = (email: unknown): boolean =>
  typeof email === 'string' && devExempt.has(email.trim().toLowerCase())

export function mfaRequired(user: MfaUser | null | undefined): boolean {
  if (isDevMfaExempt(user?.email)) return false
  const roles: unknown = user?.roles
  if (!Array.isArray(roles)) return true // unknown roles: fail closed
  return roles.some((r) => typeof r === 'string' && !MFA_EXEMPT_ROLES.includes(r))
}

/** True when the account has no outstanding MFA obligation. A password-only session for an unenrolled MFA role is powerless. */
export function mfaSatisfied(user: MfaUser | null | undefined): boolean {
  return !mfaRequired(user) || user?.mfaEnrolled === true
}
