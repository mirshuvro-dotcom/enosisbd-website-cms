import type { CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'
import {
  FEATURE_FLAGS,
  INTEGRATION_FLAGS,
  NOTICE_MAX,
  NOTICE_SEVERITIES,
  NOTICE_TEXT_MAX,
  SOCIAL_MAX,
  SOCIAL_NETWORKS,
  settingsIssues,
  type MediaRef,
} from '@enosis/content-rules'
import { allow, allowAny, allowField } from '../access/payload'
import { auditHooks } from '../audit/hooks'

/** General settings are drafts like any content (editors); integration-related flags are Administrator-only (doc 06 §1, SET-01). */
const general = { create: allowField('content.edit'), update: allowField('content.edit') }
const system = { create: allowField('settings.system'), update: allowField('settings.system') }

const idOf = (v: unknown): string | null => {
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && v !== null && 'id' in v) return idOf(v.id)
  return null
}
const rec = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {}

/** Server-side: one row only, and the same rules the publisher re-checks (`settingsIssues`). The browser is not trusted with either. */
const validate: CollectionBeforeValidateHook = async ({ data, originalDoc, operation, req }) => {
  const d = rec(data)
  const o = rec(originalDoc)
  if (operation === 'create') {
    const n = await req.payload.count({ collection: 'site_settings', req, overrideAccess: true })
    if (n.totalDocs > 0) throw new Error('Site settings already exist; edit the existing record.')
  }
  const pick = (k: string) => (k in d ? d[k] : o[k])
  const media = async (v: unknown): Promise<MediaRef | null> => {
    const id = idOf(v)
    if (!id) return null
    const m = (await req.payload
      .findByID({ collection: 'media', id, depth: 0, req, overrideAccess: true, disableErrors: true })
      .catch(() => null)) as { kind?: string; width?: number; height?: number } | null
    return m ? { kind: m.kind ?? null, width: m.width ?? null, height: m.height ?? null } : { kind: null }
  }
  const logosRaw = rec(pick('logos'))
  const logos: Record<string, MediaRef | null> = {}
  for (const k of ['light', 'dark', 'mark']) logos[k] = await media(logosRaw[k])
  const issues = settingsIssues({
    contacts: rec(pick('contacts')),
    social: (pick('social') as { network?: string; url?: string }[] | undefined) ?? [],
    notices: ((pick('notices') as Record<string, unknown>[] | undefined) ?? []).filter((n) => n['enabled'] !== false),
    logos,
    defaultOgImage: await media(pick('defaultOgImage')),
  })
  if (issues.length > 0) throw new Error(issues.join(' '))
  return d
}

const media = (name: string, label: string): Field => ({
  name,
  type: 'relationship',
  relationTo: 'media',
  label,
  access: general,
})

/**
 * `cms.site_settings` (SET-01, GLB-01..03): the single site-settings record. A singleton COLLECTION (not a Payload global) so it
 * shares access, audit and test machinery with everything else; a unique index in `set01_constraints` enforces one row. It holds
 * the DRAFT; publishing (`publish/settings.ts`, `publish.global`) snapshots it. Integration flags: Administrator only.
 */
export const SiteSettings: CollectionConfig = {
  slug: 'site_settings',
  labels: { singular: 'Site settings', plural: 'Site settings' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'updatedAt'] },
  access: {
    read: allow('read.content'),
    create: allowAny('content.edit', 'settings.system'),
    update: allowAny('content.edit', 'settings.system'),
    delete: allow('delete.referenced'),
  },
  hooks: { ...auditHooks, beforeValidate: [validate] },
  fields: [
    { name: 'name', type: 'text', defaultValue: 'Site settings', access: general, admin: { readOnly: true } },
    {
      name: 'organization',
      type: 'group',
      fields: [
        { name: 'displayName', type: 'text', maxLength: 120, access: general },
        { name: 'legalName', type: 'text', maxLength: 200, access: general },
      ],
    },
    {
      name: 'logos',
      type: 'group',
      fields: [
        media('light', 'Logo (light background)'),
        media('dark', 'Logo (dark background)'),
        media('mark', 'Logo mark'),
      ],
    },
    {
      name: 'contacts',
      type: 'group',
      fields: [
        { name: 'email', type: 'text', maxLength: 200, access: general },
        { name: 'phone', type: 'text', maxLength: 40, access: general },
        { name: 'address', type: 'textarea', maxLength: 500, access: general },
      ],
    },
    {
      name: 'social',
      type: 'array',
      maxRows: SOCIAL_MAX,
      access: general,
      fields: [
        { name: 'network', type: 'select', required: true, options: [...SOCIAL_NETWORKS], access: general },
        { name: 'url', type: 'text', required: true, maxLength: 300, access: general },
      ],
    },
    media('defaultOgImage', 'Default social image'),
    {
      name: 'notices',
      type: 'array',
      maxRows: NOTICE_MAX,
      access: general,
      fields: [
        { name: 'message', type: 'text', required: true, maxLength: NOTICE_TEXT_MAX, access: general },
        {
          name: 'severity',
          type: 'select',
          required: true,
          defaultValue: 'info',
          options: [...NOTICE_SEVERITIES],
          access: general,
        },
        { name: 'startsAt', type: 'date', access: general },
        { name: 'endsAt', type: 'date', access: general },
        { name: 'enabled', type: 'checkbox', defaultValue: true, access: general },
      ],
    },
    {
      name: 'features',
      type: 'group',
      fields: FEATURE_FLAGS.map((f): Field => ({
        name: f,
        type: 'checkbox',
        defaultValue: false,
        access: (INTEGRATION_FLAGS as readonly string[]).includes(f) ? system : general,
        admin: {
          description: (INTEGRATION_FLAGS as readonly string[]).includes(f)
            ? 'Integration flag: Administrator only.'
            : undefined,
        },
      })),
    },
  ],
}
