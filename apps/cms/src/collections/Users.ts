import type { Access, CollectionConfig } from 'payload'
import { allow, allowField, canWithMfa } from '../access/payload'
import { ROLE_KEYS } from '../access/permissions'
import { auditLogin, auditLoginFailure } from '../audit/auth-hooks'
import { auditHooks } from '../audit/hooks'
import { closeFirstRegister, enrol, confirm, reset } from '../auth/endpoints'
import { mfaLoginGate } from '../auth/login-gate'
import { LOCK_MILLISECONDS, MAX_LOGIN_ATTEMPTS, SESSION_IDLE_SECONDS } from '../auth/policy'

export { ROLE_KEYS }

const noOne = () => false

/** Administrators see/update all users; everyone else only their own record (profile, password). Roles are admin-only (no self-escalation). */
const selfOrAdmin: Access = ({ req }) => {
  if (canWithMfa(req.user, 'users.manage')) return true
  return req.user ? { id: { equals: req.user.id } } : false
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: { tokenExpiration: SESSION_IDLE_SECONDS, maxLoginAttempts: MAX_LOGIN_ATTEMPTS, lockTime: LOCK_MILLISECONDS },
  admin: { useAsTitle: 'email' },
  access: { create: allow('users.manage'), delete: allow('users.manage'), read: selfOrAdmin, update: selfOrAdmin },
  hooks: {
    beforeOperation: [mfaLoginGate],
    afterChange: auditHooks.afterChange,
    afterDelete: auditHooks.afterDelete,
    afterLogin: [auditLogin],
    afterError: [auditLoginFailure],
  },
  endpoints: [enrol, confirm, reset, closeFirstRegister],
  fields: [
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      options: [...ROLE_KEYS],
      access: { create: allowField('users.manage'), update: allowField('users.manage') },
    },
    // MFA state is written only by the server-side endpoints/gate (Local API, overrideAccess). No REST caller may set it, administrators included.
    { name: 'mfaEnrolled', type: 'checkbox', defaultValue: false, access: { create: noOne, update: noOne } },
    ...(['mfaSecret', 'mfaPendingSecret'] as const).map((name) => ({
      name,
      type: 'text' as const,
      hidden: true,
      access: { read: noOne, create: noOne, update: noOne },
    })),
    ...(['mfaLastCounter', 'mfaFailedAttempts'] as const).map((name) => ({
      name,
      type: 'number' as const,
      hidden: true,
      access: { read: noOne, create: noOne, update: noOne },
    })),
    { name: 'mfaLockUntil', type: 'date', hidden: true, access: { read: noOne, create: noOne, update: noOne } },
  ],
}
