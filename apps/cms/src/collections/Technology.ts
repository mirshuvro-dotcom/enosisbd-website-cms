import type { CollectionConfig } from 'payload'
import { isValidSlug, SLUG_MAX_LENGTH } from '@enosis/content-rules'
import { allow, serverOnly } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'

/**
 * `cms.technology` (MOD-03): a tag shown as a chip on services and cases. It never has a page (Requirements §10):
 * not page-like, no route, and `has_page` is pinned false by a database CHECK. Icon arrives with MED-01.
 */
export const Technology: CollectionConfig = {
  slug: 'technology',
  labels: { singular: 'Technology', plural: 'Technologies' },
  admin: { useAsTitle: 'name' },
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allow('content.edit'),
    delete: allow('delete.referenced'),
  },
  hooks: { ...auditHooks },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, maxLength: 120, access: editorWrites },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      maxLength: SLUG_MAX_LENGTH,
      access: editorWrites,
      validate: (v: unknown) => isValidSlug(v) || 'Lowercase letters, digits and single hyphens only.',
    },
    {
      name: 'hasPage',
      type: 'checkbox',
      defaultValue: false,
      access: { create: serverOnly, update: serverOnly },
      admin: { readOnly: true, description: 'Always false: technologies have no standalone pages.' },
    },
  ],
}
