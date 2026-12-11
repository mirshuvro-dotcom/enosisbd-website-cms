import type { CollectionConfig } from 'payload'
import { describe, expect, it } from 'vitest'
import { collections } from '../../src/collections'
import { declaredFields } from '../../src/collections/definePageCollection'
import { Author } from '../../src/collections/Author'
import { Client } from '../../src/collections/Client'
import { Industry } from '../../src/collections/Industry'
import { Technology } from '../../src/collections/Technology'

const names = (c: CollectionConfig) => declaredFields(c).flatMap((f) => ('name' in f ? [f.name] : []))
const req = (a: unknown) => ((a as { requires?: string[] } | undefined)?.requires ?? []).join('|')
const field = (c: CollectionConfig, n: string) => declaredFields(c).find((f) => 'name' in f && f.name === n)
const acc = (c: CollectionConfig, n: string) =>
  (field(c, n) as { access?: { create?: unknown; update?: unknown } } | undefined)?.access

describe('MOD-03 schemas and write policy', () => {
  it('industry: tier is set by editors at creation only; evidence is reviewer-only', () => {
    expect(req(acc(Industry, 'tier')?.create)).toBe('content.edit')
    expect(req(acc(Industry, 'tier')?.update)).toBe('review.content')
    expect(req(acc(Industry, 'evidenceState')?.create)).toBe('review.content')
    expect(req(acc(Industry, 'evidenceState')?.update)).toBe('review.content')
    expect((Industry.custom as { pageLike?: boolean }).pageLike).toBe(true)
  })
  it('client permission fields are reviewer-only', () => {
    for (const f of ['permissionState', 'permissionEvidence', 'permissionExpiresAt'])
      expect([req(acc(Client, f)?.create), req(acc(Client, f)?.update)], f).toEqual([
        'review.content',
        'review.content',
      ])
  })
  it('technology and author are not page-like; technology cannot have a page', () => {
    for (const c of [Technology, Author, Client])
      expect((c.custom as { pageLike?: boolean } | undefined)?.pageLike).toBeUndefined()
    expect(names(Technology)).toEqual(['name', 'slug', 'hasPage'])
    expect(req(acc(Technology, 'hasPage')?.create)).toBe('server-only')
  })
  it('all four are registered and audited', () => {
    for (const c of [Industry, Technology, Client, Author]) {
      expect(collections).toContain(c)
      expect(c.hooks?.afterChange?.length, c.slug).toBeGreaterThan(0)
    }
  })
})
