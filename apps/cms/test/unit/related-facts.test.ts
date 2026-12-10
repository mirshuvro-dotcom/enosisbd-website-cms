import { describe, expect, it } from 'vitest'
import { linkIds, relatedFacts, type PoolRow } from '../../src/publish/relatedFacts'

const row = (entityType: string, entityId: string, content: Record<string, unknown> = {}): PoolRow => ({
  entityType,
  entityId,
  path: `/${entityType}/${entityId}`,
  title: entityId.toUpperCase(),
  lastmod: '2026-01-01T00:00:00.000Z',
  content,
})

describe('related facts (REL-01 glue)', () => {
  it('reads ids from typed join rows whether they are bare ids or populated objects, and ignores junk', () => {
    expect(
      linkIds(
        { industryLinks: [{ industry: 'a' }, { industry: { id: 'b' } }, { industry: null }, 'x', null] },
        'industryLinks',
        'industry',
      ),
    ).toEqual(['a', 'b'])
    expect(linkIds({}, 'industryLinks', 'industry')).toEqual([])
  })

  it('a service relates to its industries; an industry to the services that list it; an article to its own links', () => {
    const pool = [
      row('service', 's1', { industryLinks: [{ industry: 'i1' }] }),
      row('industry', 'i1'),
      row('article', 'a1', { serviceLinks: [{ service: 's1' }], industryLinks: [{ industry: 'i1' }] }),
    ]
    const asService = relatedFacts(
      { entityType: 'service', entityId: 's2', doc: { industryLinks: [{ industry: 'i1' }] } },
      pool,
    )
    expect(asService.related.subject).toEqual({ id: 's2', serviceIds: ['s2'], industryIds: ['i1'] })
    const asIndustry = relatedFacts({ entityType: 'industry', entityId: 'i1', doc: {} }, pool)
    expect(asIndustry.related.subject).toEqual({ id: 'i1', serviceIds: ['s1'], industryIds: ['i1'] })
    const industryCand = asService.related.candidates.find((c) => c.id === 'i1')
    expect(industryCand).toMatchObject({
      entityType: 'industry',
      serviceIds: ['s1'],
      industryIds: ['i1'],
      published: true,
    })
    const asArticle = relatedFacts(
      { entityType: 'article', entityId: 'a2', doc: { serviceLinks: [{ service: 's1' }], industryLinks: [] } },
      pool,
    )
    expect(asArticle.related.subject).toEqual({ id: 'a2', serviceIds: ['s1'], industryIds: [] })
    expect(asService.entities.get('s1')).toEqual({ path: '/service/s1', title: 'S1', published: true })
  })

  it('a generic page has no automatic matches (empty subject): its related sections can only show pins', () => {
    const f = relatedFacts({ entityType: 'page', entityId: 'p', doc: { serviceLinks: [{ service: 's1' }] } }, [
      row('service', 's1'),
    ])
    expect(f.related.subject).toEqual({ id: 'p', serviceIds: [], industryIds: [] })
  })
})
