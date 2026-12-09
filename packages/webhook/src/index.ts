import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Signed CMS → web webhook (PUB-03, api/openapi.yaml `revalidateWebhook`). Shared by the sender (apps/cms) and the receiver
 * (apps/web), so both sides agree by construction. No I/O. The body carries cache tags, never content.
 *
 * Header `X-Enosis-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">`. The receiver rejects a timestamp
 * outside ±5 minutes and a signature it has already seen (replay protection).
 */
export const SIGNATURE_HEADER = 'x-enosis-signature'
export const TOLERANCE_SECONDS = 300

const mac = (secret: string, t: number, body: string): string =>
  createHmac('sha256', secret)
    .update(`${String(t)}.${body}`)
    .digest('hex')

export function signPayload(secret: string, body: string, now: Date): string {
  const t = Math.floor(now.getTime() / 1000)
  return `t=${String(t)},v1=${mac(secret, t, body)}`
}

export type VerifyResult =
  { ok: true; signature: string } | { ok: false; reason: 'malformed' | 'expired' | 'bad_signature' | 'replayed' }

/**
 * `seen` records a signature and returns true if it was already recorded (replay). Pass a shared store in production; the
 * check runs only AFTER the signature is proven valid, so an attacker cannot fill the store with junk.
 */
export function verifySignature(input: {
  secret: string
  header: string | null | undefined
  body: string
  now: Date
  toleranceSeconds?: number
  seen?: (signature: string, expiresAt: Date) => boolean
}): VerifyResult {
  const m = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(input.header ?? '')
  if (!m?.[1] || !m[2]) return { ok: false, reason: 'malformed' }
  const t = Number(m[1])
  const tolerance = input.toleranceSeconds ?? TOLERANCE_SECONDS
  if (Math.abs(Math.floor(input.now.getTime() / 1000) - t) > tolerance) return { ok: false, reason: 'expired' }
  const expected = Buffer.from(mac(input.secret, t, input.body), 'hex')
  const given = Buffer.from(m[2], 'hex')
  if (expected.length !== given.length || !timingSafeEqual(expected, given))
    return { ok: false, reason: 'bad_signature' }
  if (input.seen?.(m[2], new Date((t + tolerance) * 1000))) return { ok: false, reason: 'replayed' }
  return { ok: true, signature: m[2] }
}

/** In-memory replay store (single instance, or per instance with a short window). Expired entries are dropped as it goes. */
export function createReplayGuard(now: () => Date = () => new Date()): (signature: string, expiresAt: Date) => boolean {
  const store = new Map<string, number>()
  return (signature, expiresAt) => {
    const t = now().getTime()
    for (const [k, exp] of store) if (exp <= t) store.delete(k)
    if (store.has(signature)) return true
    store.set(signature, expiresAt.getTime())
    return false
  }
}

export { PREVIEW_DEFAULT_TTL_SECONDS, PREVIEW_MAX_TTL_SECONDS, signPreviewToken, verifyPreviewToken } from './preview'
export type { PreviewClaims, PreviewResult } from './preview'
