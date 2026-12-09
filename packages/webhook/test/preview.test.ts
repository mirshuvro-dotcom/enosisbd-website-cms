import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { PREVIEW_MAX_TTL_SECONDS, signPreviewToken, verifyPreviewToken } from '../src'

const SECRET = 'p'.repeat(32)
const NOW = new Date('2026-06-01T10:00:00Z')
const at = (s: number) => new Date(NOW.getTime() + s * 1000)
const claims = { entityType: 'page', entityId: '11111111-1111-4111-8111-111111111111', actorId: 'u1' }

describe('preview token (PVW-01)', () => {
  it('round-trips and carries the claims', () => {
    const { token, expiresAt } = signPreviewToken(SECRET, claims, NOW)
    const r = verifyPreviewToken(SECRET, token, at(10))
    expect(r.ok && r.claims).toMatchObject(claims)
    expect(expiresAt.getTime() - NOW.getTime()).toBe(900_000)
  })
  it('expires, exactly at exp', () => {
    const { token } = signPreviewToken(SECRET, claims, NOW, 60)
    expect(verifyPreviewToken(SECRET, token, at(59)).ok).toBe(true)
    expect(verifyPreviewToken(SECRET, token, at(60))).toEqual({ ok: false, reason: 'expired' })
  })
  it('caps the lifetime at 30 minutes when minting', () => {
    const { expiresAt } = signPreviewToken(SECRET, claims, NOW, 86_400)
    expect(expiresAt.getTime() - NOW.getTime()).toBe(PREVIEW_MAX_TTL_SECONDS * 1000)
  })
  it('rejects forgery: wrong secret, tampered claims, truncated, garbage', () => {
    const { token } = signPreviewToken(SECRET, claims, NOW)
    expect(verifyPreviewToken('q'.repeat(32), token, NOW)).toEqual({ ok: false, reason: 'bad_signature' })
    const [part, sig] = token.split('.') as [string, string]
    const forged = Buffer.from(
      JSON.stringify({ ...JSON.parse(Buffer.from(part, 'base64url').toString()), entityId: 'other' }),
    ).toString('base64url')
    expect(verifyPreviewToken(SECRET, `${forged}.${sig}`, NOW)).toEqual({ ok: false, reason: 'bad_signature' })
    for (const bad of ['', 'abc', token.slice(0, -2), `${part}.`, '.', `${part}.${sig}x`])
      expect(verifyPreviewToken(SECRET, bad, NOW).ok, bad).toBe(false)
  })
  it('rejects a correctly signed token that claims a longer lifetime than allowed', () => {
    const part = Buffer.from(
      JSON.stringify({ ...claims, iat: 1000, exp: 1000 + PREVIEW_MAX_TTL_SECONDS + 1 }),
    ).toString('base64url')
    const token = `${part}.${createHmac('sha256', SECRET).update(part).digest('base64url')}`
    expect(verifyPreviewToken(SECRET, token, new Date(1_000_000))).toEqual({ ok: false, reason: 'malformed' })
  })
})
