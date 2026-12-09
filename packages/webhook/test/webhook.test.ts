import { describe, expect, it } from 'vitest'
import { createReplayGuard, signPayload, verifySignature } from '../src'

const SECRET = 's'.repeat(32)
const body = JSON.stringify({ batchSeq: 7, tags: ['page:/a'] })
const at = (s: string) => new Date(s)
const NOW = at('2026-06-01T10:00:00Z')

describe('webhook signature (PUB-03)', () => {
  it('verifies a fresh, correct signature', () => {
    const h = signPayload(SECRET, body, NOW)
    expect(verifySignature({ secret: SECRET, header: h, body, now: NOW }).ok).toBe(true)
  })
  it('rejects a wrong secret, a changed body and a malformed header', () => {
    const h = signPayload(SECRET, body, NOW)
    expect(verifySignature({ secret: 'x'.repeat(32), header: h, body, now: NOW })).toEqual({
      ok: false,
      reason: 'bad_signature',
    })
    expect(verifySignature({ secret: SECRET, header: h, body: body + ' ', now: NOW })).toEqual({
      ok: false,
      reason: 'bad_signature',
    })
    for (const bad of [null, undefined, '', 'v1=abc', 't=1,v1=zz', `t=1;v1=${'a'.repeat(64)}`])
      expect(verifySignature({ secret: SECRET, header: bad, body, now: NOW })).toEqual({
        ok: false,
        reason: 'malformed',
      })
  })
  it('accepts ±5 minutes and rejects beyond (clock skew and stale captures)', () => {
    const h = signPayload(SECRET, body, NOW)
    expect(verifySignature({ secret: SECRET, header: h, body, now: at('2026-06-01T10:05:00Z') }).ok).toBe(true)
    expect(verifySignature({ secret: SECRET, header: h, body, now: at('2026-06-01T09:55:00Z') }).ok).toBe(true)
    expect(verifySignature({ secret: SECRET, header: h, body, now: at('2026-06-01T10:05:01Z') })).toEqual({
      ok: false,
      reason: 'expired',
    })
    expect(verifySignature({ secret: SECRET, header: h, body, now: at('2026-06-01T09:54:59Z') })).toEqual({
      ok: false,
      reason: 'expired',
    })
  })
  it('rejects a replay of a valid signature, but a bad signature never reaches the store', () => {
    const seen = createReplayGuard(() => NOW)
    const h = signPayload(SECRET, body, NOW)
    expect(verifySignature({ secret: SECRET, header: h, body, now: NOW, seen }).ok).toBe(true)
    expect(verifySignature({ secret: SECRET, header: h, body, now: NOW, seen })).toEqual({
      ok: false,
      reason: 'replayed',
    })
    const forged = verifySignature({ secret: 'y'.repeat(32), header: h, body, now: NOW, seen })
    expect(forged).toEqual({ ok: false, reason: 'bad_signature' })
  })
  it('the replay store forgets signatures once they can no longer verify', () => {
    let clock = NOW
    const seen = createReplayGuard(() => clock)
    expect(seen('abc', new Date(NOW.getTime() + 1000))).toBe(false)
    expect(seen('abc', new Date(NOW.getTime() + 1000))).toBe(true)
    clock = new Date(NOW.getTime() + 2000)
    expect(seen('abc', new Date(clock.getTime() + 1000))).toBe(false)
  })
})
