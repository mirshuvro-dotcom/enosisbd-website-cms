import type {
  CollectionBeforeChangeHook,
  CollectionBeforeValidateHook,
  CollectionConfig,
  SelectFieldSingleValidation,
} from 'payload'
import { SECTIONS } from '@enosis/sections'
import { allow, serverOnly } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'
import { CONTENT_STATUSES } from '../fields/pageBase'

const TYPES = SECTIONS.types as [string, ...string[]]
const VARIANTS = [...new Set(TYPES.flatMap((t) => [...(SECTIONS.get(t)?.variants ?? [])]))] as [string, ...string[]]

/** The schema version always comes from the registry on write: an editor cannot pin a stale one. */
const stampVersion: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const d: Record<string, unknown> = { ...(data ?? {}) }
  const type = d['type'] ?? (originalDoc as { type?: unknown } | undefined)?.type
  const def = typeof type === 'string' ? SECTIONS.get(type) : undefined
  if (def) d['schemaVersion'] = def.schemaVersion
  return d
}
/** versionNo counts saves of the shared content, so "which version does this page show" is answerable (reference `shared_block.version_no`). */
const bumpVersion: CollectionBeforeChangeHook = ({ data, operation, originalDoc }) => {
  const d = data as Record<string, unknown>
  const prev = Number((originalDoc as { versionNo?: unknown } | undefined)?.versionNo ?? 0)
  d['versionNo'] = operation === 'create' ? 1 : prev + 1
  return d
}

/**
 * `cms.shared_block` (SCT-04, CMP-05): one section's content reused by many pages (e.g. a standard CTA). Pages link it
 * from a section instance and may override ONLY the fields the section type declares `overridable`. Editing it changes
 * every page that uses it, so the impact report lists them (MOD-05 derived map). Not deletable while referenced
 * (RESTRICT in the database; API delete is denied to everyone anyway). Publishing shared blocks is `publish.global` (PUB-02).
 */
export const SharedBlock: CollectionConfig = {
  slug: 'shared_block',
  labels: { singular: 'Shared block', plural: 'Shared blocks' },
  admin: { useAsTitle: 'name' },
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allow('content.edit'),
    delete: allow('delete.referenced'),
  },
  hooks: { ...auditHooks, beforeValidate: [stampVersion], beforeChange: [bumpVersion] },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, maxLength: 200, access: editorWrites },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: TYPES,
      access: { create: editorWrites.create, update: serverOnly },
    },
    {
      name: 'variant',
      type: 'select',
      options: VARIANTS,
      access: editorWrites,
      validate: ((v, { siblingData }) => {
        const def = SECTIONS.get(String((siblingData as { type?: unknown }).type))
        return v == null || v === '' || !def || def.variants.includes(v) || `Not a variant of ${def.type}.`
      }) satisfies SelectFieldSingleValidation,
    },
    {
      name: 'schemaVersion',
      type: 'number',
      required: true,
      access: { create: serverOnly, update: serverOnly },
      admin: { readOnly: true },
    },
    {
      name: 'payload',
      type: 'json',
      required: true,
      access: editorWrites,
      validate: (value: unknown, { siblingData }) => {
        const s = siblingData as { type?: unknown; variant?: unknown }
        const type = typeof s.type === 'string' ? s.type : ''
        const def = SECTIONS.get(type)
        if (!def) return true // the type field reports its own error
        const issues = SECTIONS.validate({
          id: 'shared',
          type,
          schemaVersion: def.schemaVersion,
          position: 0,
          enabled: true,
          variant: typeof s.variant === 'string' ? s.variant : null,
          payload: value,
        })
        return issues.length === 0 || issues.map((i) => `${i.path}: ${i.message}`).join('; ')
      },
    },
    {
      name: 'versionNo',
      type: 'number',
      required: true,
      defaultValue: 1,
      access: { create: serverOnly, update: serverOnly },
      admin: { readOnly: true },
    },
    {
      name: 'workflowStatus',
      type: 'select',
      options: [...CONTENT_STATUSES],
      defaultValue: 'draft',
      required: true,
      access: { create: serverOnly, update: serverOnly },
      admin: { readOnly: true },
    },
  ],
}
