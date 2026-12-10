import { z } from 'zod'
import type { SectionDefinition } from './define'

/**
 * The editor form of a section type, DERIVED from its own Zod schema (SCT-05). There is no hand-written form per type, so a
 * limit changes in one place (the schema) and the form, the validator and the web follow. PURE: no React, no I/O.
 * The server stays the authority (`registry.validate`); `checkValue` only gives the editor live hints.
 */
export type FormNode = Scalar | ListNode | GroupNode
interface Base {
  key: string
  label: string
  required: boolean
}
export interface TextNode extends Base {
  kind: 'text'
  min: number
  max: number
  /** Long text gets a textarea. */
  multiline: boolean
  /** An id of another entity (resolved to a route at snapshot time). Free text until the entity picker exists. */
  entityRef: boolean
  /** The collection an entity reference points at, when it is known (PROPOSED: `serviceRef` → `service`; a CTA's `targetRef` → any page-like entity; doc 05 names no other target). */
  refTarget?:
    | 'service'
    | 'industry'
    | 'article'
    | 'case_study'
    | 'testimonial'
    | 'author'
    | 'case_result'
    | 'service_offer'
    | 'media'
    | 'linkable'
    | undefined
}
interface NumberNode extends Base {
  kind: 'number'
  min?: number | undefined
  max?: number | undefined
}
interface BooleanNode extends Base {
  kind: 'boolean'
}
interface EnumNode extends Base {
  kind: 'enum'
  options: string[]
}
type Scalar = TextNode | NumberNode | BooleanNode | EnumNode
export interface ListNode extends Base {
  kind: 'list'
  minItems: number
  maxItems: number
  item: FormNode
}
export interface GroupNode extends Base {
  kind: 'group'
  fields: FormNode[]
}

export interface FormIssue {
  path: string
  message: string
}

type Json = Record<string, unknown>
const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined)

/** "serviceRef" → "Service ref", "notAFit" → "Not a fit". */
export const humanize = (key: string): string => {
  const spaced = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .toLowerCase()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

const LONG_TEXT = 160
/** The entity a reference field points at, by field name (PROPOSED: doc 05 names no targets; `targetRef` is any page-like entity). */
const REF_TARGETS: Record<string, TextNode['refTarget']> = {
  serviceRef: 'service',
  testimonialRef: 'testimonial',
  authorRef: 'author',
  resultRef: 'case_result',
  proofRef: 'case_result',
  offerRef: 'service_offer',
  mediaRef: 'media',
  targetRef: 'linkable',
}

function node(key: string, schema: unknown, required: boolean): FormNode {
  const s = isObj(schema) ? schema : {}
  const base = { key, label: humanize(key), required }
  if (Array.isArray(s['enum'])) return { ...base, kind: 'enum', options: s['enum'].map(String) }
  switch (s['type']) {
    case 'string': {
      const max = num(s['maxLength']) ?? 2000
      return {
        ...base,
        kind: 'text',
        min: num(s['minLength']) ?? 0,
        max,
        multiline: max > LONG_TEXT,
        entityRef: /(Ref|Id)$/.test(key),
        refTarget: REF_TARGETS[key],
      }
    }
    case 'number':
    case 'integer':
      return { ...base, kind: 'number', min: num(s['minimum']), max: num(s['maximum']) }
    case 'boolean':
      return { ...base, kind: 'boolean' }
    case 'array':
      return {
        ...base,
        kind: 'list',
        minItems: num(s['minItems']) ?? 0,
        maxItems: num(s['maxItems']) ?? 50,
        item: node('item', s['items'], true),
      }
    case 'object':
      return { ...base, kind: 'group', fields: fieldsOf(s) }
    default:
      throw new Error(`form model: unsupported schema at "${key}" (type ${String(s['type'])})`)
  }
}

function fieldsOf(s: Json): FormNode[] {
  const props = isObj(s['properties']) ? s['properties'] : {}
  const req = new Set(Array.isArray(s['required']) ? s['required'].map(String) : [])
  return Object.entries(props).map(([k, v]) => node(k, v, req.has(k)))
}

/** Form model of a JSON Schema object. */
export function buildFormModel(jsonSchema: unknown): GroupNode {
  const n = node('payload', jsonSchema, true)
  if (n.kind !== 'group') throw new Error('form model: a section payload must be an object')
  return n
}

/** Form model of a section type, from its own schema. Throws for a schema shape the form cannot express (caught in CI by the all-types test). */
export function formModelOf(def: Pick<SectionDefinition, 'schema'> & { type?: string }): GroupNode {
  const model = buildFormModel(z.toJSONSchema(def.schema, { io: 'input', unrepresentable: 'any' }))
  const only = def.type ? RELATED_PIN_TARGET[def.type] : undefined
  return only ? narrowRefs(model, only) : model
}

/** What each related list may pin: the same kind of entity it shows (the engine ignores any other kind). */
const RELATED_PIN_TARGET: Record<string, 'service' | 'industry' | 'article' | 'case_study'> = {
  related_services: 'service',
  related_industries: 'industry',
  related_insights: 'article',
  case_cards: 'case_study',
}

function narrowRefs<N extends FormNode>(n: N, target: 'service' | 'industry' | 'article' | 'case_study'): N {
  if (n.kind === 'text') return n.refTarget === 'linkable' ? { ...n, refTarget: target } : n
  if (n.kind === 'list') return { ...n, item: narrowRefs(n.item, target) }
  if (n.kind === 'group') return { ...n, fields: n.fields.map((f) => narrowRefs(f, target)) }
  return n
}

/** The value a "Add" button inserts: required text is empty (the check flags it until filled), lists start at their minimum. */
export function blankValue(n: FormNode): unknown {
  switch (n.kind) {
    case 'text':
      return ''
    case 'number':
      return n.min ?? 0
    case 'boolean':
      return false
    case 'enum':
      return n.options[0]
    case 'list':
      return Array.from({ length: n.minItems }, () => blankValue(n.item))
    case 'group':
      return Object.fromEntries(n.fields.filter((f) => f.required).map((f) => [f.key, blankValue(f)]))
  }
}

/** True when an optional part holds nothing the editor typed (so it is dropped on save, not flagged). */
function isBlank(n: FormNode, v: unknown): boolean {
  if (v === undefined || v === '') return true
  if (n.kind === 'list') return Array.isArray(v) && v.length === 0
  if (n.kind === 'group') return isObj(v) && n.fields.every((f) => isBlank(f, v[f.key]))
  return false
}

/**
 * Drops what an editor emptied so the stored payload never carries `""` for an optional field (an optional string with a
 * minimum length would otherwise be invalid) or an empty optional list.
 */
export function prune(n: FormNode, v: unknown): unknown {
  if (n.kind === 'group' && isObj(v)) {
    const out: Json = {}
    for (const f of n.fields) {
      const raw = v[f.key]
      if (raw === undefined) continue
      const kept = prune(f, raw)
      if (!f.required && isBlank(f, kept)) continue
      out[f.key] = kept
    }
    return out
  }
  if (n.kind === 'list' && Array.isArray(v)) return v.map((x) => prune(n.item, x))
  return v
}

/** Live hints for the editor (the same limits the schema states). Required-ness, lengths, item counts, enum membership. */
export function checkValue(n: FormNode, v: unknown, path = ''): FormIssue[] {
  const at = (p: string) => (path === '' ? p : `${path}.${p}`)
  const here = path === '' ? n.label : path
  switch (n.kind) {
    case 'text': {
      if (v === undefined || v === '') return n.required ? [{ path: here, message: 'Required' }] : []
      if (typeof v !== 'string') return [{ path: here, message: 'Must be text' }]
      const len = v.trim().length
      if (len < n.min) return [{ path: here, message: 'Required' }]
      if (len > n.max) return [{ path: here, message: `${String(len)} of ${String(n.max)} characters: shorten it` }]
      return []
    }
    case 'number':
      if (v === undefined) return n.required ? [{ path: here, message: 'Required' }] : []
      if (typeof v !== 'number' || Number.isNaN(v)) return [{ path: here, message: 'Must be a number' }]
      if (n.min !== undefined && v < n.min) return [{ path: here, message: `At least ${String(n.min)}` }]
      if (n.max !== undefined && v > n.max) return [{ path: here, message: `At most ${String(n.max)}` }]
      return []
    case 'boolean':
      return []
    case 'enum':
      return v === undefined && !n.required
        ? []
        : n.options.includes(String(v))
          ? []
          : [{ path: here, message: 'Pick one' }]
    case 'list': {
      const items = Array.isArray(v) ? v : v === undefined ? [] : null
      if (items === null) return [{ path: here, message: 'Must be a list' }]
      const out: FormIssue[] = []
      if (items.length < n.minItems && (n.required || items.length > 0))
        out.push({
          path: here,
          message: `At least ${String(n.minItems)} item${n.minItems === 1 ? '' : 's'} (has ${String(items.length)})`,
        })
      if (items.length > n.maxItems)
        out.push({ path: here, message: `At most ${String(n.maxItems)} items (has ${String(items.length)})` })
      items.forEach((x, i) => out.push(...checkValue(n.item, x, `${path === '' ? n.key : path}[${String(i + 1)}]`)))
      return out
    }
    case 'group': {
      if (v !== undefined && !isObj(v)) return [{ path: here, message: 'Must be an object' }]
      if (!n.required && isBlank(n, v)) return [] // an optional group the editor left empty is simply absent
      const o = v ?? {}
      return n.fields.flatMap((f) => checkValue(f, o[f.key], at(f.key)))
    }
  }
}
