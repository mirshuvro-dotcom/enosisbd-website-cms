import { describe, expect, it } from 'vitest'
import { buildNavigation, type NavContext, type NavInput } from '../src'

const NOW = new Date('2026-06-01T12:00:00Z')
const pages: Record<string, { path: string; title: string }> = {
  'page:insights': { path: '/insights', title: 'Insights' },
  'page:about': { path: '/about', title: 'About' },
  'service_category:a': { path: '/services/a', title: 'A cat' },
}
const industries = [
  { path: '/industries/zeta', title: 'Zeta' },
  { path: '/industries/alpha', title: 'Alpha' },
]
const ctx = (o: Partial<NavContext> = {}): NavContext => ({
  now: NOW,
  resolve: (k) => pages[k],
  auto: (s) => (s === 'industries' ? industries : []),
  ...o,
})
let n = 0
const item = (o: Partial<NavInput> & { label: string }): NavInput => ({
  id: `i${String(++n).padStart(3, '0')}`,
  location: 'header',
  parentId: null,
  targetType: 'internal',
  targetKey: null,
  externalUrl: null,
  position: 0,
  enabled: true,
  visibleFrom: null,
  visibleUntil: null,
  autoSource: null,
  ...o,
})
const labels = (nodes: { label: string; children?: unknown }[]) => nodes.map((x) => x.label)

describe('buildNavigation (NVG-02)', () => {
  it('orders by position, resolves entity references to paths, keeps external links', () => {
    const nav = buildNavigation(
      [
        item({ label: 'About', targetKey: 'page:about', position: 2 }),
        item({ label: 'Insights', targetKey: 'page:insights', position: 1 }),
        item({ label: 'Site', targetType: 'external', externalUrl: 'https://example.org/', position: 3 }),
      ],
      ctx(),
    )
    expect(nav.header.map((x) => [x.label, x.href, x.external])).toEqual([
      ['Insights', '/insights', undefined],
      ['About', '/about', undefined],
      ['Site', 'https://example.org/', true],
    ])
  })

  it('T01: disabling hides only that item; the footer link to the same page is intact; re-enabling restores the same order', () => {
    const header = item({ label: 'Insights', targetKey: 'page:insights', position: 1 })
    const about = item({ label: 'About', targetKey: 'page:about', position: 2 })
    const footer = item({ label: 'Insights', targetKey: 'page:insights', location: 'footer' })
    const on = buildNavigation([header, about, footer], ctx())
    const off = buildNavigation([{ ...header, enabled: false }, about, footer], ctx())
    expect(labels(off.header)).toEqual(['About'])
    expect(off.footer).toEqual(on.footer)
    expect(buildNavigation([{ ...header, enabled: true }, about, footer], ctx())).toEqual(on)
  })

  it('a disabled parent hides its descendants in that location only; an emptied dropdown is omitted', () => {
    const g = item({ label: 'Company', targetType: 'group' })
    const kid = item({ label: 'About', targetKey: 'page:about', parentId: g.id })
    const footerG = item({ label: 'Company', targetType: 'group', location: 'footer' })
    const footerKid = item({ label: 'About', targetKey: 'page:about', parentId: footerG.id, location: 'footer' })
    const all = [g, kid, footerG, footerKid]
    expect(buildNavigation(all, ctx()).header[0]?.children).toHaveLength(1)
    const offParent = buildNavigation([{ ...g, enabled: false }, kid, footerG, footerKid], ctx())
    expect(offParent.header).toEqual([])
    expect(offParent.footer).toHaveLength(1)
    const offKid = buildNavigation([g, { ...kid, enabled: false }, footerG, footerKid], ctx())
    expect(offKid.header).toEqual([]) // empty dropdown omitted
  })

  it('drops internal items whose target is not published (never a dead link)', () => {
    const nav = buildNavigation(
      [item({ label: 'Gone', targetKey: 'page:draft-only' }), item({ label: 'About', targetKey: 'page:about' })],
      ctx(),
    )
    expect(labels(nav.header)).toEqual(['About'])
  })

  it('honours the schedule window', () => {
    const base = { label: 'Promo', targetKey: 'page:about' }
    const at = (o: Partial<NavInput>) => labels(buildNavigation([item({ ...base, ...o })], ctx()).header)
    expect(at({ visibleFrom: '2026-06-02T00:00:00Z' })).toEqual([])
    expect(at({ visibleFrom: '2026-06-01T12:00:00Z' })).toEqual(['Promo'])
    expect(at({ visibleUntil: '2026-06-01T12:00:00Z' })).toEqual([])
    expect(at({ visibleUntil: '2026-06-01T12:00:01Z' })).toEqual(['Promo'])
  })

  it('auto lists: published entities sorted by title, explicit children first, de-duplicated by path; an empty auto list omits the group', () => {
    const g = item({ label: 'Industries', targetType: 'group', autoSource: 'industries' })
    const explicit = item({ label: 'Featured', targetKey: 'x:y', parentId: g.id })
    const nav = buildNavigation(
      [g, explicit],
      ctx({ resolve: (k) => (k === 'x:y' ? { path: '/industries/zeta', title: 'Zeta' } : pages[k]) }),
    )
    expect(nav.header[0]?.children?.map((c) => [c.label, c.href])).toEqual([
      ['Featured', '/industries/zeta'],
      ['Alpha', '/industries/alpha'],
    ])
    const none = item({ label: 'Services', targetType: 'group', autoSource: 'service_categories' })
    expect(buildNavigation([none], ctx()).header).toEqual([])
  })

  it('ties are deterministic and the result does not depend on input order', () => {
    const a = item({ label: 'B', targetKey: 'page:about' })
    const b = item({ label: 'A', targetKey: 'page:insights' })
    expect(buildNavigation([a, b], ctx())).toEqual(buildNavigation([b, a], ctx()))
    expect(labels(buildNavigation([a, b], ctx()).header)).toEqual(['A', 'B'])
  })

  it('never emits more than the allowed depth', () => {
    const g1 = item({ label: 'g1', targetType: 'group' })
    const g2 = item({ label: 'g2', targetType: 'group', parentId: g1.id })
    const g3 = item({ label: 'g3', targetType: 'group', parentId: g2.id })
    const g4 = item({ label: 'g4', targetType: 'group', parentId: g3.id })
    const leaf = item({ label: 'deep', targetKey: 'page:about', parentId: g4.id })
    expect(buildNavigation([g1, g2, g3, g4, leaf], ctx()).header).toEqual([])
  })
})
