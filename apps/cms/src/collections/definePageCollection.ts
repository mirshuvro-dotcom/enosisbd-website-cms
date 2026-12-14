import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'
import { PRESETS } from '@enosis/sections'
import { allow, allowAny, forbidDirectPublish } from '../access/payload'
import type { Capability } from '../access/permissions'
import { auditHooks } from '../audit/hooks'
import { pageBase } from '../fields/pageBase'
import { keepProtectedOnRestore, trackVersionAndStatus } from '../workflow/edit-hooks'
import { addMissingTemplateSections, sectionsField } from '../fields/sectionBlocks'

const addNewPageOutline: CollectionBeforeValidateHook = ({ data, operation, req }) => {
  if (operation !== 'create' || req.method?.toUpperCase() !== 'POST' || !data) return data
  const values: Record<string, unknown> = data
  if (Array.isArray(values['sections']) && values['sections'].length > 0) return data
  const preset = PRESETS.find((entry) => entry.key === values['templateKey'])
  return preset ? { ...data, sections: addMissingTemplateSections(preset, []) } : data
}

/** createdBy on create; updatedBy on every change. Written with the server's authority, never taken from the request body. */
const stampActors: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  const id = (req.user as { id?: unknown } | null)?.id
  if (id === undefined) return data
  const d = data as Record<string, unknown>
  d['updatedBy'] = id
  if (operation === 'create') d['createdBy'] = id
  return d
}

interface PageCollectionOptions {
  slug: string
  templateKeys: readonly [string, ...string[]]
  /** Collection-specific identity fields only (e.g. a service's category and variant). Narrative content belongs in sections (invariant 4). */
  fields?: Field[]
  labels?: CollectionConfig['labels']
  /** Server-side derivations that must run before validation (e.g. a service's templateKey from its variant). */
  beforeValidate?: CollectionBeforeValidateHook[]
  /** Extra capabilities that may update (their field-level rules still narrow what they can change), e.g. `review.content` for evidence fields. */
  alsoUpdatableBy?: Capability[]
}

/**
 * THE way to declare a page-like collection (service_category, service, industry, case_study, article, page):
 * shared base + SEO fields, drafts, RBAC from the permission matrix, audit hooks, native-publish block, no API delete.
 */
/** Fields an editor reads and writes every day vs. record keeping that only matters when something is wrong. */
const RECORD_FIELDS = [
  'internalName',
  'workflowStatus',
  'versionNo',
  'owner',
  'reviewer',
  'sourceId',
  'createdBy',
  'updatedBy',
]

/**
 * One document screen for every page-like collection: Content (what the page says), Page sections (what it is made of),
 * Search & sharing (SEO), Record (workflow and bookkeeping). Unnamed tabs only group fields in the UI: data paths, API,
 * access rules and the section composer are unchanged.
 */
function documentTabs(base: Field[], own: Field[], sections: Field): Field {
  const named = (f: Field) => ('name' in f ? f.name : '')
  const record = base.filter((f) => RECORD_FIELDS.includes(named(f)))
  const seo = base.filter((f) => named(f) === 'seo')
  const content = base.filter((f) => !RECORD_FIELDS.includes(named(f)) && named(f) !== 'seo')
  const statusColumn = record.map((f) =>
    named(f) === 'workflowStatus'
      ? ({ ...f, admin: { ...f.admin, components: { Cell: '/admin/StatusCell#StatusCell' } } } as Field)
      : f,
  )
  return {
    type: 'tabs',
    tabs: [
      {
        label: 'Content',
        fields: [
          {
            name: 'visibilitySummary',
            type: 'ui',
            admin: { components: { Field: '/admin/VisibilitySummary#VisibilitySummary' } },
          },
          ...content,
          ...own,
        ],
      },
      { label: 'Page sections', fields: [sections] },
      { label: 'Search and sharing', fields: seo },
      {
        label: 'Record',
        fields: statusColumn,
      },
    ],
  }
}

export function definePageCollection(opts: PageCollectionOptions): CollectionConfig {
  const update: CollectionConfig['access'] = {
    update: allowAny('content.edit', 'seo.canonical.edit', ...(opts.alsoUpdatableBy ?? [])),
  }
  const base = pageBase({ templateKeys: opts.templateKeys })
  const own = opts.fields ?? []
  const sections = sectionsField()
  return {
    slug: opts.slug,
    ...(opts.labels ? { labels: opts.labels } : {}),
    // Bulk edit would bypass the base-version check and the workflow; nobody may delete (archive instead). Bulk submit is /admin/drafts.
    disableBulkEdit: true,
    disableBulkDelete: true,
    admin: {
      useAsTitle: 'internalName',
      defaultColumns: ['internalName', 'title', 'workflowStatus', 'updatedAt'],
      components: {
        edit: {
          // Direct publishing is forbidden (publish happens on /admin/publish): the editor submits for review instead. The slot also carries Preview (Payload's own Preview slot needs a `preview` URL).
          PublishButton: '/admin/WorkflowControls#SubmitForReviewButton',
        },
      },
    },
    // validate: drafts still enforce slug/canonical rules and identity fields (the SQL contract has them NOT NULL/CHECKed); only publish-readiness is relaxed.
    versions: { drafts: { validate: true, autosave: { interval: 2000, showSaveDraftButton: true } }, maxPerDoc: 50 },
    access: {
      read: allow('read.content'),
      create: allow('content.edit'),
      ...update,
      delete: allow('delete.referenced'), // nobody: archive instead (ADM-04)
    },
    hooks: {
      beforeValidate: [keepProtectedOnRestore, ...(opts.beforeValidate ?? []), addNewPageOutline],
      beforeChange: [forbidDirectPublish, stampActors, trackVersionAndStatus],
      afterChange: auditHooks.afterChange,
      afterDelete: auditHooks.afterDelete,
    },
    // `declaredFields` keeps the flat, ordered definition (the schema contract that tests and docs read); `fields` is the same set laid out in tabs.
    custom: { pageLike: true, declaredFields: [...base, ...own, sections] },
    fields: [
      {
        type: 'ui',
        name: 'guidedPublish',
        admin: { components: { Field: '/admin/WorkflowControls#GuidedPublishSlot' } },
      },
      documentTabs(base, own, sections),
    ],
  }
}

/** The flat, declared field list of a page-like collection (what the schema contract and tests describe), whatever its tab layout. */
export const declaredFields = (c: CollectionConfig): Field[] =>
  (c.custom as { declaredFields?: Field[] } | undefined)?.declaredFields ?? c.fields
