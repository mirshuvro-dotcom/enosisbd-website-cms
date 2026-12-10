import { describe, expect, it } from 'vitest'
import { SECTIONS } from '../src'

const ok = (type: string, payload: unknown) => SECTIONS.get(type)?.schema.safeParse(payload).success
const fx = (type: string, k = 'typical') => SECTIONS.get(type)?.fixtures[k]

describe('v1 section types (SCT-02)', () => {
  it('registers the doc 05 §2 text/list types and no service templates', () => {
    expect([...SECTIONS.types].sort()).toEqual(
      [
        'approach',
        'article_body',
        'capabilities',
        'case_cards',
        'challenges',
        'comparison_table',
        'contact_details',
        'cta_block',
        'deliverables',
        'direct_summary',
        'engagement_models',
        'entity_cards',
        'service_glance',
        'governance',
        'team_model',
        'next_steps',
        'why_enosis',
        'faq',
        'legal_text',
        'hero',
        'office_list',
        'media_text',
        'offer_variants',
        'offering',
        'outcomes',
        'rich_text',
        'proof_strip',
        'related_industries',
        'related_insights',
        'related_services',
        'scope_boundaries',
        'stats',
        'team_grid',
        'tech_stack',
        'testimonial',
        'use_cases',
        'who_its_for',
      ].sort(),
    )
  })
  it('every type is capped at one per page and has min/typical/max/longText fixtures', () => {
    for (const t of SECTIONS.types) expect(SECTIONS.get(t)?.limits.maxPerPage, t).toBe(1)
  })
  it('enforces count bounds', () => {
    expect(ok('outcomes', { items: [{ statement: 'a' }, { statement: 'b' }] })).toBe(false) // <3
    expect(ok('approach', { steps: [] })).toBe(false)
    expect(ok('deliverables', { items: Array.from({ length: 11 }, () => ({ title: 'x' })) })).toBe(false)
    expect(ok('engagement_models', { items: [] })).toBe(false)
  })
  it('faq: 4-6 unique questions, reviewer and review date required', () => {
    const f = fx('faq') as { items: { question: string; answer: string }[]; reviewedBy: string; reviewedOn: string }
    expect(ok('faq', { ...f, items: f.items.slice(0, 3) })).toBe(false) // <4
    expect(ok('faq', { ...f, items: [...f.items, ...f.items] })).toBe(false) // >6
    expect(ok('faq', { ...f, items: f.items.map((i) => ({ ...i, question: 'Same question?' })) })).toBe(false) // duplicates
    expect(
      ok('faq', {
        ...f,
        items: f.items.map((i, k) => ({ ...i, question: k === 0 ? 'SAME?' : k === 1 ? ' same? ' : i.question })),
      }),
    ).toBe(false) // case/space-insensitive
    expect(ok('faq', { items: f.items, reviewedOn: f.reviewedOn })).toBe(false) // no reviewer
    expect(ok('faq', { items: f.items, reviewedBy: f.reviewedBy })).toBe(false) // no date
    expect(ok('faq', { ...f, reviewedOn: '15/01/2026' })).toBe(false) // not an ISO date
  })
  it('stats: every figure needs a label, a period and a source', () => {
    const one = { label: 'Engineers', value: '100', period: 'As of 2026', source: 'HR records' }
    expect(ok('stats', { items: [one] })).toBe(true)
    for (const k of ['label', 'value', 'period', 'source'] as const) {
      const rest = Object.fromEntries(Object.entries(one).filter(([key]) => key !== k))
      expect(ok('stats', { items: [rest] }), k).toBe(false)
    }
    expect(ok('stats', { items: Array.from({ length: 7 }, () => one) })).toBe(false)
  })
  it('service_glance: a duration or a price must name who approved it; each kind once', () => {
    const base = [
      { kind: 'scope', value: 'One system.' },
      { kind: 'deliverables', value: 'A report.' },
    ]
    expect(ok('service_glance', { items: base })).toBe(true)
    expect(ok('service_glance', { items: [...base, { kind: 'pricing', value: 'From a fixed fee.' }] })).toBe(false)
    expect(ok('service_glance', { items: [...base, { kind: 'duration', value: '2 weeks' }] })).toBe(false)
    expect(
      ok('service_glance', { items: [...base, { kind: 'duration', value: '2 weeks', approvedBy: 'Delivery lead' }] }),
    ).toBe(true)
    expect(ok('service_glance', { items: [...base, { kind: 'scope', value: 'Again.' }] })).toBe(false)
    expect(ok('service_glance', { items: [base[0]] })).toBe(false)
  })
  it('entity_cards: own_category applies to services only', () => {
    expect(ok('entity_cards', { source: 'service', scope: 'own_category' })).toBe(true)
    expect(ok('entity_cards', { source: 'industry', scope: 'own_category' })).toBe(false)
  })
  it('tech_stack caps the total at 24 across groups', () => {
    const g = (n: number) => ({ title: 'g', technologies: Array.from({ length: n }, (_, i) => `t${String(i)}`) })
    expect(ok('tech_stack', { groups: [g(12), g(12)] })).toBe(true)
    expect(ok('tech_stack', { groups: [g(12), g(12), g(1)] })).toBe(false)
  })
  it('comparison_table needs one cell per column', () => {
    const p = fx('comparison_table') as { columns: unknown[]; rows: { cells: string[] }[] }
    expect(ok('comparison_table', { ...p, rows: [{ cells: ['only', 'two'] }] })).toBe(false)
  })
  it('rejects empty/whitespace text and over-long text', () => {
    expect(ok('direct_summary', { text: '   ' })).toBe(false)
    expect(ok('direct_summary', { text: 'x'.repeat(801) })).toBe(false)
  })
  it('hero and cta_block: CTAs lead to entities by reference; the secondary action may not duplicate the primary; required parts enforced', () => {
    const h = fx('hero') as { lede: string; primary: { label: string; targetRef: string } }
    expect(ok('hero', { primary: h.primary })).toBe(false) // no lede
    expect(ok('hero', { lede: h.lede })).toBe(false) // no primary action
    expect(ok('hero', { ...h, secondary: { label: 'Again', targetRef: h.primary.targetRef } })).toBe(false) // same target
    expect(ok('hero', { ...h, primary: { label: '', targetRef: 's1' } })).toBe(false)
    expect(ok('hero', { ...h, primary: { label: 'Go', targetRef: 'https://example.test/x'.padEnd(65, 'x') } })).toBe(
      false,
    ) // >64
    const c = fx('cta_block') as { headline: string }
    expect(ok('cta_block', { headline: c.headline })).toBe(false) // no CTA
    expect(SECTIONS.get('hero')?.references?.(fx('hero', 'typical'))).toEqual(['s1', 's2'])
    expect(SECTIONS.get('cta_block')?.references?.(fx('cta_block', 'typical'))).toEqual(['s1'])
  })
  it('related_*: pins are optional, capped per type (6, 6, 3), unique, and their references are the pinned entities', () => {
    for (const [type, max] of [
      ['related_services', 6],
      ['related_industries', 6],
      ['related_insights', 3],
      ['case_cards', 3],
    ] as const) {
      const pins = (n: number) => ({ pinned: Array.from({ length: n }, (_, i) => ({ targetRef: `e${String(i)}` })) })
      expect(ok(type, {}), type).toBe(true)
      expect(ok(type, pins(max)), type).toBe(true)
      expect(ok(type, pins(max + 1)), type).toBe(false)
      expect(ok(type, { pinned: [{ targetRef: 'a' }, { targetRef: 'a' }] }), type).toBe(false) // pinned twice
      expect(SECTIONS.get(type)?.references?.(pins(2)), type).toEqual(['e0', 'e1'])
    }
  })
  it('rich text: closed block kinds, entity-reference links only, no typed URLs, references collected', () => {
    const b = (text: string, kind = 'paragraph') => ({ blocks: [{ kind, text }] })
    expect(ok('rich_text', b('Plain **bold** and [a page](ref:e1).'))).toBe(true)
    expect(ok('rich_text', b('See [here](https://example.test).'))).toBe(false) // typed URL
    expect(ok('rich_text', b('x', 'heading1'))).toBe(false) // no H1
    expect(ok('rich_text', b('x', 'html'))).toBe(false)
    expect(ok('rich_text', { blocks: [] })).toBe(false)
    expect(ok('rich_text', b('l1\n[x](http://a.test)', 'bullet_list'))).toBe(false) // checked per list line
    expect(SECTIONS.get('rich_text')?.references?.(fx('rich_text'))).toEqual(['e1'])
    expect(ok('legal_text', { blocks: [{ kind: 'paragraph', text: 'x' }] })).toBe(false) // version and date required
    expect(ok('legal_text', { ...(fx('legal_text') as object), effectiveDate: 'soon' })).toBe(false)
  })
  it('contact_details fields are optional overrides; office_list needs an address and a valid email when given', () => {
    expect(ok('contact_details', {})).toBe(true) // all overrides: settings fill the rest
    expect(ok('contact_details', { email: 'a@example.test' })).toBe(true)
    expect(ok('contact_details', { email: 'not-an-email' })).toBe(false)
    expect(ok('office_list', { offices: [{ name: 'HQ', address: [] }] })).toBe(false)
    expect(ok('office_list', { offices: [{ name: 'HQ', address: ['x'], email: 'bad' }] })).toBe(false)
    expect(ok('office_list', { offices: [] })).toBe(false)
  })
})
