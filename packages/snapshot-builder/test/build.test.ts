import { describe, expect, it } from 'vitest'
import { SECTIONS } from '@enosis/sections'
import { SnapshotError, buildPageSnapshot } from '../src'
import type { BuildContext, EntityRef, PageInput, StoredSection } from '../src'

const fx = (type: string, k = 'typical') => SECTIONS.get(type)?.fixtures[k]
const sec = (id: string, type: string, position: number, o: Partial<StoredSection> = {}): StoredSection => ({
  id,
  type,
  schemaVersion: 1,
  position,
  enabled: true,
  variant: SECTIONS.get(type)?.variants[0],
  payload: fx(type),
  ...o,
})
const page = (sections: StoredSection[]): PageInput => ({
  entityType: 'industry',
  entityId: 'e1',
  path: '/industries/fintech',
  template: { key: 'industry-detail' },
  h1: 'Fintech engineering',
  summary: 'Delivery for regulated teams.',
  seo: { title: 'Fintech', description: 'Desc', indexPolicy: 'index' },
  sections,
})
const ents = (m: Record<string, EntityRef>) => new Map(Object.entries(m))
const ctx = (o: Partial<BuildContext> = {}): BuildContext => ({
  registry: SECTIONS,
  now: new Date('2026-06-01T00:00:00Z'),
  siteUrl: 'https://www.example.test/',
  toc: true,
  entities: ents({}),
  sharedBlocks: new Map(),
  ...o,
})
const deepFreeze = <T>(o: T): T => {
  if (o && typeof o === 'object') {
    Object.freeze(o)
    for (const v of Object.values(o)) deepFreeze(v)
  }
  return o
}
const base = () => [sec('s1', 'direct_summary', 0), sec('s2', 'challenges', 1), sec('s3', 'use_cases', 2)]

describe('snapshot builder (PUB-01)', () => {
  it('builds sections in order with anchors, schema version, variant and validated data', () => {
    const { snapshot } = buildPageSnapshot(page(base()), ctx())
    expect(snapshot.sections.map((s) => [s.id, s.type, s.anchor])).toEqual([
      ['s1', 'direct_summary', 'direct-summary'],
      ['s2', 'challenges', 'challenges'],
      ['s3', 'use_cases', 'use-cases'],
    ])
    expect(snapshot.seo).toMatchObject({
      canonical: 'https://www.example.test/industries/fintech',
      robots: 'index,follow',
    })
    expect(snapshot.toc.map((t) => t.anchor)).toEqual(['direct-summary', 'challenges', 'use-cases'])
  })
  it('T02: a disabled section is absent from sections, TOC, JSON-LD inputs and related', () => {
    const s = [...base(), sec('r1', 'direct_summary', 3, { enabled: false })]
    const { snapshot } = buildPageSnapshot(page(s), ctx())
    const all = JSON.stringify(snapshot)
    expect(all).not.toContain('"r1"')
    expect(snapshot.jsonLdInputs.sections.map((x) => x.id)).not.toContain('r1')
  })
  it('a section outside its visibility window is absent everywhere; inside it, present', () => {
    const future = sec('f', 'offering', 3, { visibleFrom: '2026-07-01T00:00:00Z' })
    const past = sec('p', 'approach', 4, { visibleUntil: '2026-05-01T00:00:00Z' })
    const open = sec('o', 'deliverables', 5, {
      visibleFrom: '2026-05-01T00:00:00Z',
      visibleUntil: '2026-07-01T00:00:00.000Z',
    })
    const { snapshot } = buildPageSnapshot(page([...base(), future, past, open]), ctx())
    const ids = snapshot.sections.map((s) => s.id)
    expect(ids).toContain('o')
    expect(ids).not.toContain('f')
    expect(ids).not.toContain('p')
    expect(snapshot.toc.map((t) => t.label)).not.toContain('What we offer')
    expect(snapshot.jsonLdInputs.sections.map((s) => s.id)).toEqual(ids)
  })
  it('a disabled invalid draft section does not block publication, an enabled invalid one does', () => {
    const bad = sec('bad', 'outcomes', 3, { payload: { items: [] }, enabled: false })
    expect(() => buildPageSnapshot(page([...base(), bad]), ctx())).not.toThrow()
    const err = (() => {
      try {
        buildPageSnapshot(page([...base(), { ...bad, enabled: true }]), ctx())
      } catch (e) {
        return e
      }
    })()
    expect(err).toBeInstanceOf(SnapshotError)
    expect((err as SnapshotError).issues[0]?.sectionId).toBe('bad')
  })
  it('no TOC when the template does not allow it; sections without a label never appear', () => {
    expect(buildPageSnapshot(page(base()), ctx({ toc: false })).snapshot.toc).toEqual([])
  })
  it('resolves entity references to published routes only and reports the rest', () => {
    const u = sec('u', 'use_cases', 3, {
      payload: {
        items: [
          { title: 'a', text: 'a', serviceRef: 'svc-pub' },
          { title: 'b', text: 'b', serviceRef: 'svc-draft' },
          { title: 'c', text: 'c', serviceRef: 'svc-missing' },
        ],
      },
    })
    const r = buildPageSnapshot(
      page([sec('s1', 'direct_summary', 0), sec('s2', 'challenges', 1), u]),
      ctx({
        entities: ents({
          'svc-pub': { path: '/services/a', title: 'A', published: true },
          'svc-draft': { path: '/services/b', title: 'B', published: false },
        }),
      }),
    )
    expect(r.snapshot.links).toEqual({ 'svc-pub': { path: '/services/a', title: 'A' } })
    expect(r.unresolved).toEqual([
      { sectionId: 'u', entityId: 'svc-draft' },
      { sectionId: 'u', entityId: 'svc-missing' },
    ])
  })
  it('hero and CTA targets resolve to published routes only; a draft or missing target is reported, never linked', () => {
    const hero = sec('h', 'hero', 0, {
      payload: {
        lede: 'L',
        primary: { label: 'Talk', targetRef: 'contact' },
        secondary: { label: 'More', targetRef: 'draft-page' },
      },
    })
    const close = sec('c', 'cta_block', 1, {
      payload: { headline: 'Close', cta: { label: 'Contact', targetRef: 'contact' } },
    })
    const r = buildPageSnapshot(
      page([hero, close]),
      ctx({
        entities: ents({
          contact: { path: '/contact', title: 'Contact', published: true },
          'draft-page': { path: '/draft', title: 'Draft', published: false },
        }),
      }),
    )
    expect(r.snapshot.links).toEqual({ contact: { path: '/contact', title: 'Contact' } })
    expect(r.unresolved).toEqual([{ sectionId: 'h', entityId: 'draft-page' }])
    expect(r.snapshot.sections.map((x) => x.type)).toEqual(['hero', 'cta_block'])
  })
  it('links inside rich text resolve like any other reference: published targets become links, a draft one is reported', () => {
    const body = sec('rt', 'rich_text', 0, {
      payload: { blocks: [{ kind: 'paragraph', text: 'See [one](ref:pub) and [two](ref:draft).' }] },
    })
    const r = buildPageSnapshot(
      page([body]),
      ctx({
        entities: ents({
          pub: { path: '/a', title: 'A', published: true },
          draft: { path: '/b', title: 'B', published: false },
        }),
      }),
    )
    expect(r.snapshot.links).toEqual({ pub: { path: '/a', title: 'A' } })
    expect(r.unresolved).toEqual([{ sectionId: 'rt', entityId: 'draft' }])
  })
  it('testimonial copies the approved quote into the snapshot; one that is not showable blocks the publish', () => {
    const t = sec('t', 'testimonial', 0, { payload: { testimonialRef: 'q1' } })
    const q = { quote: 'Good work.', attribution: 'A. Client, CTO', source: 'Email 2026-01-05' }
    const r = buildPageSnapshot(page([t]), ctx({ testimonials: new Map([['q1', q]]) }))
    expect(r.snapshot.sections[0]?.data).toEqual({ testimonialRef: 'q1', ...q, approvalState: 'approved' })
    expect(() => buildPageSnapshot(page([t]), ctx())).toThrow(/cannot be shown/)
  })
  it('team_grid copies name, role and verified credentials; a missing author blocks', () => {
    const g = sec('g', 'team_grid', 0, { payload: { people: [{ authorRef: 'a1' }] } })
    const p = { name: 'Ada', roleTitle: 'CTO', credentials: [{ title: 'PMP', issuer: 'PMI' }] }
    const r = buildPageSnapshot(page([g]), ctx({ people: new Map([['a1', p]]) }))
    expect(r.snapshot.sections[0]?.data).toEqual({ people: [{ authorRef: 'a1', ...p }] })
    expect(() => buildPageSnapshot(page([g]), ctx())).toThrow(/not found: a1/)
  })
  it('proof_strip and outcomes copy approved case results; a result that cannot be shown blocks', () => {
    const r = { statement: 'Cut cost 30%', metricValue: '30', metricUnit: '%', source: 'Report 2026' }
    const results = new Map([['r1', r]])
    const strip = sec('p', 'proof_strip', 0, { payload: { items: [{ resultRef: 'r1' }] } })
    const out = buildPageSnapshot(page([strip]), ctx({ results }))
    expect(out.snapshot.sections[0]?.data).toEqual({
      items: [{ resultRef: 'r1', proof: { ...r, approvalState: 'approved' } }],
    })
    expect(() => buildPageSnapshot(page([strip]), ctx())).toThrow(/Result cannot be shown: r1/)
    const outc = sec('o', 'outcomes', 0, {
      payload: {
        items: [
          { statement: 'Faster releases', proofRef: 'r1' },
          { statement: 'Fewer incidents' },
          { statement: 'Lower cost' },
        ],
      },
    })
    const o = buildPageSnapshot(page([outc]), ctx({ results }))
    expect(o.unresolved).toEqual([])
    expect(
      (o.snapshot.sections[0]?.data as { items: { proof?: unknown }[] }).items.map((i) => i.proof !== undefined),
    ).toEqual([true, false, false])
  })
  it('offer_variants lists the service offers in order with summary overrides; no offers omits the section', () => {
    const v = sec('v', 'offer_variants', 0, {
      payload: { intro: 'Pick one.', overrides: [{ offerRef: 'o2', summary: 'Custom.' }] },
    })
    const offers = [
      { id: 'o1', name: 'Audit', summary: 'A review.', engagementNote: 'Fixed scope' },
      { id: 'o2', name: 'Build', summary: 'Original.' },
    ]
    const r = buildPageSnapshot(page([v]), ctx({ offers }))
    expect(r.snapshot.sections[0]?.data).toEqual({
      intro: 'Pick one.',
      offers: [offers[0], { id: 'o2', name: 'Build', summary: 'Custom.' }],
    })
    expect(buildPageSnapshot(page([v]), ctx()).snapshot.sections).toHaveLength(0)
    expect(buildPageSnapshot(page([v]), ctx({ offers: [] })).snapshot.sections).toHaveLength(0)
  })
  it('media_text copies the image descriptors; a missing or non-image media blocks', () => {
    const m = sec('m', 'media_text', 0, { payload: { mediaRef: 'm1', text: 'Body.' } })
    const media = new Map([['m1', { alt: 'Team at work', decorative: false, kind: 'webp', width: 1200, height: 800 }]])
    const r = buildPageSnapshot(page([m]), ctx({ media }))
    expect(r.snapshot.sections[0]?.data).toEqual({ mediaRef: 'm1', text: 'Body.', media: media.get('m1') })
    expect(() => buildPageSnapshot(page([m]), ctx())).toThrow(/Image m1 cannot be shown/)
  })
  it('entity_cards lists published entities of one kind: pins first, then by title; grouped by category; empty is omitted', () => {
    const cand = (id: string, group?: string) => ({
      id,
      entityType: 'service',
      published: true,
      serviceIds: [],
      industryIds: [],
      priority: 0,
      updatedAt: null,
      ...(group ? { group } : {}),
    })
    const e = (id: string, title: string) => [id, { path: `/${id}`, title, published: true }] as const
    const entities = new Map([
      e('s1', 'Cloud'),
      e('s2', 'Apps'),
      e('s3', 'Data'),
      e('c1', 'Platform'),
      e('c2', 'Product'),
    ])
    const related = {
      subject: { id: 'hub', serviceIds: [], industryIds: [] },
      candidates: [cand('s1', 'c2'), cand('s2', 'c1'), cand('s3', 'c1')],
    }
    const list = sec('l', 'entity_cards', 0, { payload: { source: 'service', pinned: [{ targetRef: 's3' }] } })
    const r = buildPageSnapshot(page([list]), ctx({ entities, related }))
    expect((r.snapshot.sections[0]?.data as { items: { id: string }[] }).items.map((i) => i.id)).toEqual([
      's3',
      's2',
      's1',
    ])
    const grouped = sec('l', 'entity_cards', 0, { variant: 'grouped', payload: { source: 'service' } })
    const g = buildPageSnapshot(page([grouped]), ctx({ entities, related }))
    expect(
      (g.snapshot.sections[0]?.data as { groups: { title: string; items: { id: string }[] }[] }).groups.map((x) => [
        x.title,
        x.items.map((i) => i.id),
      ]),
    ).toEqual([
      ['Platform', ['s2', 's3']],
      ['Product', ['s1']],
    ])
    const own = sec('l', 'entity_cards', 0, { payload: { source: 'service', scope: 'own_category' } })
    const hub = { ...related, subject: { ...related.subject, id: 'c1' } }
    expect(
      (buildPageSnapshot(page([own]), ctx({ entities, related: hub })).snapshot.sections[0]?.data as { items: { id: string }[] }).items.map((i) => i.id),
    ).toEqual(['s2', 's3']) // prettier-ignore
    expect(buildPageSnapshot(page([own]), ctx({ entities, related })).snapshot.sections).toHaveLength(0) // not a category page: nothing of its own
    const none = sec('l', 'entity_cards', 0, { payload: { source: 'industry' } })
    expect(buildPageSnapshot(page([none]), ctx({ entities, related })).snapshot.sections).toHaveLength(0)
    const bad = sec('l', 'entity_cards', 0, { variant: 'grouped', payload: { source: 'industry' } })
    expect(() => buildPageSnapshot(page([bad]), ctx({ entities, related }))).toThrow(/services only/)
  })
  it('contact_details with nothing of its own needs contact details in site settings; with either it builds', () => {
    const c = sec('c', 'contact_details', 0, { payload: {} })
    expect(() => buildPageSnapshot(page([c]), ctx())).toThrow(/No contact route/)
    expect(buildPageSnapshot(page([c]), ctx({ contacts: { phone: '+1 555' } })).snapshot.sections).toHaveLength(1)
    const own = sec('c', 'contact_details', 0, { payload: { email: 'a@example.test' } })
    expect(buildPageSnapshot(page([own]), ctx()).snapshot.sections).toHaveLength(1)
  })
  it('references of a hidden section are not resolved at all', () => {
    const u = sec('u', 'use_cases', 3, { enabled: false })
    const r = buildPageSnapshot(
      page([...base().slice(0, 2), u]),
      ctx({ entities: ents({ s1: { path: '/x', title: 'X', published: true } }) }),
    )
    expect(r.unresolved).toEqual([])
    expect(r.snapshot.links).toEqual({})
  })
  it('uses a shared block, applying only declared overrides, and fails when it is missing or of another type', () => {
    const shared = new Map([['sb', { type: 'challenges', payload: fx('challenges') }]])
    const s = sec('s2', 'challenges', 1, { payload: undefined, sharedBlockId: 'sb' })
    const { snapshot } = buildPageSnapshot(
      page([base()[0] as StoredSection, s, base()[2] as StoredSection]),
      ctx({ sharedBlocks: shared }),
    )
    expect(snapshot.sections[1]?.data).toEqual(SECTIONS.get('challenges')?.schema.parse(fx('challenges')))
    expect(() => buildPageSnapshot(page([s]), ctx())).toThrow(SnapshotError)
    expect(() =>
      buildPageSnapshot(page([s]), ctx({ sharedBlocks: new Map([['sb', { type: 'offering', payload: {} }]]) })),
    ).toThrow(/not a challenges/)
  })
  it('assigns unique default anchors and keeps explicit ones', () => {
    const { snapshot } = buildPageSnapshot(
      page([
        sec('a', 'direct_summary', 0, { anchor: 'intro' }),
        sec('b', 'challenges', 1, { anchor: 'direct-summary' }),
        sec('c', 'use_cases', 2),
      ]),
      ctx(),
    )
    expect(snapshot.sections.map((s) => s.anchor)).toEqual(['intro', 'direct-summary', 'use-cases'])
  })
  it('noindex pages emit noindex robots and honour a canonical override', () => {
    const p = {
      ...page(base()),
      seo: {
        title: 't',
        description: 'd',
        indexPolicy: 'noindex' as const,
        canonical: 'https://www.example.test/other',
      },
    }
    expect(buildPageSnapshot(p, ctx()).snapshot.seo).toMatchObject({
      robots: 'noindex,follow',
      canonical: 'https://www.example.test/other',
    })
  })
  it('is deterministic and never mutates its input', () => {
    const p = deepFreeze(page(base()))
    const c = ctx()
    expect(JSON.stringify(buildPageSnapshot(p, c))).toBe(JSON.stringify(buildPageSnapshot(p, c)))
    const shuffled = page([...base()].reverse())
    expect(buildPageSnapshot(shuffled, c).snapshot.sections.map((s) => s.id)).toEqual(['s1', 's2', 's3']) // order by position, not array order
  })
  describe('related sections (REL-01 in PUB-01)', () => {
    const cand = (id: string, entityType: string, o: { s?: string[]; i?: string[]; at?: string } = {}) => ({
      id,
      entityType,
      published: true,
      serviceIds: o.s ?? [],
      industryIds: o.i ?? [],
      priority: 0,
      updatedAt: o.at ?? '2026-01-01',
    })
    const rel = (type: string, payload: unknown, enabled = true) =>
      sec('rs', type, 3, { enabled, variant: SECTIONS.get(type)?.variants[0], payload })
    const pool = ents({
      a: { path: '/services/a', title: 'A', published: true },
      b: { path: '/services/b', title: 'B', published: false },
      c: { path: '/services/c', title: 'C', published: true },
      i1: { path: '/industries/i1', title: 'I1', published: true },
      art: { path: '/insights/art', title: 'Art', published: true },
      cs: { path: '/case-studies/cs', title: 'CS', published: true },
    })
    const related = {
      subject: { id: 'e1', serviceIds: ['x'], industryIds: ['ind'] },
      candidates: [
        cand('a', 'service', { s: ['x'] }),
        cand('b', 'service', { s: ['x'] }), // not published (entity map)
        cand('c', 'service', { s: ['y'] }), // shares nothing: never filler
        cand('i1', 'industry', { i: ['ind'] }),
        cand('art', 'article', { s: ['x'] }),
        cand('cs', 'case_study', { s: ['x'] }),
      ],
    }
    const build = (section: StoredSection, c: Partial<BuildContext> = {}) =>
      buildPageSnapshot(page([...base(), section]), ctx({ entities: pool, related, ...c })).snapshot
    it('each related section shows only its own kind of entity, from published candidates, and never filler', () => {
      expect(build(rel('related_services', {})).related['rs']?.items.map((i) => i.id)).toEqual(['a'])
      expect(build(rel('related_industries', {})).related['rs']?.items.map((i) => i.id)).toEqual(['i1'])
      expect(build(rel('related_insights', {})).related['rs']?.items.map((i) => i.id)).toEqual(['art'])
      expect(build(rel('case_cards', {})).related['rs']?.items.map((i) => i.id)).toEqual(['cs'])
    })
    it('pins come first, a pin that is not published is dropped without blocking, and the editor link text wins', () => {
      const snap = build(
        rel('related_services', { pinned: [{ targetRef: 'c', linkText: 'See C' }, { targetRef: 'b' }] }),
      )
      expect(snap.related['rs']?.items).toEqual([
        { id: 'c', reason: 'pinned', path: '/services/c', title: 'See C' },
        { id: 'a', reason: 'auto', path: '/services/a', title: 'A' },
      ])
      expect(
        buildPageSnapshot(
          page([...base(), rel('related_services', { pinned: [{ targetRef: 'b' }] })]),
          ctx({ entities: pool, related }),
        ).unresolved.filter((u) => u.sectionId === 'rs'),
      ).toEqual([])
    })
    it('a section with nothing to show is omitted from sections, TOC and related; a hidden one is never built', () => {
      const empty = build(rel('related_services', {}), { related: { ...related, candidates: [] } })
      expect(empty.sections.map((x) => x.type)).not.toContain('related_services')
      expect(empty.related).toEqual({})
      const noContext = buildPageSnapshot(
        page([...base(), rel('related_industries', {})]),
        ctx({ entities: pool }),
      ).snapshot
      expect(noContext.sections.map((x) => x.type)).not.toContain('related_industries')
      expect(build(rel('related_services', {}), {}).sections.map((x) => x.type)).toContain('related_services')
      expect(build(rel('related_services', {}, false)).related).toEqual({})
    })
    it('the cap is per type (6, 6, 3)', () => {
      const many = Array.from({ length: 8 }, (_, n) => `m${String(n)}`)
      const ents8 = ents(Object.fromEntries(many.map((id) => [id, { path: `/${id}`, title: id, published: true }])))
      const rel8 = { subject: related.subject, candidates: many.map((id) => cand(id, 'article', { s: ['x'] })) }
      const relS = { subject: related.subject, candidates: many.map((id) => cand(id, 'service', { s: ['x'] })) }
      expect(build(rel('related_insights', {}), { entities: ents8, related: rel8 }).related['rs']?.items).toHaveLength(
        3,
      )
      expect(build(rel('related_services', {}), { entities: ents8, related: relS }).related['rs']?.items).toHaveLength(
        6,
      )
    })
  })
})
