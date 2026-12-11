import type { CollectionConfig, Field } from 'payload'
import { describe, expect, it } from 'vitest'
import { declaredFields, definePageCollection } from '../../src/collections/definePageCollection'
import { collections } from '../../src/collections'
import { PAGE_BASE_FIELD_NAMES } from '../../src/fields/pageBase'

interface Access {
  requires?: readonly string[]
}
const req = (a: unknown) => ((a as Access | undefined)?.requires ?? []).join('|') || '-'

/** [path, type, required, create requires, update requires] */
function rows(fields: Field[], prefix = ''): string[][] {
  return fields.flatMap((f): string[][] => {
    if (!('name' in f)) return []
    const path = prefix + f.name
    if (f.type === 'group') return rows(f.fields, `${path}.`)
    const acc = 'access' in f ? f.access : undefined
    return [[path, f.type, String('required' in f && f.required === true), req(acc?.create), req(acc?.update)]]
  })
}

const sample = definePageCollection({ slug: 'samples', templateKeys: ['standard', 'technical'] })

describe('pageBase + seoRecord schema snapshot (MOD-01)', () => {
  it('has exactly these fields with exactly this write policy', () => {
    // - = no field-level rule (collection access applies). server-only = no API caller may write it.
    expect(rows(declaredFields(sample))).toEqual([
      ['internalName', 'text', 'true', 'content.edit', 'content.edit'],
      ['title', 'text', 'true', 'content.edit', 'content.edit'],
      ['h1', 'text', 'false', 'content.edit', 'content.edit'],
      ['summary', 'textarea', 'false', 'content.edit', 'content.edit'],
      ['slug', 'text', 'true', 'content.edit', 'content.edit|seo.canonical.edit'],
      ['templateKey', 'select', 'true', 'content.edit', 'content.edit'],
      ['workflowStatus', 'select', 'true', 'server-only', 'server-only'],
      ['versionNo', 'number', 'true', 'server-only', 'server-only'],
      ['owner', 'relationship', 'false', 'content.edit', 'content.edit'],
      ['reviewer', 'relationship', 'false', 'content.edit', 'content.edit'],
      ['sourceId', 'text', 'false', 'server-only', 'server-only'],
      ['createdBy', 'relationship', 'false', 'server-only', 'server-only'],
      ['updatedBy', 'relationship', 'false', 'server-only', 'server-only'],
      ['seo.metaTitle', 'text', 'false', '-', '-'],
      ['seo.metaDescription', 'textarea', 'false', '-', '-'],
      ['seo.indexPolicy', 'select', 'true', 'seo.canonical.edit', 'seo.canonical.edit'],
      ['seo.primaryKeyword', 'text', 'false', '-', '-'],
      ['seo.secondaryKeywords', 'text', 'false', '-', '-'],
      ['seo.keywordAliases', 'text', 'false', '-', '-'],
      ['seo.ogTitle', 'text', 'false', '-', '-'],
      ['seo.ogDescription', 'textarea', 'false', '-', '-'],
      ['seo.canonicalOverride', 'text', 'false', 'seo.canonical.edit', 'seo.canonical.edit'],
      ['seo.schemaType', 'select', 'false', '-', '-'],
      ['seo.robotsDirectives', 'select', 'false', 'seo.canonical.edit', 'seo.canonical.edit'],
      ['seo.reviewDate', 'date', 'false', '-', '-'],
      ['sections', 'blocks', 'false', 'content.edit', 'content.edit'], // generated from the registry (SCT-01)
    ])
  })

  it('collection-level policy comes from the permission matrix; API delete is denied to everyone', () => {
    const a = sample.access as Record<string, Access>
    expect([req(a['read']), req(a['create']), req(a['update']), req(a['delete'])]).toEqual([
      'read.content',
      'content.edit',
      'content.edit|seo.canonical.edit',
      'delete.referenced',
    ])
  })

  it('is draft-capable, audited, and blocks native publish', () => {
    expect(sample.versions).toMatchObject({ drafts: { validate: true } }) // drafts still enforce slug/canonical rules
    expect(sample.hooks?.beforeChange?.length).toBe(3) // forbidDirectPublish + stampActors + trackVersionAndStatus (WFL-03)
    expect(sample.hooks?.afterChange?.length).toBeGreaterThan(0)
    expect(sample.hooks?.afterDelete?.length).toBeGreaterThan(0)
  })

  it('collection-specific fields are appended, never replace the base', () => {
    const c = definePageCollection({
      slug: 'extras',
      templateKeys: ['a'],
      fields: [{ name: 'displayOrder', type: 'number' }],
    })
    expect(
      rows(declaredFields(c))
        .map((r) => r[0])
        .slice(-2),
    ).toEqual(['displayOrder', 'sections']) // own fields come before the generated sections field
    expect(rows(declaredFields(c)).length).toBe(rows(declaredFields(sample)).length + 1)
  })
})

describe('no copy-paste of the page base (MOD-01 acceptance: one shared definition)', () => {
  // A bare `slug`/`workflowStatus` is allowed on plain entities (technology, author); templateKey, internalName and an SEO record mean a routable page.
  const identity = ['templateKey', 'internalName']
  const names = (c: CollectionConfig) => declaredFields(c).flatMap((f) => ('name' in f ? [f.name] : []))

  it('every collection that has page identity fields was built by definePageCollection', () => {
    for (const c of collections) {
      const hasIdentity = identity.some((n) => names(c).includes(n)) || names(c).includes('seo')
      if (hasIdentity)
        expect(
          (c.custom as { pageLike?: boolean } | undefined)?.pageLike,
          `${c.slug} re-declares page fields; use definePageCollection`,
        ).toBe(true)
    }
  })

  it('every pageLike collection contains the shared base fields in order, unmodified', () => {
    for (const c of collections.filter((x) => (x.custom as { pageLike?: boolean } | undefined)?.pageLike)) {
      expect(names(c).slice(0, PAGE_BASE_FIELD_NAMES.length), c.slug).toEqual(PAGE_BASE_FIELD_NAMES)
    }
  })

  it('the detector itself works: a hand-rolled collection would be flagged', () => {
    const rogue: CollectionConfig = { slug: 'rogue', fields: [{ name: 'templateKey', type: 'text' }] }
    expect(identity.some((n) => names(rogue).includes(n))).toBe(true)
    expect((rogue.custom as { pageLike?: boolean } | undefined)?.pageLike).toBeUndefined()
  })
})
