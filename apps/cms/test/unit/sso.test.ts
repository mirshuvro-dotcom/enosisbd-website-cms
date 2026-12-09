import { describe, expect, it } from 'vitest'
import { resolveSsoUser, type SsoProvider, type VerifiedIdentity } from '../../src/auth/sso'

const users = [
  { id: '1', email: 'Editor@Example.test' },
  { id: '2', email: 'gone@example.test', disabled: true },
]
const id = (over: Partial<VerifiedIdentity>): VerifiedIdentity => ({
  issuer: 'https://idp.example.test',
  subject: 's',
  email: 'editor@example.test',
  emailVerified: true,
  ...over,
})

describe('SSO identity policy', () => {
  it('matches a pre-provisioned user case-insensitively', () => {
    expect(resolveSsoUser(id({}), users)?.id).toBe('1')
  })
  it('never creates or matches unknown users', () => {
    expect(resolveSsoUser(id({ email: 'new@example.test' }), users)).toBeNull()
  })
  it('requires a verified email', () => {
    expect(resolveSsoUser(id({ emailVerified: false }), users)).toBeNull()
  })
  it('refuses disabled users and missing identities', () => {
    expect(resolveSsoUser(id({ email: 'gone@example.test' }), users)).toBeNull()
    expect(resolveSsoUser(null, users)).toBeNull()
  })

  it('a provider adapter only has to implement verify(); a failed verification yields no session', async () => {
    const provider: SsoProvider = {
      id: 'fake',
      verify: (req) => Promise.resolve(req.headers.get('x-ok') ? id({}) : null),
    }
    const ok = await provider.verify(new Request('http://x', { headers: { 'x-ok': '1' } }))
    expect(resolveSsoUser(ok, users)?.id).toBe('1')
    expect(resolveSsoUser(await provider.verify(new Request('http://x')), users)).toBeNull()
  })
})
