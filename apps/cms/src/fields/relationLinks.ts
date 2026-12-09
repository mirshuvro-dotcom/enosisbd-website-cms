import type { ArrayField, Field } from 'payload'
import { duplicateIds } from '@enosis/content-rules'
import { editorWrites } from './editorWrites'

/**
 * A typed join table (Requirements §7, doc 04 D2) as a Payload array: one row per linked entity, a real foreign key
 * (`<name>_<target>_id`, made RESTRICT + NOT NULL + unique per owner by the MOD-05 constraint migration) and optional
 * per-link flags (pinned, priority, note). Every link is editor-owned.
 */
export function relationLinks(opts: {
  name: string
  target: string
  /** Field name of the relationship inside each row. */
  as: string
  extra?: Field[]
  label?: string
}): ArrayField {
  return {
    name: opts.name,
    type: 'array',
    maxRows: 100,
    ...(opts.label ? { labels: { singular: opts.label, plural: opts.label } } : {}),
    access: editorWrites,
    validate: (rows: unknown) => {
      const ids = (Array.isArray(rows) ? rows : []).map((r: unknown) => {
        const v = (r as Record<string, unknown> | null)?.[opts.as]
        return typeof v === 'object' && v !== null ? (v as { id?: unknown }).id : v
      })
      const dup = duplicateIds(ids.filter((v): v is string | number => typeof v === 'string' || typeof v === 'number'))
      return dup.length === 0 || 'Each item can be linked only once.'
    },
    fields: [
      { name: opts.as, type: 'relationship', relationTo: opts.target, required: true, access: editorWrites },
      ...(opts.extra ?? []),
    ],
  }
}

export const pinned: Field = { name: 'pinned', type: 'checkbox', defaultValue: false, access: editorWrites }
