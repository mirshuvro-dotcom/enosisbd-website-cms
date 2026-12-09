import type { CollectionBeforeValidateHook } from 'payload'
import { PAGE_KINDS, isPageKind, pageTemplateKey } from '@enosis/content-rules'
import { serverOnly } from '../access/payload'
import { editorWrites } from '../fields/editorWrites'
import { definePageCollection } from './definePageCollection'

/** templateKey is derived from the page kind on every write; whatever the client sent is overwritten. */
const deriveTemplateKey: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const d: Record<string, unknown> = { ...(data ?? {}) }
  const kind = d['pageKind'] ?? (originalDoc as { pageKind?: unknown } | undefined)?.pageKind
  if (isPageKind(kind)) d['templateKey'] = pageTemplateKey(kind)
  return d
}

/**
 * `cms.page` (MOD-04): home, hubs, company, contact, legal, campaign, system. Template key naming `page-<kind>` is a
 * proposed default (no source defines it). Singleton kinds (e.g. home) are flagged by the server only, and the DB allows
 * one singleton per kind.
 */
export const Page = definePageCollection({
  slug: 'page',
  templateKeys: PAGE_KINDS.map(pageTemplateKey) as [string, ...string[]],
  labels: { singular: 'Page', plural: 'Pages' },
  beforeValidate: [deriveTemplateKey],
  fields: [
    { name: 'pageKind', type: 'select', required: true, options: [...PAGE_KINDS], access: editorWrites },
    { name: 'isSingleton', type: 'checkbox', defaultValue: false, access: { create: serverOnly, update: serverOnly } },
  ],
})
