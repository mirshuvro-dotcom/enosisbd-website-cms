import type { CollectionBeforeValidateHook } from 'payload'
import { SERVICE_VARIANTS, isServiceVariant, serviceTemplateKey } from '@enosis/content-rules'
import { definePageCollection } from './definePageCollection'
import { editorWrites } from '../fields/editorWrites'
import { pinned, relationLinks } from '../fields/relationLinks'

/** templateKey is derived from the variant on every write (doc 05 §4); whatever the client sent is overwritten. */
const deriveTemplateKey: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const d: Record<string, unknown> = { ...(data ?? {}) }
  const variant = d['variant'] ?? (originalDoc as { variant?: unknown } | undefined)?.variant ?? 'technical'
  if (isServiceVariant(variant)) d['templateKey'] = serviceTemplateKey(variant)
  return d
}

/**
 * `cms.service` (MOD-02). Identity only; narrative content lives in sections (invariant 4).
 * Proposed default (needs owner sign-off): doc 05 says the variant is "editable by Publisher/SEO reviewer", but the
 * matrix has no capability for that, so editors set it (`content.edit`). Changing the variant of a live service must go
 * through re-approval (CMP-04) once the workflow exists (WFL-01).
 */
export const Service = definePageCollection({
  slug: 'service',
  templateKeys: SERVICE_VARIANTS.map(serviceTemplateKey) as [string, ...string[]],
  labels: { singular: 'Service', plural: 'Services' },
  beforeValidate: [deriveTemplateKey],
  fields: [
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'service_category',
      required: true,
      access: editorWrites,
    },
    {
      name: 'variant',
      type: 'select',
      required: true,
      defaultValue: 'technical',
      options: [...SERVICE_VARIANTS],
      access: editorWrites,
    },
    { name: 'displayOrder', type: 'number', required: true, defaultValue: 0, access: editorWrites },
    { name: 'primaryKeyword', type: 'text', maxLength: 200, access: editorWrites },
    {
      name: 'usMonthlySv',
      type: 'number',
      validate: (v: unknown) => v == null || (typeof v === 'number' && v >= 0) || 'Must be zero or more.',
      admin: { description: 'Reference only. Never rendered.' },
      access: editorWrites,
    },
    { name: 'launchTier', type: 'select', options: ['p0', 'p1', 'p2'], access: editorWrites },
    relationLinks({
      name: 'industryLinks',
      target: 'industry',
      as: 'industry',
      extra: [
        { name: 'contextNote', type: 'text', maxLength: 500, access: editorWrites },
        { name: 'editorialPriority', type: 'number', required: true, defaultValue: 0, access: editorWrites },
        pinned,
      ],
    }),
    relationLinks({ name: 'technologyLinks', target: 'technology', as: 'technology' }),
    {
      name: 'proofRequired',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Blocks publish without approved proof (CMP-03).' },
      access: editorWrites,
    },
  ],
})
