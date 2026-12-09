import { describe, expect, it } from 'vitest'
import { collections } from '../../src/collections'
import { referenceFields } from '../../src/impact/references'

const refs = referenceFields(collections)
const has = (owner: string, path: string, target: string) =>
  refs.some((r) => r.owner === owner && r.path === path && r.target === target)

describe('impact reference map (MOD-05)', () => {
  it('derives every relationship from the collection configs, including array rows', () => {
    expect(has('service', 'category', 'service_category')).toBe(true)
    expect(has('service', 'industryLinks.industry', 'industry')).toBe(true)
    expect(has('case_study', 'serviceLinks.service', 'service')).toBe(true)
    expect(has('article', 'caseLinks.caseStudy', 'case_study')).toBe(true)
    expect(has('article', 'author', 'author')).toBe(true)
    expect(has('testimonial', 'client', 'client')).toBe(true)
    expect(has('service_offer', 'parentService', 'service')).toBe(true)
  })
  it('covers all eight typed join tables of the reference schema', () => {
    const joins = refs.filter((r) => r.path.includes('Links.'))
    expect(joins.map((r) => `${r.owner}.${r.path}`).sort()).toEqual([
      'article.caseLinks.caseStudy',
      'article.industryLinks.industry',
      'article.serviceLinks.service',
      'case_study.industryLinks.industry',
      'case_study.serviceLinks.service',
      'case_study.technologyLinks.technology',
      'service.industryLinks.industry',
      'service.technologyLinks.technology',
    ])
  })
  it('every target is a registered collection', () => {
    const slugs = new Set(collections.map((c) => c.slug))
    for (const r of refs) expect(slugs.has(r.target), `${r.owner}.${r.path} -> ${r.target}`).toBe(true)
  })
})
