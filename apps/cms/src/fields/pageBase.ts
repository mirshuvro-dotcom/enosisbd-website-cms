import type { Field } from 'payload'
import { isValidSlug, SLUG_MAX_LENGTH } from '@enosis/content-rules'
import { allowField, allowFieldBy, serverOnly } from '../access/payload'
import { seoRecord } from './seoRecord'

/** Mirrors cms.content_status. Owned by the workflow (WFL-01); never writable through the API. */
export const CONTENT_STATUSES = [
  'draft',
  'in_review',
  'changes_requested',
  'approved',
  'scheduled',
  'published',
  'archived',
] as const
const LIVE: readonly string[] = ['scheduled', 'published']

const editorWrites = { create: allowField('content.edit'), update: allowField('content.edit') }

/**
 * `cms._page_base` (Requirements §5 "Page base") as ONE shared field list. Every page-like collection gets exactly this
 * via definePageCollection(); do not copy it (a unit test fails if a collection re-declares the identity fields).
 * Deferred on purpose: hero media/alt (MED-01), primary CTA (SCT-01), schedule/archive timestamps (PUB-02/WFL-01),
 * optimistic-concurrency version (ADM-02).
 */
export const pageBase = (opts: { templateKeys: readonly [string, ...string[]] }): Field[] => [
  { name: 'internalName', type: 'text', required: true, maxLength: 200, access: editorWrites },
  { name: 'title', type: 'text', required: true, maxLength: 300, access: editorWrites },
  { name: 'h1', type: 'text', maxLength: 300, access: editorWrites },
  { name: 'summary', type: 'textarea', maxLength: 1000, access: editorWrites },
  {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    maxLength: SLUG_MAX_LENGTH,
    // Editors set it while the page has never been live; changing the slug of a live page is an SEO decision (doc 06 matrix).
    access: {
      create: allowField('content.edit'),
      update: allowFieldBy(
        (doc) =>
          LIVE.includes(typeof doc?.['workflowStatus'] === 'string' ? doc['workflowStatus'] : '')
            ? 'seo.canonical.edit'
            : 'content.edit',
        ['content.edit', 'seo.canonical.edit'],
      ),
    },
    validate: (value: unknown) =>
      isValidSlug(value) ||
      `Lowercase letters, digits and single hyphens only, at most ${String(SLUG_MAX_LENGTH)} characters.`,
  },
  { name: 'templateKey', type: 'select', required: true, options: [...opts.templateKeys], access: editorWrites },
  {
    name: 'workflowStatus',
    label: 'Status',
    type: 'select',
    options: [...CONTENT_STATUSES],
    defaultValue: 'draft',
    required: true,
    access: { create: serverOnly, update: serverOnly },
    admin: { readOnly: true },
  },
  {
    name: 'versionNo',
    type: 'number',
    defaultValue: 1,
    required: true,
    access: { create: serverOnly, update: serverOnly },
    admin: { readOnly: true, description: 'Optimistic concurrency token (WFL-03): send it as If-Match when saving.' },
  },
  { name: 'owner', type: 'relationship', relationTo: 'users', access: editorWrites },
  { name: 'reviewer', type: 'relationship', relationTo: 'users', access: editorWrites },
  {
    name: 'sourceId',
    type: 'text',
    index: true,
    access: { create: serverOnly, update: serverOnly },
    admin: { readOnly: true },
  }, // import key (SVC-07, IND-03...)
  {
    name: 'createdBy',
    type: 'relationship',
    relationTo: 'users',
    access: { create: serverOnly, update: serverOnly },
    admin: { readOnly: true },
  },
  {
    name: 'updatedBy',
    type: 'relationship',
    relationTo: 'users',
    access: { create: serverOnly, update: serverOnly },
    admin: { readOnly: true },
  },
  seoRecord(),
]

/** Names of the shared identity fields: the drift test uses this to detect copy-paste. */
export const PAGE_BASE_FIELD_NAMES = pageBase({ templateKeys: ['x'] }).map((f) => ('name' in f ? f.name : ''))
