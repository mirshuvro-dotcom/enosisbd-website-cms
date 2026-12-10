import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Page } from '../../src/collections/Page'
import { dashboardCounts } from '../../src/workflow/dashboard'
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

describe('ADMN-01 dashboard counts', () => {
  it('counts documents per workflow state for a user who can read content; nothing for one who cannot', async () => {
    expect(await dashboardCounts(t.payload, (await t.as('editor')).user)).toEqual({ draft: 0, in_review: 0, approved: 0 })
    await make('draft')
    await make('draft')
    await make('in_review')
    await make('approved')
    expect(await dashboardCounts(t.payload, (await t.as('analyst')).user)).toEqual({ draft: 2, in_review: 1, approved: 1 })
    expect(await dashboardCounts(t.payload, null)).toBeNull()
  })
})
