/* eslint-disable @typescript-eslint/no-non-null-assertion -- fixtures index arrays known to be non-empty */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { planSeedImport, summarizePlan, type ExistingDoc, type ImportKind, type Seed } from '../src'

const root = resolve(import.meta.dirname, '../../..')
const read = (f: string): unknown => JSON.parse(readFileSync(resolve(root, 'data/seed', f), 'utf8'))
const seed: Seed = {
  categories: read('service_categories.json') as Seed['categories'],
  services: read('services.json') as Seed['services'],
  offers: read('service_offers.json') as Seed['offers'],
  industries: read('industries.json') as Seed['industries'],
}
const none: Record<ImportKind, ExistingDoc[]> = { service_category: [], service: [], service_offer: [], industry: [] }

/** Pretend everything planned has been imported, so a second plan sees it. */
const asExisting = (plan: ReturnType<typeof planSeedImport>, status = 'draft'): Record<ImportKind, ExistingDoc[]> => {
  const out: Record<ImportKind, ExistingDoc[]> = { service_category: [], service: [], service_offer: [], industry: [] }
  plan.ops.forEach((o, i) => {
    const flat: Record<string, unknown> = {}
    const walk = (v: unknown, p: string) => {
      if (v && typeof v === 'object' && !Array.isArray(v))
        for (const [k, x] of Object.entries(v)) walk(x, p ? `${p}.${k}` : k)
      else flat[p] = v
    }
    walk(o.data, '')
    out[o.kind].push({
      id: `id-${String(i)}`,
      sourceId: o.sourceId,
      slug: typeof o.data['slug'] === 'string' ? o.data['slug'] : null,
      workflowStatus: status,
      values: flat,
    })
  })
  return out
}

describe('planSeedImport on the real seed', () => {
  const plan = planSeedImport(seed, none)
  const sum = summarizePlan(seed, plan)

  it('plans every row as a create with no issues', () => {
    expect(plan.issues).toEqual([])
    expect(plan.unknown).toEqual([])
    expect(sum.counts.service_category.create).toBe(8)
    expect(sum.counts.service.create).toBe(36)
    expect(sum.counts.service_offer.create).toBe(9)
    expect(sum.counts.industry.create).toBe(20)
  })

  it('equals the Phase 0 generated dry-run report (IMP-01 acceptance)', () => {
    const md = readFileSync(resolve(root, 'docs/phase-0/generated/import-dry-run-report.md'), 'utf8')
    const n = (label: string) => Number(new RegExp(`${label}[^*]*\\*\\*(\\d+)\\*\\*`).exec(md)?.[1])
    expect(n('Service categories')).toBe(sum.counts.service_category.create)
    expect(n('Services')).toBe(sum.counts.service.create)
    expect(n('Bundled offers')).toBe(sum.counts.service_offer.create)
    expect(n('Industries')).toBe(sum.counts.industry.create)
    const tiers = /core (\d+), conditional (\d+), validate (\d+)/.exec(md)
    expect([sum.industryTiers['core'], sum.industryTiers['conditional'], sum.industryTiers['validate']]).toEqual(
      tiers?.slice(1).map(Number),
    )
    for (const { category, count } of sum.servicesPerCategory) expect(md).toContain(`- ${category}: ${String(count)}`)
    // The Phase 0 report tallies the workbook's own variant labels; the importer assigns the template by category instead (doc 12).
    expect(Object.values(sum.variants).reduce((a, b) => a + b, 0)).toBe(seed.services.length)
    expect(Object.keys(sum.variants).sort()).toEqual(['engagement', 'quickstart', 'technical'])
  })

  it('never carries a workflow status and never approves evidence', () => {
    for (const o of plan.ops) expect(o.data).not.toHaveProperty('workflowStatus')
    for (const o of plan.ops.filter((x) => x.kind === 'industry')) expect(o.data['evidenceState']).toBe('unverified')
  })

  it('services reference their category and offers their parent by source id; offers carry no slug', () => {
    const svc = plan.ops.find((o) => o.sourceId === 'SVC-01')
    expect(svc?.refs).toEqual([{ field: 'category', sourceId: 'CAT:quick-start-services' }])
    const off = plan.ops.find((o) => o.sourceId === 'OFR-01')
    expect(off?.refs).toEqual([{ field: 'parentService', sourceId: 'SVC-01' }])
    expect(off?.data).not.toHaveProperty('slug')
  })
})

describe('idempotency, drift and safety', () => {
  const first = planSeedImport(seed, none)
  it('a second run over what the first created plans only "unchanged"', () => {
    const again = planSeedImport(seed, asExisting(first))
    expect(again.ops.every((o) => o.action === 'unchanged')).toBe(true)
    expect(again.ops).toHaveLength(first.ops.length)
  })
  it('an edited draft is reported as drift and only updated on request', () => {
    const ex = asExisting(first)
    ex.service[0] = { ...ex.service[0]!, values: { ...ex.service[0]!.values, title: 'Edited by a person' } }
    const drift = planSeedImport(seed, ex).ops.find((o) => o.existingId === ex.service[0]!.id)
    expect(drift).toMatchObject({ action: 'drift', changed: ['title'] })
    const upd = planSeedImport(seed, ex, { update: true }).ops.find((o) => o.existingId === ex.service[0]!.id)
    expect(upd?.action).toBe('update')
  })
  it('a row past draft is never overwritten, even with update', () => {
    const ex = asExisting(first, 'published')
    ex.industry[0] = { ...ex.industry[0]!, values: { ...ex.industry[0]!.values, targetBuyer: 'changed' } }
    const op = planSeedImport(seed, ex, { update: true }).ops.find((o) => o.existingId === ex.industry[0]!.id)
    expect(op?.action).toBe('drift')
    expect(op?.note).toMatch(/published/)
  })
  it('unknown imported rows are reported, not deleted; slug clashes with non-imported rows are conflicts', () => {
    const ex = asExisting(first)
    ex.service.push({ id: 'x', sourceId: 'SVC-99', slug: 'gone', workflowStatus: 'draft', values: {} })
    ex.service_category[0] = { ...ex.service_category[0]!, sourceId: null }
    const p = planSeedImport(seed, ex)
    expect(p.unknown).toEqual([{ kind: 'service', sourceId: 'SVC-99', id: 'x' }])
    expect(p.ops.find((o) => o.sourceId === 'CAT:quick-start-services')?.action).toBe('conflict')
  })
  it('refuses rows that break the rules, with the reason', () => {
    const bad: Seed = {
      ...seed,
      services: [
        { ...seed.services[0]!, category: 'Nope' },
        { ...seed.services[2]!, slug: 'Bad Slug' },
      ],
      offers: [
        { source_id: 'OFR-X', name: 'x', parent: 'SVC-01', has_route: true },
        { source_id: 'OFR-Y', name: 'y', parent: 'SVC-404', has_route: false },
      ],
      industries: [{ ...seed.industries[0]!, tier: 'platinum' }],
    }
    const p = planSeedImport(bad, none)
    expect(p.issues).toHaveLength(5)
    expect(p.ops.filter((o) => o.kind !== 'service_category')).toHaveLength(0)
  })
})
