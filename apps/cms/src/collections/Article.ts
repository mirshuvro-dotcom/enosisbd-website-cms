import { definePageCollection } from './definePageCollection'
import { editorWrites } from '../fields/editorWrites'
import { relationLinks } from '../fields/relationLinks'
import { serverOnly } from '../access/payload'

const isHttps = (v: unknown) =>
  (typeof v === 'string' && /^https:\/\/[^\s/]+/.test(v) && !v.includes('@')) ||
  'Must be an https URL without credentials.'

/**
 * `cms.article` (MOD-04, AIO-01). Author and reviewer give the E-E-A-T byline; `publishedAt` is set by publishing
 * (server-only), `contentUpdatedAt` is the editor's "meaningful update" date and drives sitemap lastmod.
 * External references are https links only. Cover image arrives with MED-01.
 */
export const Article = definePageCollection({
  slug: 'article',
  templateKeys: ['article-detail'],
  labels: { singular: 'Article', plural: 'Articles' },
  fields: [
    { name: 'author', type: 'relationship', relationTo: 'author', access: editorWrites },
    { name: 'reviewerAuthor', type: 'relationship', relationTo: 'author', access: editorWrites },
    { name: 'category', type: 'text', maxLength: 100, access: editorWrites },
    {
      name: 'tags',
      type: 'array',
      maxRows: 20,
      access: editorWrites,
      fields: [{ name: 'tag', type: 'text', required: true, maxLength: 60, access: editorWrites }],
    },
    {
      name: 'publishedAt',
      type: 'date',
      access: { create: serverOnly, update: serverOnly },
      admin: { readOnly: true },
    },
    { name: 'contentUpdatedAt', type: 'date', access: editorWrites },
    relationLinks({ name: 'serviceLinks', target: 'service', as: 'service' }),
    relationLinks({ name: 'industryLinks', target: 'industry', as: 'industry' }),
    relationLinks({ name: 'caseLinks', target: 'case_study', as: 'caseStudy' }),
    {
      name: 'references',
      type: 'array',
      maxRows: 30,
      access: editorWrites,
      fields: [
        { name: 'label', type: 'text', required: true, maxLength: 300, access: editorWrites },
        { name: 'url', type: 'text', required: true, validate: isHttps, access: editorWrites },
      ],
    },
  ],
})
