import type { ZodType } from 'zod'

/**
 * A section type is ONE folder (`src/types/<type>/`) that calls `defineSection`. Admin block config, the validator and
 * the fixtures tests are all generated from this definition (SCT-01, CMP-01..06). PURE: no I/O, no React, no Payload.
 */
export interface SectionDefinition {
  /** Registry key and DB/block slug, snake_case. */
  type: string
  /** Current payload schema version. Stored instances carry the version they were written with. */
  schemaVersion: number
  /** Short heading used for the table of contents and anchors (PUB-01). A type without a label never appears in a TOC. */
  label?: string
  /** Entity ids this payload refers to (services, proof items, technologies…). The snapshot builder resolves them to routes (invariant 5). */
  references?: (payload: unknown) => string[]
  /** Closed enum of designer-approved layouts. Never free-form CSS. */
  variants: readonly [string, ...string[]]
  /** Zod schema of the CURRENT version's payload. Carries the item/length limits. */
  schema: ZodType
  /** vN → vN+1 payload migrations, keyed by the version they migrate FROM. Run lazily on read and in a data migration. */
  migrations: Readonly<Record<number, (payload: unknown) => unknown>>
  /**
   * Top-level payload fields a page may override when it uses a shared block (CMP-05). Anything not listed is locked to the
   * shared block. Empty by default: a type is shareable but not overridable unless it declares fields.
   */
  overridable?: readonly string[]
  /** Page-level limits (template presets may be stricter, SCT-03). */
  limits: { maxPerPage?: number }
  /** min/typical/max/longText/missingImage payloads used by unit, visual and a11y tests. All must validate. */
  fixtures: Readonly<Record<'min' | 'typical' | 'max' | 'longText', unknown> & Record<string, unknown>>
}

/** Identity helper that checks the definition is internally consistent at module load (fails fast in CI, not in production). */
export function defineSection(def: SectionDefinition): SectionDefinition {
  if (!/^[a-z][a-z0-9_]*$/.test(def.type)) throw new Error(`section type "${def.type}" must be snake_case`)
  if (!Number.isInteger(def.schemaVersion) || def.schemaVersion < 1)
    throw new Error(`${def.type}: schemaVersion must be ≥ 1`)
  for (let v = 1; v < def.schemaVersion; v++)
    if (!def.migrations[v]) throw new Error(`${def.type}: missing migration from v${String(v)} to v${String(v + 1)}`)
  return def
}
