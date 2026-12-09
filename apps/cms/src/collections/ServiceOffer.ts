import type { CollectionConfig } from 'payload'
import { allow, serverOnly } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'

/**
 * `cms.service_offer` (MOD-02): a bundled offer, commercially available on its parent service page only.
 * Deliberately NOT page-like: no slug, no template, no SEO record, no route, no sitemap entry (a test pins this).
 * `engagementNote` must not carry unapproved prices or durations (publish validator VAL-01 enforces; editor guidance here).
 */
export const ServiceOffer: CollectionConfig = {
  slug: 'service_offer',
  labels: { singular: 'Service offer', plural: 'Service offers' },
  admin: { useAsTitle: 'name' },
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allow('content.edit'),
    delete: allow('delete.referenced'), // nobody: disable instead
  },
  hooks: { ...auditHooks },
  fields: [
    {
      name: 'parentService',
      type: 'relationship',
      relationTo: 'service',
      required: true,
      index: true,
      access: editorWrites,
    },
    { name: 'name', type: 'text', required: true, maxLength: 200, access: editorWrites },
    { name: 'summary', type: 'textarea', maxLength: 1000, access: editorWrites },
    {
      name: 'engagementNote',
      type: 'text',
      maxLength: 300,
      admin: { description: 'e.g. fixed-scope or time-boxed. No prices or durations unless approved.' },
      access: editorWrites,
    },
    { name: 'displayOrder', type: 'number', required: true, defaultValue: 0, access: editorWrites },
    { name: 'enabled', type: 'checkbox', required: true, defaultValue: true, access: editorWrites },
    { name: 'sourceId', type: 'text', access: { create: serverOnly, update: serverOnly }, admin: { readOnly: true } },
  ],
}
