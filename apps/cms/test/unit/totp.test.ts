import { describe, expect, it } from 'vitest'
import {
  base32Decode,
  base32Encode,
  generateSecret,
  hotp,
  openSecret,
  otpauthUri,
  sealSecret,
  verifyTotp,
} from '../../src/auth/totp'

const RFC_SECRET = Buffer.from('12345678901234567890')

describe('TOTP (RFC 6238 / RFC 4226)', () => {
  it('HOTP matches RFC 4226 appendix D vectors', () => {
    const expected = [
      '755224',
      '287082',
      '359152',
      '969429',
      '338314',
      '254676',
      '287922',
      '162583',
      '399871',
      '520489',
    ]
    for (const [counter, code] of expected.entries()) expect(hotp(RFC_SECRET, counter, 6)).toBe(code)
  })

  it('TOTP matches RFC 6238 SHA-1 vectors (8 digits)', () => {
    const vectors: [number, string][] = [
      [59, '94287082'],
      [1111111109, '07081804'],
      [1111111111, '14050471'],
      [1234567890, '89005924'],
      [2000000000, '69279037'],
    ]
    for (const [t, code] of vectors) expect(hotp(RFC_SECRET, Math.floor(t / 30), 8)).toBe(code)
  })

  it('base32 round-trips and matches RFC 4648 vectors', () => {
    expect(base32Encode(Buffer.from('foobar'))).toBe('MZXW6YTBOI')
    expect(base32Decode('MZXW6YTBOI').toString()).toBe('foobar')
    const s = generateSecret()
    expect(base32Decode(base32Encode(s)).equals(s)).toBe(true)
    expect(s.length).toBe(20)
  })

  it('verify accepts the current and adjacent step only, returns the matched counter, rejects malformed codes', () => {
    const now = 1_700_000_000_000
    const step = Math.floor(now / 1000 / 30)
    const code = hotp(RFC_SECRET, step, 6)
    expect(verifyTotp(RFC_SECRET, code, now)).toBe(step)
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step - 1, 6), now)).toBe(step - 1)
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step + 1, 6), now)).toBe(step + 1)
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step + 2, 6), now)).toBeNull()
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step - 2, 6), now)).toBeNull()
    for (const bad of ['', '12345', '1234567', 'abcdef', ' 123456']) expect(verifyTotp(RFC_SECRET, bad, now)).toBeNull()
  })

  it('verify can refuse replays: codes at or before lastCounter are rejected', () => {
    const now = 1_700_000_000_000
    const step = Math.floor(now / 1000 / 30)
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step, 6), now, step)).toBeNull()
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step, 6), now, step - 1)).toBe(step)
  })

  it('otpauth URI carries issuer and account, URL-encoded', () => {
    const uri = otpauthUri(RFC_SECRET, 'a b@example.test', 'Enosis CMS')
    expect(uri).toBe(
      `otpauth://totp/Enosis%20CMS:a%20b%40example.test?secret=${base32Encode(RFC_SECRET)}&issuer=Enosis%20CMS&algorithm=SHA1&digits=6&period=30`,
    )
  })

  it('sealed secrets are authenticated, non-deterministic and bound to the app key', () => {
    const key = 'k'.repeat(32)
    const a = sealSecret(RFC_SECRET, key)
    const b = sealSecret(RFC_SECRET, key)
    expect(a).not.toBe(b)
    expect(a).not.toContain(base32Encode(RFC_SECRET))
    expect(openSecret(a, key).equals(RFC_SECRET)).toBe(true)
    expect(() => openSecret(a, 'z'.repeat(32))).toThrow()
    const tampered = a.slice(0, -2) + (a.endsWith('AA') ? 'BB' : 'AA')
    expect(() => openSecret(tampered, key)).toThrow()
  })
})
