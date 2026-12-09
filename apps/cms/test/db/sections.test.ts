import { SECTIONS } from '@enosis/sections'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Page } from '../../src/collections/Page'
import { sectionBlock, sectionsField } from '../../src/fields/sectionBlocks'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_sct01', [Page])
})
afterAll(async () => {
  await t.stop()
})

let n = 0
const typical = SECTIONS.get('challenges')?.fixtures['typical']
const block = (o: Record<string, unknown> = {}) => ({
  blockType: 'challenges',
  variant: 'pairs',
  payload: typical,
  ...o,
})
const page = async (sections: unknown[]) =>
  (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: { internalName: 'p', title: 'P', slug: `s-${String(++n)}`, pageKind: 'legal', sections },
  })) as unknown as { id: string }

describe('SCT-01 sections field generated from the registry', () => {
  it('has one block per registry type, each validating through the registry', () => {
    const f = sectionsField()
    expect(f.blocks.map((b) => b.slug)).toEqual([...SECTIONS.types])
    const b = sectionBlock(SECTIONS, 'challenges')
    const payload = b.fields.find((x) => 'name' in x && x.name === 'payload') as {
      validate: (v: unknown, o: unknown) => unknown
    }
    expect(payload.validate(typical, { siblingData: { variant: 'pairs' } })).toBe(true)
    expect(String(payload.validate({ pairs: [] }, { siblingData: { variant: 'pairs' } }))).toMatch(/payload\.pairs/)
    expect(String(payload.validate(typical, { siblingData: { variant: 'neon' } }))).toMatch(/variant "neon"/)
  })
  it('stores a valid section list in order', async () => {
    const p = await page([block({ anchor: 'why' })])
    const got = (await t.payload.findByID({
      collection: 'page',
      id: p.id,
      draft: true,
      depth: 0,
    })) as unknown as {
      sections: { blockType: string; variant: string; anchor: string }[]
    }
    expect(got.sections).toHaveLength(1)
    expect(got.sections[0]).toMatchObject({ blockType: 'challenges', variant: 'pairs', anchor: 'why' })
  })
  it('rejects a bad variant, a bad payload, a bad anchor and the per-type maximum', async () => {
    await expect(page([block({ variant: 'neon' })])).rejects.toMatchObject({ status: 400 })
    await expect(page([block({ payload: { pairs: [{ problem: 'a', response: 'b' }] } })])).rejects.toMatchObject({
      status: 400,
    })
    await expect(page([block({ anchor: 'Bad Anchor' })])).rejects.toMatchObject({ status: 400 })
    await expect(page([block(), block()])).rejects.toMatchObject({ status: 400 }) // challenges: at most 1 per page
  })
  it('only editors write sections (field access)', async () => {
    const p = await page([])
    await t.payload.update({
      collection: 'page',
      id: p.id,
      ...(await t.as('seo_reviewer')),
      draft: true,
      data: { sections: [block()] },
    } as never)
    const got = (await t.payload.findByID({
      collection: 'page',
      id: p.id,
      draft: true,
      depth: 0,
    })) as unknown as { sections?: unknown[] }
    expect(got.sections ?? []).toHaveLength(0) // denied field write is dropped
  })
})
