import { EVIDENCE_STATES, PERMISSION_STATES } from '@enosis/content-rules'
import { allowField, allowFieldAny } from '../access/payload'
import { editorWrites } from '../fields/editorWrites'
import { pinned, relationLinks } from '../fields/relationLinks'
import { definePageCollection } from './definePageCollection'

const reviewerOnly = { create: allowField('review.content'), update: allowField('review.content') }
const positive = (v: unknown) =>
  v == null || (typeof v === 'number' && Number.isInteger(v) && v > 0) || 'Must be a whole number above zero.'

/**
 * `cms.case_study` (MOD-04). Results are an array on the case (`cms.case_result` in the reference schema): each needs a
 * source, and only `approvalState = approved` results render (`visibleCaseResults()`). Approval and the case's
 * permission are subject-reviewer-only (proposed default, needs owner sign-off). The client's name shows only per
 * `caseClientDisplay()`; `isAnonymized` always wins.
 */
export const CaseStudy = definePageCollection({
  slug: 'case_study',
  templateKeys: ['case-study-detail'],
  labels: { singular: 'Case study', plural: 'Case studies' },
  alsoUpdatableBy: ['review.content'],
  fields: [
    { name: 'client', type: 'relationship', relationTo: 'client', access: editorWrites },
    { name: 'isAnonymized', type: 'checkbox', defaultValue: false, access: editorWrites },
    {
      name: 'permissionState',
      type: 'select',
      required: true,
      defaultValue: 'not_requested',
      options: [...PERMISSION_STATES],
      access: reviewerOnly,
    },
    { name: 'durationMonths', type: 'number', validate: positive, access: editorWrites },
    { name: 'teamSize', type: 'number', validate: positive, access: editorWrites },
    {
      name: 'sourceUrl',
      type: 'text',
      maxLength: 2000,
      validate: (v: unknown) =>
        v == null || v === '' || (typeof v === 'string' && /^https:\/\/[^\s/]+/.test(v)) || 'Must be an https URL.',
      access: editorWrites,
    },
    relationLinks({ name: 'serviceLinks', target: 'service', as: 'service', extra: [pinned] }),
    relationLinks({ name: 'industryLinks', target: 'industry', as: 'industry', extra: [pinned] }),
    relationLinks({ name: 'technologyLinks', target: 'technology', as: 'technology' }),
    {
      name: 'results',
      type: 'array',
      maxRows: 12,
      access: { create: allowFieldAny('content.edit'), update: allowFieldAny('content.edit', 'review.content') },
      fields: [
        { name: 'statement', type: 'text', required: true, maxLength: 500, access: editorWrites },
        { name: 'metricValue', type: 'text', maxLength: 60, access: editorWrites },
        { name: 'metricUnit', type: 'text', maxLength: 60, access: editorWrites },
        { name: 'metricPeriod', type: 'text', maxLength: 60, access: editorWrites },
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
    },
  ],
})
