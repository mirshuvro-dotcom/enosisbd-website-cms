import type { CollectionConfig } from 'payload'

/** Role keys mirror the cms.role_key enum in the baseline migration; AUTH-01 generates both from one list and tests equality. */
export const ROLE_KEYS = [
  'administrator',
  'editor',
  'subject_reviewer',
  'seo_reviewer',
  'publisher',
  'analyst',
] as const

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'email' },
  fields: [{ name: 'roles', type: 'select', hasMany: true, required: true, options: [...ROLE_KEYS] }],
}
