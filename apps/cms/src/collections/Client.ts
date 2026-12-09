import type { CollectionConfig } from 'payload'
import { PERMISSION_STATES } from '@enosis/content-rules'
import { allow, allowAny, allowField } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'

/**
 * `cms.client` (MOD-03). A client may be named publicly only when `permissionState = named_approved` (and not expired);
 * `clientVisibility()` in `packages/content-rules` is the single rule. Permission fields are subject-reviewer-only
 * (proposed default, needs owner sign-off) so editors cannot grant themselves permission. Logo arrives with MED-01.
 */
export const Client: CollectionConfig = {
  slug: 'client',
  labels: { singular: 'Client', plural: 'Clients' },
  admin: { useAsTitle: 'displayName' },
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allowAny('content.edit', 'review.content'),
    delete: allow('delete.referenced'),
  },
  hooks: { ...auditHooks },
  fields: [
    { name: 'displayName', type: 'text', required: true, maxLength: 200, access: editorWrites },
    { name: 'legalName', type: 'text', maxLength: 300, access: editorWrites },
    {
      name: 'permissionState',
      type: 'select',
      required: true,
      defaultValue: 'not_requested',
      options: [...PERMISSION_STATES],
      access: { create: allowField('review.content'), update: allowField('review.content') },
    },
    {
      name: 'permissionEvidence',
      type: 'textarea',
      maxLength: 1000,
      admin: { description: 'Where and when permission is recorded.' },
      access: { create: allowField('review.content'), update: allowField('review.content') },
    },
    {
      name: 'permissionExpiresAt',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayOnly' } },
      access: { create: allowField('review.content'), update: allowField('review.content') },
    },
  ],
}
