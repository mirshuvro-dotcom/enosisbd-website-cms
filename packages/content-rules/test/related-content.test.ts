import { describe, expect, it } from 'vitest'
import { relatedContent, type RelatedCandidate } from '../src/related-content'

const c = (id: string, o: Partial<RelatedCandidate> = {}): RelatedCandidate => ({
  id,
  published: true,
  serviceIds: [],
  industryIds: [],
  ...o,
})
const subject = { id: 'self', serviceIds: ['s1'], industryIds: ['i1'] }
const ids = (r: ReturnType<typeof relatedContent>) => r.items.map((i) => i.id)

describe('related content (REL-01)', () => {
  it('puts pinned first in editor order, then automatic matches by score', () => {
    const cands = [
      c('a', { industryIds: ['i1'] }),
      c('b', { serviceIds: ['s1'] }),
      c('p1'),
      c('p2', { serviceIds: ['s1'] }),
    ]
    const r = relatedContent({ ...subject, pinnedIds: ['p2', 'p1'] }, cands, 10)
    expect(r.items.map((i) => `${i.id}:${i.reason}`)).toEqual(['p2:pinned', 'p1:pinned', 'b:auto', 'a:auto'])
  })
  it('never returns unrelated filler, the subject, unpublished or duplicate items', () => {
    const cands = [
      c('x'), // unrelated
      c('self', { serviceIds: ['s1'] }),
      c('draft', { serviceIds: ['s1'], published: false }),
      c('ok', { serviceIds: ['s1'] }),
      c('ok', { serviceIds: ['s1'] }),
    ]
    expect(ids(relatedContent({ ...subject, pinnedIds: ['draft', 'self', 'ok', 'ok', 'missing'] }, cands, 10))).toEqual(
      ['ok'],
    )
  })
  it('suppresses the section when nothing qualifies, and for a zero cap', () => {
    expect(relatedContent(subject, [c('x')], 3)).toEqual({ items: [], suppress: true })
    expect(relatedContent(subject, [c('a', { serviceIds: ['s1'] })], 0).suppress).toBe(true)
    expect(relatedContent(subject, [], 3).suppress).toBe(true)
  })
  it('breaks ties by priority, then recency, then id', () => {
    const base = { serviceIds: ['s1'] }
    const cands = [
      c('d', { ...base, updatedAt: '2026-01-01' }),
      c('c', { ...base, updatedAt: '2026-06-01' }),
      c('b', { ...base, priority: 5, updatedAt: '2020-01-01' }),
      c('a', { ...base, updatedAt: '2026-06-01' }),
    ]
    expect(ids(relatedContent(subject, cands, 10))).toEqual(['b', 'a', 'c', 'd'])
  })
  it('caps the total including pinned', () => {
    const cands = ['a', 'b', 'c', 'd'].map((id) => c(id, { serviceIds: ['s1'] }))
    expect(ids(relatedContent({ ...subject, pinnedIds: ['d'] }, cands, 2))).toEqual(['d', 'a'])
  })

  it('property: deterministic, bounded, unique, self-free, published-only and shuffle-invariant (seeded)', () => {
    let seed = 42
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
    const pick = (pool: string[]) => pool.filter(() => rnd() < 0.3)
    for (let run = 0; run < 200; run++) {
      const cands = Array.from({ length: 1 + Math.floor(rnd() * 15) }, (_, k) =>
        c(`c${String(k)}`, {
          published: rnd() < 0.8,
          serviceIds: pick(['s1', 's2', 's3']),
          industryIds: pick(['i1', 'i2']),
          priority: Math.floor(rnd() * 3),
          updatedAt: `2026-0${String(1 + Math.floor(rnd() * 9))}-01`,
        }),
      )
      const subj = { id: 'c0', serviceIds: ['s1'], industryIds: ['i1'], pinnedIds: pick(cands.map((x) => x.id)) }
      const cap = Math.floor(rnd() * 6)
      const r = relatedContent(subj, cands, cap)
      expect(relatedContent(subj, [...cands].reverse(), cap)).toEqual(r) // input order never matters
      expect(r.items.length).toBeLessThanOrEqual(cap)
      expect(new Set(ids(r)).size).toBe(r.items.length)
      expect(r.suppress).toBe(r.items.length === 0)
      for (const i of r.items) {
        const cand = cands.find((x) => x.id === i.id)
        expect(cand?.published).toBe(true)
        expect(i.id).not.toBe('c0')
        if (i.reason === 'auto') expect(i.score).toBeGreaterThan(0)
      }
    }
  })
})
