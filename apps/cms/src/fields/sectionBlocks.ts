import type { Block, BlocksField, Field } from 'payload'
import { ANCHOR, SECTIONS, type SectionRegistry } from '@enosis/sections'
import { allowField } from '../access/payload'

const editorWrites = { create: allowField('content.edit'), update: allowField('content.edit') }

/** The Payload block config of ONE registry type: common instance fields + the payload, validated by the registry (never by hand-written rules). */
export function sectionBlock(registry: SectionRegistry, type: string): Block {
  const def = registry.get(type)
  if (!def) throw new Error(`unknown section type ${type}`)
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
      name: 'payload',
      type: 'json',
      required: true,
      access: editorWrites,
      // The registry is the single validator (invariant 3): same Zod schema in admin, publish validator and web.
      validate: (value: unknown, { siblingData }) => {
        const s = siblingData as { variant?: unknown; schemaVersion?: unknown }
        const issues = registry.validate({
          id: 'block',
          type,
          schemaVersion: typeof s.schemaVersion === 'number' ? s.schemaVersion : def.schemaVersion,
          position: 0,
          enabled: true,
          variant: typeof s.variant === 'string' ? s.variant : null,
          payload: value,
        })
        return issues.length === 0 || issues.map((i) => `${i.path}: ${i.message}`).join('; ')
      },
    },
  ]
  return { slug: type, labels: { singular: type, plural: `${type}s` }, fields }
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
      const issues = registry.validatePage(
        rows.map((r, position) => ({
          id: typeof r['id'] === 'string' ? r['id'] : String(position),
          type: r['blockType'],
          schemaVersion: typeof r['schemaVersion'] === 'number' ? r['schemaVersion'] : 1,
          position,
          enabled: r['enabled'] !== false,
          anchor: r['anchor'] || null,
          variant: r['variant'] ?? null,
          payload: r['payload'],
          visibleFrom: r['visibleFrom'] ?? null,
          visibleUntil: r['visibleUntil'] ?? null,
        })),
      )
      return (
        issues.length === 0 ||
        issues.map((i) => `section ${String((i.index ?? 0) + 1)} ${i.path}: ${i.message}`).join('; ')
      )
    },
  }
}
