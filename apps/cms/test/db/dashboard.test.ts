import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Page } from '../../src/collections/Page'
import { dashboardOverview } from '../../src/workflow/overview'
import { draftList } from '../../src/workflow/drafts'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_dash', [Page], [])
})
afterAll(async () => {
  await t.stop()
})

let n = 0
const make = async (status: string) => {
  const slug = `d-${String(++n)}`
  const doc = await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: { internalName: slug, title: slug, slug, pageKind: 'legal' },
  })
  if (status !== 'draft')
    await t.payload.update({
      collection: 'page',
      id: doc.id,
      draft: true,
      overrideAccess: true,
      data: { workflowStatus: status },
    } as never)
}

describe('ADMN-01 dashboard overview', () => {
  it('counts per workflow state and lists recent work, for a user who can read content; nothing for one who cannot', async () => {
    const empty = await dashboardOverview(t.payload, (await t.as('editor')).user)
    expect(empty?.counts).toEqual({ draft: 0, changes_requested: 0, in_review: 0, approved: 0 })
    expect(empty?.recent).toEqual([])
    await make('draft')
    await make('draft')
    await make('in_review')
    await make('approved')
    await make('changes_requested')
    const seen = await dashboardOverview(t.payload, (await t.as('analyst')).user)
    expect(seen?.counts).toEqual({ draft: 2, changes_requested: 1, in_review: 1, approved: 1 })
    expect(seen?.recent).toHaveLength(5)
    expect(seen?.recent[0]).toMatchObject({ collection: 'page', status: expect.any(String) as unknown })
    expect(await dashboardOverview(t.payload, null)).toBeNull()
  })
})

describe('ADMN-01 drafts list (bulk submit source)', () => {
  it('lists only documents still in draft, for roles that can edit; nothing for read-only roles or no user', async () => {
    await make('draft')
    await make('in_review')
    const editor: unknown = (await t.as('editor')).user
    const items = await draftList(t.payload, editor)
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((i) => i.entityType === 'page' && i.title !== '')).toBe(true)
    const ids = new Set(items.map((i) => i.id))
    expect(ids.size).toBe(items.length)
    const sorted = [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    expect(items).toEqual(sorted)
    expect(await draftList(t.payload, (await t.as('analyst')).user)).toEqual([])
    expect(await draftList(t.payload, null)).toEqual([])
  })
})
