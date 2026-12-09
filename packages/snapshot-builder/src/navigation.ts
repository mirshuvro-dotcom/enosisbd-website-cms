import { NAV_MAX_DEPTH, type NavTargetType } from '@enosis/content-rules'

/**
 * Navigation snapshot (NVG-02, NAV-03/04/05). PURE. Menu visibility is not publication and not indexing (invariant 6): this
 * only decides what the MENU shows; pages, canonicals and the sitemap never depend on it. Rules, in order, per item:
 *  1. `enabled = false` hides the item and its whole subtree. Nothing is deleted or reordered, so re-enabling restores the
 *     same label, position and children (T01-b).
 *  2. A schedule window (`visibleFrom` ≤ now < `visibleUntil`) hides it outside the window.
 *  3. An internal item whose target is not published is dropped (never a dead link).
 *  4. A group lists its explicit children plus, for `autoSource`, every published entity of that kind (deduplicated by path,
 *     explicit first). A group left with no children is omitted (NAV-05); it never renders an empty dropdown.
 * Ties and auto lists are ordered deterministically (position, then label, then id; auto items by title then path).
 */
export interface NavInput {
  id: string
  location: string
  parentId: string | null
  label: string
  targetType: NavTargetType
  /** `type:id`, for internal items. */
  targetKey: string | null
  externalUrl: string | null
  position: number
  enabled: boolean
  visibleFrom: string | null
  visibleUntil: string | null
  autoSource: string | null
}

export interface NavNode {
  id: string
  label: string
  href?: string
  external?: boolean
  children?: NavNode[]
}

export interface NavigationSnapshot {
  header: NavNode[]
  footer: NavNode[]
  utility: NavNode[]
}

export interface NavContext {
  now: Date
  /** Published target by `type:id`; absent = not published. */
  resolve: (targetKey: string) => { path: string; title: string } | undefined
  /** Published entities for an auto list, any order. */
  auto: (source: string) => readonly { path: string; title: string }[]
}

const byOrder = (a: NavInput, b: NavInput) =>
  a.position - b.position || a.label.localeCompare(b.label) || a.id.localeCompare(b.id)

function visibleNow(i: NavInput, now: Date): boolean {
  if (!i.enabled) return false
  if (i.visibleFrom && now.getTime() < Date.parse(i.visibleFrom)) return false
  if (i.visibleUntil && now.getTime() >= Date.parse(i.visibleUntil)) return false
  return true
}

export function buildNavigation(items: readonly NavInput[], ctx: NavContext): NavigationSnapshot {
  const children = new Map<string, NavInput[]>()
  for (const i of items) {
    const k = `${i.location}/${i.parentId ?? ''}`
    children.set(k, [...(children.get(k) ?? []), i])
  }
  const build = (location: string, parentId: string | null, depth: number): NavNode[] => {
    if (depth > NAV_MAX_DEPTH) return []
    const out: NavNode[] = []
    for (const i of [...(children.get(`${location}/${parentId ?? ''}`) ?? [])].sort(byOrder)) {
      if (!visibleNow(i, ctx.now)) continue
      if (i.targetType === 'external') {
        if (i.externalUrl) out.push({ id: i.id, label: i.label, href: i.externalUrl, external: true })
      } else if (i.targetType === 'internal') {
        const t = i.targetKey ? ctx.resolve(i.targetKey) : undefined
        if (t) out.push({ id: i.id, label: i.label, href: t.path })
      } else {
        const kids = build(location, i.id, depth + 1)
        if (i.autoSource && depth < NAV_MAX_DEPTH) {
          const taken = new Set(kids.map((k) => k.href))
          const auto = [...ctx.auto(i.autoSource)].sort(
            (a, b) => a.title.localeCompare(b.title) || a.path.localeCompare(b.path),
          )
          for (const a of auto)
            if (!taken.has(a.path)) {
              taken.add(a.path)
              kids.push({ id: `${i.id}:${a.path}`, label: a.title, href: a.path })
            }
        }
        if (kids.length > 0) out.push({ id: i.id, label: i.label, children: kids })
      }
    }
    return out
  }
  return { header: build('header', null, 1), footer: build('footer', null, 1), utility: build('utility', null, 1) }
}
