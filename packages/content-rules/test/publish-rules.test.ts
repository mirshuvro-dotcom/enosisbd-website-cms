import { describe, expect, it } from 'vitest'
import { WAIVABLE_RULES, canPublish, validatePublish } from '../src'
import type { PublishFacts } from '../src'

const GATE = { primaryKeywordOwnedByOther: false, depth: 5, minDepth: 3, internalLinks: 3 }
const good: PublishFacts = {
  indexable: true,
  h1: 'Managed cloud engineering',
  metaTitle: 'Managed cloud engineering for product teams',
  metaDescription:
    'We design, build and run cloud platforms for product teams that need dependable delivery without hiring a platform team.',
  sections: [{ id: 'a', type: 'offering', primary: true }],
  route: { path: '/services/cloud' },
  approvals: { satisfied: true, missing: [], rejected: false },
  gate: GATE,
}
const rules = (f: PublishFacts) => validatePublish(f).map((x) => `${x.rule}:${x.severity}`)
const with_ = (o: Partial<PublishFacts>): PublishFacts => ({ ...good, ...o })

describe('publish validator (VAL-01): every rule has a pass and a fail case', () => {
  it('a clean page has no findings and can publish', () => {
    expect(validatePublish(good)).toEqual([])
    expect(canPublish([])).toBe(true)
  })
  it('PUB-H1-001', () => {
    expect(rules(with_({ h1: '  ' }))).toContain('PUB-H1-001:block')
    expect(rules(with_({ richTextH1Count: 1 }))).toContain('PUB-H1-001:block')
  })
  it('PUB-META-001: required when indexable, ignored for noindex, length is only a warning', () => {
    expect(rules(with_({ metaTitle: null }))).toContain('PUB-META-001:block')
    expect(rules(with_({ metaDescription: '' }))).toContain('PUB-META-001:block')
    expect(rules(with_({ indexable: false, metaTitle: null, metaDescription: null }))).toEqual([])
    const long = validatePublish(with_({ metaTitle: 'x'.repeat(80) })).find((x) => x.rule === 'PUB-META-001')
    expect(long?.severity).toBe('warn')
  })
  it('PUB-BODY-001', () => {
    expect(rules(with_({ sections: [{ id: 'a', type: 'x', primary: false }] }))).toContain('PUB-BODY-001:block')
  })
  it('PUB-TPL-001 and PUB-SEC-001 report what the preset engine and registry found', () => {
    const r = validatePublish(
      with_({
        templateIssues: [{ type: 'faq', message: 'requires faq' }],
        sectionIssues: [{ index: 2, path: 'payload.items', message: 'too few' }],
      }),
    )
    expect(r.map((x) => x.rule)).toEqual(['PUB-TPL-001', 'PUB-SEC-001'])
    expect(r[1]?.path).toBe('sections.2.payload.items')
  })
  it('PUB-ALT-001', () => {
    expect(rules(with_({ images: [{ id: 'i1', alt: '' }] }))).toContain('PUB-ALT-001:block')
    expect(
      rules(
        with_({
          images: [
            { id: 'i1', alt: 'A team at a whiteboard' },
            { id: 'i2', decorative: true },
          ],
        }),
      ),
    ).toEqual([])
  })
  it('PUB-LINK-001: unpublished targets and unsafe external URLs', () => {
    expect(rules(with_({ links: [{ path: 'l', kind: 'entity', targetPublished: false }] }))).toContain(
      'PUB-LINK-001:block',
    )
    expect(rules(with_({ links: [{ path: 'l', kind: 'external', url: 'javascript:alert(1)' }] }))).toContain(
      'PUB-LINK-001:block',
    )
    expect(
      rules(
        with_({
          links: [
            { path: 'l', kind: 'entity', targetPublished: true },
            { path: 'm', kind: 'external', url: 'https://example.com' },
          ],
        }),
      ),
    ).toEqual([])
  })
  it('PUB-ROUTE-001: bad path, no route, registry problem', () => {
    expect(rules(with_({ route: { path: '/Bad/' } }))).toContain('PUB-ROUTE-001:block')
    expect(rules(with_({ route: { path: null } }))).toContain('PUB-ROUTE-001:block')
    expect(rules(with_({ route: { path: '/ok', problem: 'collides with a live redirect' } }))).toContain(
      'PUB-ROUTE-001:block',
    )
  })
  it('PUB-APPR-001', () => {
    expect(rules(with_({ approvals: { satisfied: false, missing: ['seo'], rejected: false } }))).toContain(
      'PUB-APPR-001:block',
    )
    expect(
      validatePublish(with_({ approvals: { satisfied: false, missing: [], rejected: true } }))[0]?.message,
    ).toMatch(/rejected/)
  })
  it('PUB-PROOF-001 and -002', () => {
    expect(rules(with_({ proof: [{ id: 'p', kind: 'result', approved: false, namedUseAllowed: true }] }))).toContain(
      'PUB-PROOF-001:block',
    )
    expect(
      rules(with_({ proof: [{ id: 'p', kind: 'testimonial', approved: true, expired: true, namedUseAllowed: true }] })),
    ).toContain('PUB-PROOF-001:block')
    expect(
      rules(with_({ proof: [{ id: 'p', kind: 'testimonial', approved: true, namedUseAllowed: false }] })),
    ).toContain('PUB-PROOF-001:block')
    expect(rules(with_({ proof: [{ id: 'p', kind: 'result', approved: true, namedUseAllowed: true }] }))).toEqual([])
    expect(rules(with_({ proofRequired: true, approvedProofCount: 0 }))).toContain('PUB-PROOF-002:block')
    expect(rules(with_({ proofRequired: true, approvedProofCount: 1 }))).toEqual([])
  })
  it('PUB-EVID-001', () => {
    expect(rules(with_({ industry: { tier: 'conditional', evidenceState: 'in_validation' } }))).toContain(
      'PUB-EVID-001:block',
    )
    expect(rules(with_({ industry: { tier: 'conditional', evidenceState: 'approved' } }))).toEqual([])
    expect(rules(with_({ industry: { tier: 'core', evidenceState: 'unverified' } }))).toEqual([])
  })
  it('PUB-GATE-001: keyword, links, depth', () => {
    expect(rules(with_({ gate: { ...GATE, primaryKeywordOwnedByOther: true } }))).toContain('PUB-GATE-001:block')
    expect(rules(with_({ gate: { ...GATE, internalLinks: 1 } }))).toContain('PUB-GATE-001:block')
    expect(rules(with_({ gate: { ...GATE, depth: 1 } }))).toContain('PUB-GATE-001:block')
  })
  it('PUB-JSONLD-001', () => {
    expect(rules(with_({ jsonLd: { unapprovedFacts: ['aggregateRating'], disallowedTypes: [] } }))).toContain(
      'PUB-JSONLD-001:block',
    )
    expect(rules(with_({ jsonLd: { unapprovedFacts: [], disallowedTypes: ['Product'] } }))).toContain(
      'PUB-JSONLD-001:block',
    )
  })
  it('warnings never block: duplicates, low demand, placeholder copy, sloppy H1', () => {
    const f = with_({
      h1: 'cloud cloud engineering',
      duplicates: { titleDuplicate: true, competingIntent: true, orphan: true },
      lowDemand: { lowOrUnknownDemand: true, rationaleConfirmed: false },
      copy: [{ path: 'sections.0', text: 'Lorem ipsum' }],
    })
    const r = validatePublish(f)
    expect(r.map((x) => x.rule)).toEqual(
      expect.arrayContaining(['SEO-DUP-001', 'SEO-DUP-002', 'PUB-LOWDEMAND-001', 'PUB-COPY-001']),
    )
    expect(r.every((x) => x.severity === 'warn')).toBe(true)
    expect(canPublish(r)).toBe(true)
    expect(rules(with_({ lowDemand: { lowOrUnknownDemand: true, rationaleConfirmed: true } }))).toEqual([])
  })
})

describe('waiver model (A-03)', () => {
  const waiver = { reason: 'Reference call booked', waivedBy: 'seo-reviewer' }
  it('only proof-required and the depth part of the gate are waivable', () => {
    expect([...WAIVABLE_RULES]).toEqual(['PUB-PROOF-002', 'PUB-GATE-001'])
  })
  it('a valid waiver lets a waivable finding through', () => {
    const f = with_({ proofRequired: true, approvedProofCount: 0, waivers: [{ rule: 'PUB-PROOF-002', ...waiver }] })
    const r = validatePublish(f)
    expect(r.find((x) => x.rule === 'PUB-PROOF-002')?.waived).toBe(true)
    expect(canPublish(r)).toBe(true)
  })
  it('the gate waiver covers depth only, never keyword ownership or link count', () => {
    const f = with_({
      gate: { primaryKeywordOwnedByOther: true, depth: 1, minDepth: 3, internalLinks: 0 },
      waivers: [{ rule: 'PUB-GATE-001', ...waiver }],
    })
    const r = validatePublish(f).filter((x) => x.rule === 'PUB-GATE-001')
    expect(r.filter((x) => x.waived).map((x) => x.message)).toEqual([expect.stringMatching(/depth/)])
    expect(canPublish(validatePublish(f))).toBe(false)
  })
  it('a waiver needs a reason and a named reviewer', () => {
    const f = with_({
      proofRequired: true,
      approvedProofCount: 0,
      waivers: [{ rule: 'PUB-PROOF-002', reason: ' ', waivedBy: 'x' }],
    })
    expect(canPublish(validatePublish(f))).toBe(false)
    expect(rules(f)).toContain('WAIVER-INVALID:block')
  })
  it.each([
    'PUB-H1-001',
    'PUB-META-001',
    'PUB-ROUTE-001',
    'PUB-LINK-001',
    'PUB-APPR-001',
    'PUB-PROOF-001',
    'PUB-EVID-001',
    'PUB-SEC-001',
  ])('cannot waive %s: the finding stays blocking and the waiver is reported', (rule) => {
    const base = with_({
      h1: '',
      metaTitle: '',
      route: { path: '/Bad' },
      approvals: { satisfied: false, missing: ['content'], rejected: false },
      links: [{ path: 'l', kind: 'entity', targetPublished: false }],
      proof: [{ id: 'p', kind: 'result', approved: false, namedUseAllowed: true }],
      industry: { tier: 'validate', evidenceState: 'unverified' },
      sectionIssues: [{ path: 'p', message: 'bad' }],
      waivers: [{ rule, ...waiver }],
    })
    const r = validatePublish(base)
    expect(r.filter((x) => x.rule === rule).every((x) => !x.waived)).toBe(true)
    expect(r.some((x) => x.rule === 'WAIVER-INVALID')).toBe(true)
    expect(canPublish(r)).toBe(false)
  })
})
