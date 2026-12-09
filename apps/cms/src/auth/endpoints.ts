import { addDataAndFileToRequest, type Endpoint, type PayloadRequest } from 'payload'
import { writeAudit } from '../audit/write'
import { can } from '../access/permissions'
import { generateSecret, base32Encode, openSecret, otpauthUri, sealSecret, verifyTotp } from './totp'

const ISSUER = 'Enosis CMS'
const json = (body: unknown, status = 200) => Response.json(body, { status })
const bodyCode = async (req: PayloadRequest): Promise<string> => {
  await addDataAndFileToRequest(req)
  const c = (req.data as { code?: unknown } | undefined)?.code
  return typeof c === 'string' ? c : ''
}

interface Row {
  id: string
  email: string
  mfaEnrolled?: boolean
  mfaPendingSecret?: string | null
}
const load = async (req: PayloadRequest, id: string) =>
  (await req.payload.findByID({
    collection: 'users',
    id,
    depth: 0,
    showHiddenFields: true,
    overrideAccess: true,
  })) as unknown as Row

/** POST /api/users/mfa/enrol — any signed-in user (this is how a powerless, unenrolled session becomes useful). */
export const enrol: Endpoint = {
  path: '/mfa/enrol',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return json({ error: 'Unauthorized' }, 401)
    const me = await load(req, String(req.user.id))
    if (me.mfaEnrolled) return json({ error: 'MFA is already enrolled. Ask an administrator to reset it.' }, 409)
    const secret = generateSecret()
    await req.payload.update({
      collection: 'users',
      id: me.id,
      data: { mfaPendingSecret: sealSecret(secret, req.payload.secret) },
      overrideAccess: true,
    })
    await writeAudit(
      req,
      { action: 'auth.mfa_enrol_started', collection: 'users', entityId: me.id },
      { inTransaction: false },
    )
    return json({ secret: base32Encode(secret), otpauthUri: otpauthUri(secret, me.email, ISSUER) })
  },
}

/** POST /api/users/mfa/confirm {code} — proves the authenticator works before MFA becomes mandatory for the account. */
export const confirm: Endpoint = {
  path: '/mfa/confirm',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return json({ error: 'Unauthorized' }, 401)
    const me = await load(req, String(req.user.id))
    if (me.mfaEnrolled || !me.mfaPendingSecret) return json({ error: 'No enrolment in progress.' }, 409)
    const counter = verifyTotp(openSecret(me.mfaPendingSecret, req.payload.secret), await bodyCode(req), Date.now())
    if (counter === null) return json({ error: 'Invalid code.' }, 400)
    await req.payload.update({
      collection: 'users',
      id: me.id,
      data: {
        mfaSecret: me.mfaPendingSecret,
        mfaPendingSecret: null,
        mfaEnrolled: true,
        mfaLastCounter: counter,
        mfaFailedAttempts: 0,
      },
      overrideAccess: true,
    })
    await writeAudit(
      req,
      { action: 'auth.mfa_enrolled', collection: 'users', entityId: me.id },
      { inTransaction: false },
    )
    return json({ enrolled: true })
  },
}

/** POST /api/users/:id/mfa/reset — administrators only; also ends all of the target's sessions (doc 06: "Users, roles, MFA reset"). The target must re-enrol. */
export const reset: Endpoint = {
  path: '/:id/mfa/reset',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return json({ error: 'Unauthorized' }, 401)
    // Not canWithMfa: an administrator must be enrolled to act. Re-check that here explicitly.
    const actor = await load(req, String(req.user.id))
    if (!can(req.user, 'users.manage') || actor.mfaEnrolled !== true) return json({ error: 'Forbidden' }, 403)
    const id = (req.routeParams as { id?: string } | undefined)?.id
    if (!id) return json({ error: 'Not found' }, 404)
    await req.payload.update({
      collection: 'users',
      id,
      data: {
        mfaSecret: null,
        mfaPendingSecret: null,
        mfaEnrolled: false,
        mfaLastCounter: null,
        mfaFailedAttempts: 0,
        mfaLockUntil: null,
        sessions: [],
      },
      overrideAccess: true,
    })
    await writeAudit(req, { action: 'auth.mfa_reset', collection: 'users', entityId: id }, { inTransaction: false })
    return json({ reset: true })
  },
}

/**
 * POST /api/users/first-register — closed. Payload's built-in route lets ANYONE who reaches an empty database create an
 * account (and our `roles` field would accept administrator). The first administrator is created out of band with
 * `pnpm db create-admin` (AUTH-02); this route shadows the built-in one and always refuses.
 */
export const closeFirstRegister: Endpoint = {
  path: '/first-register',
  method: 'post',
  handler: () =>
    json(
      {
        errors: [
          {
            message: 'First-user registration is disabled. Create the first administrator with `pnpm db create-admin`.',
          },
        ],
      },
      403,
    ),
}
