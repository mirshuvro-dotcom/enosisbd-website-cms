import { createHash } from 'node:crypto'
import { AuthenticationError, LockedAuth, type CollectionAfterErrorHook, type CollectionAfterLoginHook } from 'payload'
import { idOf, writeAudit } from './write'

/** Attempted identities are stored as a hash, never in clear (invariant 10: no PII in logs; the audit table is restricted but needs no more than this). */
export const emailHash = (email: string): string =>
  createHash('sha256').update(email.trim().toLowerCase()).digest('hex')

export const LOGIN_EMAIL_HASH_KEY = 'auditLoginEmailHash'

export const auditLogin: CollectionAfterLoginHook = async ({ user, req }) => {
  await writeAudit(
    req,
    { action: 'auth.login', collection: 'users', entityId: idOf((user as { id?: unknown }).id) },
    { inTransaction: true },
  )
}

/** Wrong password or locked account. (A failed second factor is audited by the MFA gate itself.) */
export const auditLoginFailure: CollectionAfterErrorHook = async ({ error, req }) => {
  if (!(error instanceof AuthenticationError || error instanceof LockedAuth)) return
  const hash = (req.context as Record<string, unknown>)[LOGIN_EMAIL_HASH_KEY]
  await writeAudit(
    req,
    {
      action: error instanceof LockedAuth ? 'auth.login_locked' : 'auth.login_failed',
      collection: 'users',
      actorId: null,
      after: { emailHash: typeof hash === 'string' ? hash : null },
    },
    { inTransaction: false },
  ).catch((e: unknown) => {
    req.payload.logger.error({
      msg: 'audit write failed for login failure',
      err: e instanceof Error ? e.message : 'unknown',
    })
  })
}
