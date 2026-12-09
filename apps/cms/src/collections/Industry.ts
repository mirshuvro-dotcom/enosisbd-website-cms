import { EVIDENCE_STATES, INDUSTRY_TIERS } from '@enosis/content-rules'
import { allowField } from '../access/payload'
import { editorWrites } from '../fields/editorWrites'
import { definePageCollection } from './definePageCollection'

/**
 * `cms.industry` (MOD-03). Tier and evidence gate publication: conditional/validate tiers need `evidenceState = approved`
 * (rule in `packages/content-rules`, last line of defence is a CHECK in the database).
 * Proposed default (needs owner sign-off): editors set the tier on create only; changing it later and recording evidence
 * need `review.content` (subject reviewer), so editors cannot approve their own proof (invariant 7).
 */
export const Industry = definePageCollection({
  slug: 'industry',
  templateKeys: ['industry-detail'],
  labels: { singular: 'Industry', plural: 'Industries' },
  alsoUpdatableBy: ['review.content'],
  fields: [
    {
      name: 'tier',
      type: 'select',
      required: true,
      options: [...INDUSTRY_TIERS],
      access: { create: allowField('content.edit'), update: allowField('review.content') },
    },
    { name: 'targetBuyer', type: 'text', maxLength: 500, access: editorWrites },
    {
      name: 'evidenceState',
      type: 'select',
      required: true,
      defaultValue: 'unverified',
      options: [...EVIDENCE_STATES],
      access: { create: allowField('review.content'), update: allowField('review.content') },
    },
    {
      name: 'claimGuardrails',
      type: 'textarea',
      maxLength: 2000,
      admin: { description: 'Shown to editors and reviewers. Never public.' },
      access: editorWrites,
    },
    { name: 'primaryKeyword', type: 'text', maxLength: 200, access: editorWrites },
    { name: 'displayOrder', type: 'number', required: true, defaultValue: 0, access: editorWrites },
  ],
})
