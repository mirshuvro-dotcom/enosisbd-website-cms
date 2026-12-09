import type { Field } from 'payload'
import { isValidCanonicalOverride } from '@enosis/content-rules'
import { allowField } from '../access/payload'

const SCHEMA_TYPES = [
  'WebPage',
  'Service',
  'Article',
  'BlogPosting',
  'AboutPage',
  'ContactPage',
  'CollectionPage',
] as const
/** PROPOSED vocabulary (no source document lists one): the directives an SEO reviewer may need. Extending it is an "ask first" change. */
const ROBOTS_DIRECTIVES = ['nofollow', 'noarchive', 'nosnippet', 'noimageindex'] as const

const seoOnly = { create: allowField('seo.canonical.edit'), update: allowField('seo.canonical.edit') }

/**
 * `cms.seo_record` as a shared field group (docs/phase-0/04 §6). One definition for every page-like collection.
 * Length limits are warnings in the publish validator (PUB-META-001), so only generous sanity bounds here.
 * Not yet included: `ogImage` (needs the media collection, MED-01).
 */
export const seoRecord = (): Field => ({
  name: 'seo',
  type: 'group',
  fields: [
    { name: 'metaTitle', type: 'text', maxLength: 300 },
    { name: 'metaDescription', type: 'textarea', maxLength: 600 },
    // Lifting noindex is the risky direction, so the whole policy sits with the SEO reviewer (proposed default; matrix has no explicit row).
    {
      name: 'indexPolicy',
      type: 'select',
      options: ['index', 'noindex'],
      defaultValue: 'index',
      required: true,
      access: seoOnly,
    },
    { name: 'primaryKeyword', type: 'text', maxLength: 200 },
    { name: 'secondaryKeywords', type: 'text', hasMany: true },
    { name: 'keywordAliases', type: 'text', hasMany: true },
    { name: 'ogTitle', type: 'text', maxLength: 300 },
    { name: 'ogDescription', type: 'textarea', maxLength: 600 },
    {
      name: 'canonicalOverride',
      type: 'text',
      access: seoOnly,
      validate: (value: unknown) =>
        value == null ||
        value === '' ||
        isValidCanonicalOverride(value) ||
        'Must be an absolute https:// URL without credentials or fragment.',
    },
    { name: 'schemaType', type: 'select', options: [...SCHEMA_TYPES] },
    { name: 'robotsDirectives', type: 'select', hasMany: true, options: [...ROBOTS_DIRECTIVES], access: seoOnly },
    { name: 'reviewDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
  ],
})
