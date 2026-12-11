import type { CollectionConfig } from 'payload'
import { describe, expect, it } from 'vitest'
import { collections } from '../../src/collections'
import { declaredFields } from '../../src/collections/definePageCollection'
import { Article } from '../../src/collections/Article'
import { CaseStudy } from '../../src/collections/CaseStudy'
import { Page } from '../../src/collections/Page'
import { Testimonial } from '../../src/collections/Testimonial'

const req = (a: unknown) => ((a as { requires?: string[] } | undefined)?.requires ?? []).join('|')
const field = (c: CollectionConfig, n: string) => declaredFields(c).find((f) => 'name' in f && f.name === n)
const acc = (c: CollectionConfig, n: string) =>
  (field(c, n) as { access?: { create?: unknown; update?: unknown } } | undefined)?.access

describe('MOD-04 schemas and write policy', () => {
  it('case study, article and page reuse definePageCollection; testimonial is not a page', () => {
    for (const c of [CaseStudy, Article, Page]) expect((c.custom as { pageLike?: boolean }).pageLike, c.slug).toBe(true)
    expect((Testimonial.custom as { pageLike?: boolean } | undefined)?.pageLike).toBeUndefined()
  })
  it('approval and permission fields are reviewer-only', () => {
    for (const [c, f] of [
      [CaseStudy, 'permissionState'],
      [Testimonial, 'approvalState'],
    ] as const)
      expect([req(acc(c, f)?.create), req(acc(c, f)?.update)], `${c.slug}.${f}`).toEqual([
        'review.content',
        'review.content',
      ])
    const results = field(CaseStudy, 'results') as { fields: CollectionConfig['fields'] }
    const approval = results.fields.find((f) => 'name' in f && f.name === 'approvalState') as {
      access: { update: unknown }
    }
    expect(req(approval.access.update)).toBe('review.content')
  })
  it('server-owned fields cannot be written through the API', () => {
    expect(req(acc(Article, 'publishedAt')?.create)).toBe('server-only')
    expect(req(acc(Page, 'isSingleton')?.update)).toBe('server-only')
  })
  it('all four are registered and audited', () => {
    for (const c of [CaseStudy, Testimonial, Article, Page]) {
      expect(collections).toContain(c)
      expect(c.hooks?.afterChange?.length, c.slug).toBeGreaterThan(0)
    }
  })
})
