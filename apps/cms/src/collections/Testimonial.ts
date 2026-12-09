import type { CollectionConfig } from 'payload'
import { EVIDENCE_STATES } from '@enosis/content-rules'
import { allow, allowAny, allowField } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'

const reviewerOnly = { create: allowField('review.content'), update: allowField('review.content') }

/**
 * `cms.testimonial` (MOD-04). Never a page. Must tie to a case study or a client (app validation here, CHECK in the DB);
 * shown only when approved with a source (`testimonialShowable()`). Approval is subject-reviewer-only (proposed default).
 */
export const Testimonial: CollectionConfig = {
  slug: 'testimonial',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  admin: { useAsTitle: 'attribution' },
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allowAny('content.edit', 'review.content'),
    delete: allow('delete.referenced'),
  },
  hooks: {
    ...auditHooks,
    beforeValidate: [
      ({ data, originalDoc }) => {
        const d: Record<string, unknown> = { ...(data ?? {}) }
        const o = (originalDoc ?? {}) as Record<string, unknown>
        const has = (k: string) => (k in d ? d[k] : o[k]) != null && (k in d ? d[k] : o[k]) !== ''
        if (!has('caseStudy') && !has('client'))
          throw new Error('A testimonial must belong to a case study or a client.')
        return d
      },
    ],
  },
  fields: [
    { name: 'quote', type: 'textarea', required: true, maxLength: 1500, access: editorWrites },
    { name: 'attribution', type: 'text', required: true, maxLength: 300, access: editorWrites },
    { name: 'caseStudy', type: 'relationship', relationTo: 'case_study', access: editorWrites },
    { name: 'client', type: 'relationship', relationTo: 'client', access: editorWrites },
    { name: 'source', type: 'text', required: true, maxLength: 1000, access: editorWrites },
    {
      name: 'approvalState',
      type: 'select',
      required: true,
      defaultValue: 'unverified',
      options: [...EVIDENCE_STATES],
      access: reviewerOnly,
    },
    { name: 'expiresAt', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } }, access: editorWrites },
  ],
}
