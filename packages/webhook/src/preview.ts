import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Signed preview token (PVW-01, openapi `getPreview`): `<base64url JSON claims>.<base64url HMAC-SHA256>`. Short-lived (≤ 30 min,
 * enforced when minting AND verifying), bound to one entity and the actor who asked. The token only AUTHENTICATES the
 * request; what it renders is the live draft, built by the same builder as publish.
 */
export const PREVIEW_MAX_TTL_SECONDS = 1800
export const PREVIEW_DEFAULT_TTL_SECONDS = 900

export interface PreviewClaims {
  entityType: string
  entityId: string
  actorId: string
  /** Unix seconds. */
  iat: number
  exp: number
}

const b64 = (b: Buffer | string) => Buffer.from(b).toString('base64url')
const mac = (secret: string, part: string) => createHmac('sha256', secret).update(part).digest()

export function signPreviewToken(
  secret: string,
  claims: Pick<PreviewClaims, 'entityType' | 'entityId' | 'actorId'>,
  now: Date,
  ttlSeconds = PREVIEW_DEFAULT_TTL_SECONDS,
): { token: string; expiresAt: Date } {
  const ttl = Math.min(Math.max(1, Math.floor(ttlSeconds)), PREVIEW_MAX_TTL_SECONDS)
  const iat = Math.floor(now.getTime() / 1000)
  const full: PreviewClaims = { ...claims, iat, exp: iat + ttl }
  const part = b64(JSON.stringify(full))
  return { token: `${part}.${b64(mac(secret, part))}`, expiresAt: new Date(full.exp * 1000) }
}

export type PreviewResult =
  { ok: true; claims: PreviewClaims } | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' }

export function verifyPreviewToken(secret: string, token: string, now: Date): PreviewResult {
  const m = /^([A-Za-z0-9_-]{1,1000})\.([A-Za-z0-9_-]{43})$/.exec(token)
  if (!m?.[1] || !m[2]) return { ok: false, reason: 'malformed' }
  const expected = mac(secret, m[1])
  const given = Buffer.from(m[2], 'base64url')
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return { ok: false, reason: 'bad_signature' }
  let c: unknown
  try {
    c = JSON.parse(Buffer.from(m[1], 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  const o = c as Partial<PreviewClaims> | null
  if (
    !o ||
    typeof o.entityType !== 'string' ||
    typeof o.entityId !== 'string' ||
    typeof o.actorId !== 'string' ||
    !Number.isInteger(o.iat) ||
    !Number.isInteger(o.exp)
  )
    return { ok: false, reason: 'malformed' }
  const iat = o.iat as number
  const exp = o.exp as number
  if (exp - iat > PREVIEW_MAX_TTL_SECONDS || exp <= iat) return { ok: false, reason: 'malformed' }
  if (Math.floor(now.getTime() / 1000) >= exp) return { ok: false, reason: 'expired' }
  return { ok: true, claims: { entityType: o.entityType, entityId: o.entityId, actorId: o.actorId, iat, exp } }
}
