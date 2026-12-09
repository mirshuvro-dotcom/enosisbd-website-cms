import { describe, expect, it } from 'vitest'
import { ROLE_KEYS } from '../../src/access/permissions'
import { mfaRequired, mfaSatisfied } from '../../src/auth/mfa'

describe('MFA policy', () => {
  it('is required for every role except a lone Analyst', () => {
    for (const role of ROLE_KEYS) expect(mfaRequired({ roles: [role] }), role).toBe(role !== 'analyst')
    expect(mfaRequired({ roles: ['analyst', 'editor'] })).toBe(true)
  })
  it('fails closed on missing or odd data', () => {
    expect(mfaRequired(null)).toBe(true)
    expect(mfaRequired({})).toBe(true)
    expect(mfaRequired({ roles: 'editor' })).toBe(true)
  })
  it('is satisfied only by enrolment for required roles', () => {
    expect(mfaSatisfied({ roles: ['editor'] })).toBe(false)
    expect(mfaSatisfied({ roles: ['editor'], mfaEnrolled: 'true' })).toBe(false)
    expect(mfaSatisfied({ roles: ['editor'], mfaEnrolled: true })).toBe(true)
    expect(mfaSatisfied({ roles: ['analyst'] })).toBe(true)
  })
})
