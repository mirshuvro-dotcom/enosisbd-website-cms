import type { Block, BlocksField, Field, RelationshipFieldSingleValidation } from 'payload'
import { randomUUID } from 'node:crypto'
import {
  ANCHOR,
  SECTIONS,
  formModelOf,
  humanize,
  instantiatePreset,
  type Preset,
  type SectionRegistry,
} from '@enosis/sections'
import { allowField } from '../access/payload'

const idOf = (v: unknown): string | null => {
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && v !== null && 'id' in v) return idOf(v.id)
  return null
}

const editorWrites = { create: allowField('content.edit'), update: allowField('content.edit') }

/** Outline sections are stored disabled until an editor fills and enables them. Existing rows keep their order and content. */
export function addMissingTemplateSections(preset: Preset, rows: readonly Record<string, unknown>[]) {
  const next = [...rows]
  const present = new Set(rows.map((row) => row['blockType']))
  const order = new Map(preset.entries.map(({ type }, index) => [type, index]))
  for (const section of instantiatePreset(preset, SECTIONS, randomUUID)) {
    if (present.has(section.type)) continue
    const schemaVersion = SECTIONS.get(section.type)?.schemaVersion
    const row = {
      id: section.id,
      blockType: section.type,
      variant: section.variant,
      schemaVersion,
      enabled: false,
      payload: {},
    }
    const rank = order.get(section.type) ?? Infinity
    const index = next.findIndex((existing) => (order.get(String(existing['blockType'])) ?? -1) > rank)
    next.splice(index === -1 ? next.length : index, 0, row)
  }
  return next
}

const isPayloadIssue = (path: string) => path === 'payload' || path.startsWith('payload.')

/** The Payload block config of ONE registry type: common instance fields + the payload, validated by the registry (never by hand-written rules). */
export function sectionBlock(registry: SectionRegistry, type: string): Block {
  const def = registry.get(type)
  if (!def) throw new Error(`unknown section type ${type}`)
  const model = formModelOf(def)
  const label = humanize(type)
  const fields: Field[] = [
    {
      name: 'variant',
      type: 'select',
      required: true,
      defaultValue: def.variants[0],
      options: [...def.variants],
      access: editorWrites,
    },
    { name: 'enabled', type: 'checkbox', defaultValue: true, access: editorWrites },
    {
      name: 'anchor',
      type: 'text',
      maxLength: 41,
      access: editorWrites,
      validate: (v: unknown) =>
        v == null ||
        v === '' ||
        (typeof v === 'string' && ANCHOR.test(v)) ||
        'Lowercase letters, digits and hyphens; starts with a letter.',
    },
    { name: 'visibleFrom', type: 'date', access: editorWrites },
    { name: 'visibleUntil', type: 'date', access: editorWrites },
    {
      name: 'schemaVersion',
      type: 'number',
      defaultValue: def.schemaVersion,
      admin: { readOnly: true },
      access: editorWrites,
    },
    {
      name: 'sharedBlock',
      type: 'relationship',
      relationTo: 'shared_block',
      admin: { description: 'Reuse a shared block of this type. Its content then comes from the shared block.' },
      access: editorWrites,
      // The shared block must be of this type, and the page's overrides must resolve to valid content (declared fields only).
      validate: (async (value, { siblingData, req }) => {
        const id = idOf(value)
        if (!id) return true
        const shared = (await req.payload
          .findByID({ collection: 'shared_block', id, depth: 0, req, overrideAccess: true, disableErrors: true })
          .catch(() => null)) as { type?: unknown; payload?: unknown } | null
        if (!shared) return 'The shared block does not exist.'
        if (shared.type !== type) return `This section needs a shared block of type ${type}.`
        const overrides = (siblingData as { overrides?: unknown }).overrides
        const resolved = registry.resolveShared(
          type,
          shared.payload,
          typeof overrides === 'object' && overrides !== null ? (overrides as Record<string, unknown>) : {},
        )
        return resolved.issues.length === 0 || resolved.issues.map((i) => `${i.path}: ${i.message}`).join('; ')
      }) satisfies RelationshipFieldSingleValidation,
    },
    {
      name: 'overrides',
      type: 'json',
      admin: { description: 'Only the fields this section type declares overridable.' },
      access: editorWrites,
    },
    {
      name: 'payload',
      type: 'json',
      access: editorWrites,
      // A form generated from the type's own schema (SCT-05); the stored value is the same JSON the registry validates.
      admin: {
        components: { Field: { path: '/admin/SectionPayloadField#SectionPayloadField', clientProps: { model, type } } },
      },
      // The registry is the single validator (invariant 3): same Zod schema in admin, publish validator and web.
      // With a shared block the content is the shared block's; the page keeps no payload of its own.
      validate: (value: unknown, { siblingData }) => {
        const s = siblingData as {
          variant?: unknown
          schemaVersion?: unknown
          sharedBlock?: unknown
          overrides?: unknown
          enabled?: boolean
        }
        const issues = registry
          .validate({
            id: 'block',
            type,
            schemaVersion: typeof s.schemaVersion === 'number' ? s.schemaVersion : def.schemaVersion,
            position: 0,
            enabled: true,
            variant: typeof s.variant === 'string' ? s.variant : null,
            payload: value,
            sharedBlockId: idOf(s.sharedBlock),
            overrides: typeof s.overrides === 'object' && s.overrides !== null ? s.overrides : {},
          })
          .filter((issue) => s.enabled !== false || !isPayloadIssue(issue.path))
        return issues.length === 0 || issues.map((i) => `${i.path}: ${i.message}`).join('; ')
      },
    },
  ]
  return {
    slug: type,
    labels: { singular: label, plural: `${label}s` },
    admin: {
      components: { Label: { path: '/admin/SectionRowLabel#SectionRowLabel', clientProps: { type, label, model } } },
    },
    fields,
  }
}

/**
 * The `sections` blocks field every page-like collection gets from `definePageCollection()` (doc 04 §6). One block per
 * registry type, generated; the whole-list rules (unique anchors, per-type maximums) run through `validatePage`.
 * Order in the array IS the position (Payload keeps `_order`), so position clashes cannot occur in this storage.
 */
export function sectionsField(registry: SectionRegistry = SECTIONS): BlocksField {
  return {
    name: 'sections',
    type: 'blocks',
    blocks: registry.types.map((t) => sectionBlock(registry, t)),
    access: { create: allowField('content.edit'), update: allowField('content.edit') },
    validate: (value: unknown) => {
      const rows = Array.isArray(value) ? (value as Record<string, unknown>[]) : []
      const issues = registry
        .validatePage(
          rows.map((r, position) => ({
            id: typeof r['id'] === 'string' ? r['id'] : String(position),
            type: r['blockType'],
            schemaVersion: typeof r['schemaVersion'] === 'number' ? r['schemaVersion'] : 1,
            position,
            enabled: r['enabled'] !== false,
            anchor: r['anchor'] || null,
            variant: r['variant'] ?? null,
            payload: r['payload'],
            sharedBlockId: idOf(r['sharedBlock']),
            overrides: typeof r['overrides'] === 'object' && r['overrides'] !== null ? r['overrides'] : {},
            visibleFrom: r['visibleFrom'] ?? null,
            visibleUntil: r['visibleUntil'] ?? null,
          })),
        )
        .filter(
          (issue) => issue.index === null || rows[issue.index]?.['enabled'] !== false || !isPayloadIssue(issue.path),
        )
      return (
        issues.length === 0 ||
        issues.map((i) => `section ${String((i.index ?? 0) + 1)} ${i.path}: ${i.message}`).join('; ')
      )
    },
  }
}
