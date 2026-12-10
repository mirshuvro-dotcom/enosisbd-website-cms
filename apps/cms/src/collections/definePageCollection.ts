import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'
import { allow, allowAny, forbidDirectPublish } from '../access/payload'
import type { Capability } from '../access/permissions'
import { auditHooks } from '../audit/hooks'
import { pageBase } from '../fields/pageBase'
import { keepProtectedOnRestore, trackVersionAndStatus } from '../workflow/edit-hooks'
import { sectionsField } from '../fields/sectionBlocks'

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
export function definePageCollection(opts: PageCollectionOptions): CollectionConfig {
  const update: CollectionConfig['access'] = {
    update: allowAny('content.edit', 'seo.canonical.edit', ...(opts.alsoUpdatableBy ?? [])),
  }
  return {
    slug: opts.slug,
    ...(opts.labels ? { labels: opts.labels } : {}),
    custom: { pageLike: true },
    // Bulk edit would bypass the base-version check and the workflow; nobody may delete (archive instead). Bulk submit is /admin/drafts.
    disableBulkEdit: true,
    disableBulkDelete: true,
    admin: {
      useAsTitle: 'internalName',
      components: {
        edit: {
          // Direct publishing is forbidden (publish happens on /admin/publish): the editor submits for review instead. The slot also carries Preview (Payload's own Preview slot needs a `preview` URL).
          PublishButton: '/admin/WorkflowControls#SubmitForReviewButton',
        },
      },
    },
    // validate: drafts still enforce slug/canonical rules and identity fields (the SQL contract has them NOT NULL/CHECKed); only publish-readiness is relaxed.
    versions: { drafts: { validate: true, autosave: { interval: 2000 } }, maxPerDoc: 50 },
    access: {
      read: allow('read.content'),
      create: allow('content.edit'),
      ...update,
      delete: allow('delete.referenced'), // nobody: archive instead (ADM-04)
    },
    hooks: {
      beforeValidate: [keepProtectedOnRestore, ...(opts.beforeValidate ?? [])],
      beforeChange: [forbidDirectPublish, stampActors, trackVersionAndStatus],
      afterChange: auditHooks.afterChange,
      afterDelete: auditHooks.afterDelete,
    },
    fields: [...pageBase({ templateKeys: opts.templateKeys }), ...(opts.fields ?? []), sectionsField()],
  }
}
