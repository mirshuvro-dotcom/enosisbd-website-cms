import type { SectionRegistry } from './registry'

/**
 * Template presets (SCT-03, CMP-02/04): the default section sequence and the required/optional/forbidden/max rules of a page
 * template. PURE. A preset is only ever applied when an editor asks (instantiate / reset); changing a preset never touches an
 * existing page (CMP-04): nothing here reads or writes storage, and every function returns new data.
 *
 * `required` must be present and enabled · `on` optional, added by default · `off` optional, not added by default ·
 * `forbidden` must not appear. A type the preset does not list at all is not part of the template (closed list).
 * Entries for types the registry does not have yet are reported as `pending` and not enforced, so a preset can be written
 * ahead of its section types and the gap stays visible.
 */
export type PresetRule = 'required' | 'on' | 'off' | 'forbidden'

export interface PresetEntry {
  type: string
  rule: PresetRule
  /** Variant for a seeded instance; defaults to the type's first variant. */
  variant?: string
  /** Stricter than the type's own `maxPerPage`. */
  max?: number
}

export interface Preset {
  key: string
  label: string
  /** Order is the default sequence. */
  entries: readonly PresetEntry[]
  /** Type that must be the first / last ENABLED section (hero first, CTA last). */
  first?: string
  last?: string
}

/** The part of a stored section the preset engine needs. Extra fields (payload, anchor, schedule…) are carried through untouched. */
export interface PresetSection {
  id: string
  type: string
  position: number
  enabled: boolean
  variant?: string | null | undefined
}

export interface PresetIssue {
  type: string
  code: 'missing' | 'disabled' | 'forbidden' | 'not-in-template' | 'too-many' | 'not-first' | 'not-last'
  message: string
}

const known = (registry: SectionRegistry, type: string) => registry.get(type) !== undefined

/** Entries whose section type is not in the registry yet (reported, not enforced). */
export function pendingTypes(preset: Preset, registry: SectionRegistry): string[] {
  return preset.entries.filter((e) => e.rule !== 'forbidden' && !known(registry, e.type)).map((e) => e.type)
}

const cap = (e: PresetEntry, registry: SectionRegistry): number | undefined => {
  const own = registry.get(e.type)?.limits.maxPerPage
  return e.max !== undefined && own !== undefined ? Math.min(e.max, own) : (e.max ?? own)
}

/** Does `sections` satisfy the preset? Used by validation (VAL-01) and to explain a reset. */
export function presetIssues(
  preset: Preset,
  sections: readonly PresetSection[],
  registry: SectionRegistry,
): PresetIssue[] {
  const issues: PresetIssue[] = []
  const listed = new Map(preset.entries.map((e) => [e.type, e]))
  const ordered = [...sections].sort((a, b) => a.position - b.position)
  for (const e of preset.entries) {
    if (e.rule === 'forbidden') {
      if (sections.some((s) => s.type === e.type))
        issues.push({ type: e.type, code: 'forbidden', message: `${e.type} is not allowed in ${preset.label}` })
      continue
    }
    if (!known(registry, e.type)) continue
    const mine = sections.filter((s) => s.type === e.type)
    if (e.rule === 'required') {
      if (mine.length === 0)
        issues.push({ type: e.type, code: 'missing', message: `${preset.label} requires ${e.type}` })
      else if (!mine.some((s) => s.enabled))
        issues.push({ type: e.type, code: 'disabled', message: `${e.type} is required and cannot be disabled` })
    }
    const max = cap(e, registry)
    if (max !== undefined && mine.length > max)
      issues.push({
        type: e.type,
        code: 'too-many',
        message: `at most ${String(max)} ${e.type} section(s) in ${preset.label}`,
      })
  }
  for (const t of new Set(sections.map((s) => s.type)))
    if (!listed.has(t) && known(registry, t))
      issues.push({ type: t, code: 'not-in-template', message: `${t} is not part of ${preset.label}` })
  const live = ordered.filter((s) => s.enabled)
  if (preset.first && known(registry, preset.first) && live.length > 0 && live[0]?.type !== preset.first)
    issues.push({ type: preset.first, code: 'not-first', message: `${preset.first} must be the first section` })
  if (preset.last && known(registry, preset.last) && live.length > 0 && live[live.length - 1]?.type !== preset.last)
    issues.push({ type: preset.last, code: 'not-last', message: `${preset.last} must be the last section` })
  return issues
}

export interface PresetDiff {
  /** Types that would be added as empty drafts. */
  added: string[]
  /** Existing sections that would be removed: their content is lost, so the UI must confirm (CMP-04). */
  removed: { id: string; type: string; reason: 'forbidden' | 'not-in-template' | 'too-many' }[]
  /** Existing sections that change position. */
  moved: { id: string; type: string; from: number; to: number }[]
  /** Required sections that exist but are disabled and would be switched on. */
  enabled: { id: string; type: string }[]
  /** Nothing would change. */
  unchanged: boolean
}

export interface PresetPlan<S extends PresetSection> {
  diff: PresetDiff
  /** The page's sections after the reset. Existing instances keep all their other fields; new ones are empty skeletons. */
  next: (S | (PresetSection & { payload?: undefined }))[]
}

/**
 * Plan a reset to the preset WITHOUT applying it. The caller shows `diff`, asks for confirmation, and only then stores
 * `next` as a new draft revision. Existing sections of allowed types are kept in full, in preset order (stable among
 * instances of the same type); required/on types that are missing are added empty; forbidden, unlisted and surplus
 * instances are removed and listed so nothing disappears silently.
 */
export function planReset<S extends PresetSection>(
  preset: Preset,
  sections: readonly S[],
  registry: SectionRegistry,
  newId: () => string,
): PresetPlan<S> {
  const order = new Map(preset.entries.map((e, i) => [e.type, i]))
  const entry = new Map(preset.entries.map((e) => [e.type, e]))
  const before = [...sections].sort((a, b) => a.position - b.position)
  const removed: PresetDiff['removed'] = []
  const kept: S[] = []
  const seen = new Map<string, number>()
  for (const s of before) {
    const e = entry.get(s.type)
    if (!e) {
      // Unregistered (pending) types in the preset are kept in place of nothing; a type the preset never mentions is dropped.
      removed.push({ id: s.id, type: s.type, reason: 'not-in-template' })
      continue
    }
    if (e.rule === 'forbidden') {
      removed.push({ id: s.id, type: s.type, reason: 'forbidden' })
      continue
    }
    const n = (seen.get(s.type) ?? 0) + 1
    seen.set(s.type, n)
    const max = cap(e, registry)
    if (max !== undefined && n > max) {
      removed.push({ id: s.id, type: s.type, reason: 'too-many' })
      continue
    }
    kept.push(s)
  }
  const enabledNow: PresetDiff['enabled'] = []
  const fixed = kept.map((s) => {
    if (entry.get(s.type)?.rule === 'required' && !s.enabled) {
      enabledNow.push({ id: s.id, type: s.type })
      return { ...s, enabled: true }
    }
    return s
  })
  const added: string[] = []
  const skeletons: (PresetSection & { payload?: undefined })[] = []
  for (const e of preset.entries) {
    if (e.rule === 'forbidden' || !known(registry, e.type)) continue
    if ((e.rule === 'required' || e.rule === 'on') && !fixed.some((s) => s.type === e.type)) {
      added.push(e.type)
      skeletons.push({
        id: newId(),
        type: e.type,
        position: 0,
        enabled: true,
        variant: e.variant ?? registry.get(e.type)?.variants[0],
      })
    }
  }
  const rank = (s: PresetSection) => order.get(s.type) ?? Number.MAX_SAFE_INTEGER
  const next = [...fixed, ...skeletons]
    .map((s, i) => ({ s, i }))
    .sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i)
    .map(({ s }, position) => ({ ...s, position }))
  const moved = next
    .filter((s) => before.some((b) => b.id === s.id))
    .flatMap((s) => {
      const from = before.find((b) => b.id === s.id)?.position ?? s.position
      return from === s.position ? [] : [{ id: s.id, type: s.type, from, to: s.position }]
    })
  const diff: PresetDiff = {
    added,
    removed,
    moved,
    enabled: enabledNow,
    unchanged: added.length === 0 && removed.length === 0 && moved.length === 0 && enabledNow.length === 0,
  }
  return { diff, next: next }
}

/** A new page from a preset: the required and default-on sections as empty drafts, in preset order. */
export function instantiatePreset(preset: Preset, registry: SectionRegistry, newId: () => string): PresetSection[] {
  return planReset(preset, [] as PresetSection[], registry, newId).next
}
