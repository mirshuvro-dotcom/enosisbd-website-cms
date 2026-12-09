import type { CollectionConfig } from 'payload'
import { isValidSlug, SLUG_MAX_LENGTH } from '@enosis/content-rules'
import { allow, allowAny, allowField, allowFieldAny, serverOnly } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'
import { CONTENT_STATUSES } from '../fields/pageBase'

const isHttps = (v: unknown) =>
  (typeof v === 'string' && /^https:\/\/[^\s/]+/.test(v) && !v.includes('@')) ||
  'Must be an https URL without credentials.'

/**
 * `cms.author` (MOD-03). Credentials are shown only when verified: `verifiedBy`/`verifiedAt` are subject-reviewer-only
 * (proposed default) and `renderableCredentials()` drops everything else. Bio is plain text until rich-text sanitising
 * lands (invariant: sanitise on write); photo arrives with MED-01.
 */
export const Author: CollectionConfig = {
  slug: 'author',
  labels: { singular: 'Author', plural: 'Authors' },
  admin: { useAsTitle: 'name' },
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allowAny('content.edit', 'review.content'),
    delete: allow('delete.referenced'),
  },
  hooks: { ...auditHooks },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 200, access: editorWrites },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      maxLength: SLUG_MAX_LENGTH,
      access: editorWrites,
      validate: (v: unknown) => isValidSlug(v) || 'Lowercase letters, digits and single hyphens only.',
    },
    { name: 'roleTitle', type: 'text', maxLength: 200, access: editorWrites },
    { name: 'bio', type: 'textarea', maxLength: 3000, access: editorWrites },
    {
      name: 'credentials',
      type: 'array',
      // Both roles reach the array; sub-field rules decide who changes what (editors: title/issuer, reviewer: verification).
      access: { create: allowFieldAny('content.edit'), update: allowFieldAny('content.edit', 'review.content') },
      fields: [
        { name: 'title', type: 'text', required: true, maxLength: 200, access: editorWrites },
        { name: 'issuer', type: 'text', maxLength: 200, access: editorWrites },
        {
          name: 'verifiedBy',
          type: 'relationship',
          relationTo: 'users',
          access: { create: allowField('review.content'), update: allowField('review.content') },
        },
        {
          name: 'verifiedAt',
          type: 'date',
          access: { create: allowField('review.content'), update: allowField('review.content') },
        },
      ],
    },
    {
      name: 'profileLinks',
      type: 'array',
      access: editorWrites,
      fields: [
        { name: 'label', type: 'text', required: true, maxLength: 100 },
        { name: 'url', type: 'text', required: true, maxLength: 500, validate: isHttps },
      ],
    },
    { name: 'expertiseTopics', type: 'text', hasMany: true, access: editorWrites },
    {
      name: 'workflowStatus',
      type: 'select',
      options: [...CONTENT_STATUSES],
      defaultValue: 'draft',
      required: true,
      access: { create: serverOnly, update: serverOnly },
      admin: { readOnly: true },
    },
  ],
}
