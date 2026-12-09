import type { Access, CollectionConfig } from 'payload'
import { allow, allowField } from '../access/payload'
import { can, ROLE_KEYS } from '../access/permissions'

export { ROLE_KEYS }

/** Administrators see/update all users; everyone else only their own record (profile, password). Roles are admin-only (no self-escalation). */
const selfOrAdmin: Access = ({ req }) => {
  if (can(req.user, 'users.manage')) return true
  return req.user ? { id: { equals: req.user.id } } : false
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'email' },
  access: { create: allow('users.manage'), delete: allow('users.manage'), read: selfOrAdmin, update: selfOrAdmin },
  fields: [
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      options: [...ROLE_KEYS],
      access: { create: allowField('users.manage'), update: allowField('users.manage') },
    },
  ],
}
