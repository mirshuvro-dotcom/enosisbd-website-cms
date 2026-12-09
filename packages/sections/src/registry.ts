import type { SectionDefinition } from './define'
import { sectionInstanceSchema, type SectionInstance } from './instance'

export interface SectionIssue {
  /** Position of the section in the list, or null for a page-level issue. */
  index: number | null
  path: string
  message: string
}

const fmt = (path: PropertyKey[]) => path.map(String).join('.')

export interface SectionRegistry {
  readonly types: readonly string[]
  get(type: string): SectionDefinition | undefined
  /** Bring a stored payload to the current schema version (lazy migration). Throws on an unknown type or a version from the future. */
  migrate(type: string, payload: unknown, fromVersion: number): unknown
  /** Validate one instance: common fields, known type, allowed variant, migrated payload against the current schema. */
  validate(instance: unknown): SectionIssue[]
  /** The payload a shared-block instance renders: the shared payload with the declared overridable fields replaced. Validates the result. */
  resolveShared(
    type: string,
    sharedPayload: unknown,
    overrides: Record<string, unknown>,
  ): { payload: unknown; issues: SectionIssue[] }
  /** Validate a page's section list: every instance, plus unique anchors, unique positions and per-type maximums. */
  validatePage(instances: readonly unknown[]): SectionIssue[]
}

export function createRegistry(defs: readonly SectionDefinition[]): SectionRegistry {
  const map = new Map<string, SectionDefinition>()
  for (const d of defs) {
    if (map.has(d.type)) throw new Error(`duplicate section type ${d.type}`)
    map.set(d.type, d)
  }
  const get = (type: string) => map.get(type)

  function migrate(type: string, payload: unknown, fromVersion: number): unknown {
    const def = map.get(type)
    if (!def) throw new Error(`unknown section type ${type}`)
    if (fromVersion > def.schemaVersion)
      throw new Error(`${type}: stored v${String(fromVersion)} is newer than v${String(def.schemaVersion)}`)
    let out = payload
    for (let v = fromVersion; v < def.schemaVersion; v++) {
      const step = def.migrations[v]
      if (!step) throw new Error(`${type}: no migration from v${String(v)}`)
      out = step(out)
    }
    return out
  }

  function validate(instance: unknown): SectionIssue[] {
    const base = sectionInstanceSchema.safeParse(instance)
    if (!base.success) return base.error.issues.map((i) => ({ index: null, path: fmt(i.path), message: i.message }))
    const s = base.data
    const def = map.get(s.type)
    if (!def) return [{ index: null, path: 'type', message: `unknown section type "${s.type}"` }]
    const issues: SectionIssue[] = []
    if (s.variant != null && !def.variants.includes(s.variant))
      issues.push({ index: null, path: 'variant', message: `variant "${s.variant}" is not allowed for ${s.type}` })
    if (s.sharedBlockId) {
      // The content comes from the shared block (validated on its own and again, resolved, at publish): here only the override contract.
      for (const key of Object.keys(s.overrides))
        if (!(def.overridable ?? []).includes(key))
          issues.push({ index: null, path: `overrides.${key}`, message: `"${key}" cannot be overridden on ${s.type}` })
      return issues
    }
    if (Object.keys(s.overrides).length > 0)
      issues.push({ index: null, path: 'overrides', message: 'Overrides only apply to a shared block.' })
    let payload: unknown
    try {
      payload = migrate(s.type, s.payload, s.schemaVersion)
    } catch (e) {
      return [
        ...issues,
        { index: null, path: 'schemaVersion', message: e instanceof Error ? e.message : 'migration failed' },
      ]
    }
    const parsed = def.schema.safeParse(payload)
    if (!parsed.success)
      for (const i of parsed.error.issues)
        issues.push({ index: null, path: `payload.${fmt(i.path)}`.replace(/\.$/, ''), message: i.message })
    return issues
  }

  function validatePage(instances: readonly unknown[]): SectionIssue[] {
    const issues: SectionIssue[] = []
    const anchors = new Map<string, number>()
    const positions = new Map<number, number>()
    const counts = new Map<string, number>()
    instances.forEach((raw, index) => {
      for (const i of validate(raw)) issues.push({ ...i, index })
      const s = sectionInstanceSchema.safeParse(raw)
      if (!s.success) return
      const { anchor, position, type } = s.data
      if (anchor) {
        if (anchors.has(anchor))
          issues.push({ index, path: 'anchor', message: `anchor "${anchor}" is used more than once` })
        anchors.set(anchor, index)
      }
      if (positions.has(position))
        issues.push({ index, path: 'position', message: `position ${String(position)} is used more than once` })
      positions.set(position, index)
      const n = (counts.get(type) ?? 0) + 1
      counts.set(type, n)
      const max = map.get(type)?.limits.maxPerPage
      if (max !== undefined && n > max)
        issues.push({ index, path: 'type', message: `at most ${String(max)} ${type} section(s) per page` })
    })
    return issues
  }

  function resolveShared(type: string, sharedPayload: unknown, overrides: Record<string, unknown>) {
    const def = map.get(type)
    if (!def)
      return {
        payload: sharedPayload,
        issues: [{ index: null, path: 'type', message: `unknown section type "${type}"` }],
      }
    const issues: SectionIssue[] = []
    const allowed = def.overridable ?? []
    for (const key of Object.keys(overrides))
      if (!allowed.includes(key))
        issues.push({ index: null, path: `overrides.${key}`, message: `"${key}" cannot be overridden on ${type}` })
    const base =
      typeof sharedPayload === 'object' && sharedPayload !== null ? (sharedPayload as Record<string, unknown>) : {}
    const kept = Object.fromEntries(Object.entries(overrides).filter(([k]) => allowed.includes(k)))
    const payload = { ...base, ...kept }
    const parsed = def.schema.safeParse(payload)
    if (!parsed.success)
      for (const i of parsed.error.issues)
        issues.push({ index: null, path: `payload.${fmt(i.path)}`.replace(/\.$/, ''), message: i.message })
    return { payload, issues }
  }

  return { types: [...map.keys()], get, migrate, validate, validatePage, resolveShared }
}

/**
 * What the page actually renders: enabled and inside the visibility window, in position order. Everything else is absent
 * from HTML, TOC, JSON-LD and related output (invariant 6): callers derive all four from this one list.
 */
export function renderableSections<
  T extends Pick<SectionInstance, 'enabled' | 'position' | 'visibleFrom' | 'visibleUntil'>,
>(sections: readonly T[], now: Date): T[] {
  const t = now.getTime() // compare instants, not strings ("…:00Z" vs "…:00.000Z")
  return sections
    .filter(
      (s) =>
        s.enabled &&
        (!s.visibleFrom || Date.parse(s.visibleFrom) <= t) &&
        (!s.visibleUntil || t < Date.parse(s.visibleUntil)),
    )
    .sort((a, b) => a.position - b.position)
}
