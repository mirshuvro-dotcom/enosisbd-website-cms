import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from 'node:crypto'

/** Pure RFC 4226/6238 TOTP (SHA-1, 6 digits, 30 s: the profile every authenticator app supports). No dependency by design (doc 02 §4). */
const STEP_SECONDS = 30
const DIGITS = 6
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function hotp(secret: Buffer, counter: number, digits = DIGITS): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(counter))
  const h = createHmac('sha1', secret).update(msg).digest()
  const off = (h[19] ?? 0) & 0x0f
  const bin =
    (((h[off] ?? 0) & 0x7f) << 24) |
    (((h[off + 1] ?? 0) & 0xff) << 16) |
    (((h[off + 2] ?? 0) & 0xff) << 8) |
    ((h[off + 3] ?? 0) & 0xff)
  return String(bin % 10 ** digits).padStart(digits, '0')
}

export const generateSecret = (): Buffer => randomBytes(20)

export function base32Encode(buf: Buffer): string {
  let bits = 0
  let value = 0
  let out = ''
  for (const byte of buf) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      out += ALPHABET.charAt((value >>> (bits - 5)) & 31)
      bits -= 5
    }
  }
  if (bits > 0) out += ALPHABET.charAt((value << (5 - bits)) & 31)
  return out
}

export function base32Decode(text: string): Buffer {
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const ch of text.replace(/=+$/, '').toUpperCase()) {
    const idx = ALPHABET.indexOf(ch)
    if (idx < 0) throw new Error('invalid base32')
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

/**
 * Returns the matched time-step counter (current ±1 step for clock drift) or null.
 * `lastCounter` = the last accepted counter for this user: anything at or before it is a replay and is refused.
 */
export function verifyTotp(secret: Buffer, code: string, nowMs: number, lastCounter = -1): number | null {
  if (!/^\d{6}$/.test(code)) return null
  const current = Math.floor(nowMs / 1000 / STEP_SECONDS)
  let matched: number | null = null
  for (const c of [current - 1, current, current + 1]) {
    const expected = Buffer.from(hotp(secret, c))
    // evaluate all three (no early exit) so timing does not reveal which step matched
    if (timingSafeEqual(expected, Buffer.from(code)) && c > lastCounter && matched === null) matched = c
  }
  return matched
}

export function otpauthUri(secret: Buffer, account: string, issuer: string): string {
  const i = encodeURIComponent(issuer)
  return `otpauth://totp/${i}:${encodeURIComponent(account)}?secret=${base32Encode(secret)}&issuer=${i}&algorithm=SHA1&digits=${String(DIGITS)}&period=${String(STEP_SECONDS)}`
}

/** AES-256-GCM at rest; the key is derived (HKDF) from the app secret, so rotating PAYLOAD_SECRET invalidates enrolments (documented). */
const key = (appSecret: string) => Buffer.from(hkdfSync('sha256', appSecret, '', 'enosis-totp-secret-v1', 32))

export function sealSecret(secret: Buffer, appSecret: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(appSecret), iv)
  const ct = Buffer.concat([c.update(secret), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64url')
}

export function openSecret(sealed: string, appSecret: string): Buffer {
  const raw = Buffer.from(sealed, 'base64url')
  const d = createDecipheriv('aes-256-gcm', key(appSecret), raw.subarray(0, 12))
  d.setAuthTag(raw.subarray(12, 28))
  return Buffer.concat([d.update(raw.subarray(28)), d.final()])
}
