import type { PayloadRequest } from 'payload'
import { SECTIONS } from '@enosis/sections'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Page } from '../../src/collections/Page'
import { SharedBlock } from '../../src/collections/SharedBlock'
import { sectionBlock, sectionsField } from '../../src/fields/sectionBlocks'
import { impactEndpoint } from '../../src/impact/endpoint'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_sct01', [Page, SharedBlock], ['sct04_constraints.up.sql'])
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
  it('stores faq and stats (SCT-02b) and refuses duplicate questions or a figure without a source', async () => {
    const f = SECTIONS.get('faq')?.fixtures['typical'] as { items: { question: string }[] }
    const st = SECTIONS.get('stats')?.fixtures['typical'] as { items: Record<string, unknown>[] }
    const p = await page([
      { blockType: 'faq', variant: 'accordion', payload: f },
      { blockType: 'stats', variant: 'row', payload: st },
    ])
    const got = (await t.payload.findByID({ collection: 'page', id: p.id, draft: true, depth: 0 })) as unknown as {
      sections: { blockType: string }[]
    }
    expect(got.sections.map((x) => x.blockType)).toEqual(['faq', 'stats'])
    const dup = { ...f, items: f.items.map((i) => ({ ...i, question: 'Same?' })) }
    await expect(page([{ blockType: 'faq', variant: 'plain', payload: dup }])).rejects.toMatchObject({ status: 400 })
    const noSource = {
      items: st.items.map((i) => Object.fromEntries(Object.entries(i).filter(([k]) => k !== 'source'))),
    }
    await expect(page([{ blockType: 'stats', variant: 'row', payload: noSource }])).rejects.toMatchObject({
      status: 400,
    })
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

describe('SCT-04 shared blocks', () => {
  const shared = async (data: Record<string, unknown> = {}, role: Parameters<typeof t.as>[0] = 'editor') =>
    (await t.payload.create({
      collection: 'shared_block',
      ...(await t.as(role)),
      data: { name: `Shared ${String(++n)}`, type: 'challenges', variant: 'pairs', payload: typical, ...data },
    })) as unknown as { id: string; versionNo: number; schemaVersion: number; workflowStatus: string }

  it('stores a shared block validated by the registry, stamps the schema version, and counts versions', async () => {
    const s = await shared({ schemaVersion: 99, versionNo: 50, workflowStatus: 'published' })
    expect(s).toMatchObject({ schemaVersion: 1, versionNo: 1, workflowStatus: 'draft' }) // server-owned fields ignore the client
    const u = (await t.payload.update({
      collection: 'shared_block',
      id: s.id,
      ...(await t.as('editor')),
      data: { name: 'Renamed' },
    } as never)) as unknown as { versionNo: number }
    expect(u.versionNo).toBe(2)
    await expect(shared({ payload: { pairs: [] } })).rejects.toMatchObject({ status: 400 })
    await expect(shared({ variant: 'neon' })).rejects.toMatchObject({ status: 400 })
    await expect(shared({ type: 'nope' })).rejects.toMatchObject({ status: 400 })
  })
  it('only editors write shared blocks; names are unique; the type cannot change afterwards', async () => {
    await expect(shared({}, 'publisher')).rejects.toMatchObject({ status: 403 })
    const a = await shared({ name: 'Unique name' })
    await expect(shared({ name: 'Unique name' })).rejects.toBeInstanceOf(Error)
    await t.payload.update({
      collection: 'shared_block',
      id: a.id,
      ...(await t.as('editor')),
      data: { type: 'other' },
    } as never)
    const got = (await t.payload.findByID({ collection: 'shared_block', id: a.id, depth: 0 })) as unknown as {
      type: string
    }
    expect(got.type).toBe('challenges')
  })
  it('a section links a shared block of its own type; it keeps no payload and may override only declared fields', async () => {
    const s = await shared()
    const p = await page([{ blockType: 'challenges', variant: 'pairs', sharedBlock: s.id }])
    const got = (await t.payload.findByID({
      collection: 'page',
      id: p.id,
      draft: true,
      depth: 0,
    })) as unknown as {
      sections: { sharedBlock: string }[]
    }
    expect(got.sections[0]?.sharedBlock).toBe(s.id)
    await expect(
      page([{ blockType: 'challenges', variant: 'pairs', sharedBlock: s.id, overrides: { pairs: [] } }]),
    ).rejects.toMatchObject({ status: 400 }) // `pairs` is not overridable
    await expect(
      page([{ blockType: 'challenges', variant: 'pairs', sharedBlock: '00000000-0000-4000-8000-000000000000' }]),
    ).rejects.toMatchObject({ status: 400 })
    await expect(
      page([{ blockType: 'challenges', variant: 'pairs', payload: typical, overrides: { x: 1 } }]),
    ).rejects.toMatchObject({ status: 400 }) // overrides need a shared block
  })
  it('lists affected pages and routes, and refuses to delete a shared block that is in use', async () => {
    const s = await shared()
    const p = await page([{ blockType: 'challenges', variant: 'pairs', sharedBlock: s.id }])
    await t.sql.query(`insert into cms.route(path,entity_type,entity_id,state) values ($1,'page',$2,'live')`, [
      `/shared-${String(++n)}`,
      p.id,
    ])
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
    const { user } = await t.as('editor')
    const res = await impactEndpoint.handler({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      user,
      payload: t.payload,
      routeParams: { entityType: 'shared_block', id: s.id },
    } as unknown as PayloadRequest)
    const body = (await res.json()) as {
      inboundLinks: { entityType: string; entityId: string; field: string }[]
      routes: string[]
      blocksDeletion: boolean
    }
    expect(body.inboundLinks).toEqual([
      expect.objectContaining({ entityType: 'page', entityId: p.id, field: 'sections.sharedBlock' }),
    ])
    expect(body.routes).toHaveLength(1)
    expect(body.blocksDeletion).toBe(true)
    await t.sql.query(
      `insert into cms.page_blocks_challenges(_order,_parent_id,_path,id,variant,shared_block_id) values (9,$1,'sections','x',$2,$3)`,
      [p.id, 'pairs', s.id],
    )
    await expect(t.sql.query(`delete from cms.shared_block where id=$1`, [s.id])).rejects.toThrow(
      /violates foreign key/,
    )
  })
})
