/** Navigation rules (NVG-01, NAV-01/02). PURE; the database repeats the shape rules as CHECKs. */
export const NAV_LOCATIONS = ['header', 'footer', 'utility'] as const
export const NAV_TARGET_TYPES = ['group', 'internal', 'external'] as const
export const NAV_AUTO_SOURCES = ['service_categories', 'industries'] as const
export type NavTargetType = (typeof NAV_TARGET_TYPES)[number]
export const NAV_LABEL_MAX = 40
/** Deepest allowed nesting (top level = 1). PROPOSED: Requirements give no depth; three keeps mega-menus usable. */
export const NAV_MAX_DEPTH = 3

const hasControlChar = (v: string): boolean => {
  for (let i = 0; i < v.length; i++) if (v.charCodeAt(i) < 32) return true
  return false
}

/** External links: https, mailto or tel only. No credentials, no whitespace, never `javascript:`/`data:`. Mirrors the CHECK `^(https://|mailto:|tel:)`. */
export function isSafeExternalUrl(value: unknown): value is string {
  if (typeof value !== 'string' || /\s/.test(value) || hasControlChar(value)) return false
  if (value.startsWith('mailto:')) return value.length > 'mailto:'.length
  if (value.startsWith('tel:')) return /^tel:\+?[0-9()\-.]{3,30}$/.test(value)
  if (!value.startsWith('https://')) return false
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && u.hostname.length > 0 && u.username === '' && u.password === ''
  } catch {
    return false
  }
}

export interface NavItemLike {
  id?: string
  location: string
  parentId?: string | null
  label: string
  targetType: NavTargetType
  /** `type:id` of the linked entity (internal items). */
  targetKey?: string | null
  externalUrl?: string | null
  autoSource?: string | null
  visibleFrom?: string | null
  visibleUntil?: string | null
}

/** Shape problems of one item. An empty list means the item is valid on its own (tree rules are checked separately). */
export function navItemIssues(i: NavItemLike): string[] {
  const out: string[] = []
  const label = i.label.trim()
  if (label.length < 1 || label.length > NAV_LABEL_MAX) out.push(`Label must be 1–${String(NAV_LABEL_MAX)} characters.`)
  const hasTarget = Boolean(i.targetKey)
  const hasUrl = Boolean(i.externalUrl)
  if (i.targetType === 'group' && (hasTarget || hasUrl)) out.push('A group has no link target.')
  if (i.targetType === 'internal') {
    if (!hasTarget) out.push('Choose the page this item links to.')
    if (hasUrl) out.push('An internal item has no URL.')
  }
  if (i.targetType === 'external') {
    if (!isSafeExternalUrl(i.externalUrl)) out.push('Use an https:, mailto: or tel: link without credentials.')
    if (hasTarget) out.push('An external item has no internal target.')
  }
  if (i.autoSource && i.targetType !== 'group') out.push('Only a group can list items automatically.')
  if (i.visibleFrom && i.visibleUntil && Date.parse(i.visibleUntil) <= Date.parse(i.visibleFrom))
    out.push('The visible-until date must be after the visible-from date.')
  return out
}

/** Ids on a parent cycle (including a self-parent), or an empty list. */
export function parentCycle(items: readonly { id: string; parentId?: string | null }[]): string[] {
  const parent = new Map(items.map((i) => [i.id, i.parentId ?? null]))
  const bad = new Set<string>()
  for (const start of parent.keys()) {
    const path: string[] = []
    let cur: string | null = start
    while (cur !== null && parent.has(cur)) {
      const at = path.indexOf(cur)
      if (at !== -1) {
        for (const id of path.slice(at)) bad.add(id) // only the nodes ON the cycle, not those leading into it
        break
      }
      path.push(cur)
      cur = parent.get(cur) ?? null
    }
  }
  return [...bad]
}

/** Items nested deeper than NAV_MAX_DEPTH (top level = 1). Cycles are reported by `parentCycle`, not here. */
export function tooDeep(items: readonly { id: string; parentId?: string | null }[]): string[] {
  const parent = new Map(items.map((i) => [i.id, i.parentId ?? null]))
  return items
    .filter((i) => {
      let depth = 1
      let cur = i.parentId ?? null
      const seen = new Set<string>([i.id])
      while (cur !== null && parent.has(cur) && !seen.has(cur)) {
        seen.add(cur)
        depth++
        cur = parent.get(cur) ?? null
      }
      return depth > NAV_MAX_DEPTH
    })
    .map((i) => i.id)
}

/** Items that link to an entity already linked by a sibling (same location and parent). Returns the ids of the later duplicates. */
export function duplicateSiblingTargets(items: readonly (Required<Pick<NavItemLike, 'id'>> & NavItemLike)[]): string[] {
  const seen = new Set<string>()
  const dup: string[] = []
  for (const i of items) {
    if (!i.targetKey) continue
    const key = `${i.location}|${i.parentId ?? ''}|${i.targetKey}`
    if (seen.has(key)) dup.push(i.id)
    seen.add(key)
  }
  return dup
}
