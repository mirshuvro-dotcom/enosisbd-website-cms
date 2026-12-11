import { sql } from '@payloadcms/db-postgres/drizzle'
import { APIError, type CollectionBeforeOperationHook, type Payload } from 'payload'
import { emailHash, LOGIN_EMAIL_HASH_KEY } from '../audit/auth-hooks'
import { writeAudit } from '../audit/write'
import { isDevMfaExempt } from './mfa'
import { LOCK_MILLISECONDS, MAX_LOGIN_ATTEMPTS } from './policy'
import { openSecret, verifyTotp } from './totp'

interface Executor {
  drizzle: { execute: (q: ReturnType<typeof sql>) => Promise<{ rows: Record<string, unknown>[] }> }
}
const exec = (payload: Payload, q: ReturnType<typeof sql>) => (payload.db as unknown as Executor).drizzle.execute(q)

/** Generic on purpose: never reveals whether an email exists, is enrolled, or which factor failed. */
const deny = () => new APIError('The email or password provided is incorrect.', 401, null, true)

interface StoredUser {
  id: string
  mfaEnrolled?: boolean
  mfaSecret?: string | null
  mfaLastCounter?: number | null
  mfaLockUntil?: string | null
}

/**
 * Second factor, evaluated BEFORE Payload verifies the password (beforeOperation 'login').
 * Why here and not beforeLogin: Payload runs beforeLogin after the password check and after it has reset its own
 * attempt counter, inside the login transaction. A wrong code there would never count toward lockout (unlimited guessing)
 * and any counter we wrote would be rolled back by our own throw. So: own atomic counters, outside the transaction.
 * Password reset by email is disabled: it mints a session and would bypass this gate (admins reset passwords).
 */
// `operation` is flagged @deprecated only for its 'read' union member; we compare against login/forgotPassword/resetPassword.
// eslint-disable-next-line @typescript-eslint/no-deprecated
export const mfaLoginGate: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation === 'forgotPassword' || operation === 'resetPassword') {
    throw new APIError('Password reset by email is disabled. Ask an administrator.', 403, null, true)
  }
  if (operation !== 'login') return args

  const data = (args as { data?: { email?: unknown; totp?: unknown } }).data
  const email = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : ''
  if (!email) return args
  ;(req.context as Record<string, unknown>)[LOGIN_EMAIL_HASH_KEY] = emailHash(email)
  const payload = req.payload
  if (isDevMfaExempt(email)) {
    // Local development only (boot-validated allow-list). Password is still checked by Payload; every use is audited.
    await writeAudit(
      req,
      { action: 'auth.mfa_dev_exempt', collection: 'users', entityId: null, actorId: null },
      { inTransaction: false },
    ).catch(() => undefined)
    return args
  }
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    showHiddenFields: true,
    overrideAccess: true,
  })
  const user = found.docs[0] as unknown as StoredUser | undefined
  if (!user?.mfaEnrolled) return args // unenrolled: password-only session, powerless until enrolled (canWithMfa)

  const failed = async (action: string) => {
    await writeAudit(
      req,
      { action, collection: 'users', entityId: user.id, actorId: user.id },
      { inTransaction: false },
    ).catch((e: unknown) => {
      payload.logger.error({
        msg: 'audit write failed for MFA failure',
        err: e instanceof Error ? e.message : 'unknown',
      })
    })
    return deny()
  }
  if (user.mfaLockUntil && new Date(user.mfaLockUntil).getTime() > Date.now()) throw await failed('auth.mfa_locked')
  const code = typeof data?.totp === 'string' ? data.totp : (req.headers.get('x-totp-code') ?? '')
  const counter = user.mfaSecret
    ? verifyTotp(openSecret(user.mfaSecret, payload.secret), code, Date.now(), user.mfaLastCounter ?? -1)
    : null

  if (counter === null) {
    const lockSeconds = LOCK_MILLISECONDS / 1000
    await exec(
      payload,
      sql`update "cms"."users" set
        "mfa_lock_until" = case when coalesce("mfa_failed_attempts",0) + 1 >= ${MAX_LOGIN_ATTEMPTS} then now() + make_interval(secs => ${lockSeconds}) else "mfa_lock_until" end,
        "mfa_failed_attempts" = case when coalesce("mfa_failed_attempts",0) + 1 >= ${MAX_LOGIN_ATTEMPTS} then 0 else coalesce("mfa_failed_attempts",0) + 1 end
        where "id" = ${user.id}`,
    )
    throw await failed('auth.mfa_failed')
  }
  // Consume the step atomically: a parallel replay of the same code updates zero rows.
  const res = await exec(
    payload,
    sql`update "cms"."users" set "mfa_last_counter" = ${counter}, "mfa_failed_attempts" = 0
      where "id" = ${user.id} and coalesce("mfa_last_counter", -1) < ${counter} returning "id"`,
  )
  if (res.rows.length === 0) throw await failed('auth.mfa_replay')
  return args
}
