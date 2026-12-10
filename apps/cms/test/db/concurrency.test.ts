import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SECTIONS } from '@enosis/sections'
import { Page } from '../../src/collections/Page'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_wfl03', [Page])
})
afterAll(async () => {
  await t.stop()
})

type Opts = { ifMatch?: string; method?: string; header?: string; asRole?: 'editor' | 'publisher' }
let n = 0
const create = async () =>
  (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: {
      internalName: `c${String(++n)}`,
      title: 'Title',
      h1: 'H1',
      slug: `conc-${String(n)}`,
      pageKind: 'company',
      sections: [
        {
          blockType: 'direct_summary',
          variant: 'standard',
          enabled: true,
          payload: SECTIONS.get('direct_summary')?.fixtures['typical'],
        },
      ],
    },
  })) as unknown as { id: string; versionNo: number }
const get = async (id: string) =>
  (await t.payload.findByID({ collection: 'page', id, depth: 0, draft: true })) as unknown as {
    versionNo: number
    workflowStatus: string
    title: string
    internalName: string
  }
async function update(id: string, data: Record<string, unknown>, o: Opts = {}) {
  return t.payload.update({
    collection: 'page',
    id,
    draft: true,
    data,
    ...(await t.as(o.asRole ?? 'editor')),
    ...(o.ifMatch ? { context: { ifMatch: o.ifMatch } } : {}),
    ...(o.method
      ? { req: { method: o.method, data, headers: new Headers(o.header ? { 'if-match': o.header } : {}) } }
      : {}),
  } as never) as unknown as Promise<{ versionNo: number; workflowStatus: string }>
}
const setStatus = (id: string, workflowStatus: string) =>
  t.payload.update({ collection: 'page', id, draft: true, data: { workflowStatus }, overrideAccess: true } as never)
type Failure = { status?: number; data?: { currentVersion?: number }; message?: string }
const failure = async (p: Promise<unknown>): Promise<Failure | null> => {
  try {
    await p
    return null
  } catch (e: unknown) {
    return e as Failure
  }
}

describe('WFL-03 optimistic concurrency', () => {
  it('versionNo starts at 1, counts every save, and cannot be set by a client', async () => {
    const p = await create()
    expect(p.versionNo).toBe(1)
    expect((await update(p.id, { title: 'B' })).versionNo).toBe(2)
    expect((await update(p.id, { title: 'C', versionNo: 99 })).versionNo).toBe(3) // denied field write is ignored
  })

  it('a stale save is refused with 409 and the current version; nothing is overwritten', async () => {
    const p = await create()
    await update(p.id, { title: 'Someone else' }) // now version 2
    const e = await failure(update(p.id, { title: 'My stale edit' }, { ifMatch: '1' }))
    expect(e?.status).toBe(409)
    expect(e?.message).toMatch(/Reload/)
    expect((await get(p.id)).title).toBe('Someone else')
    expect((await update(p.id, { title: 'Mine, rebased' }, { ifMatch: '2' })).versionNo).toBe(3)
  })

  it('REST requests must send If-Match (428), a bad value is 400, a stale one 409, the current one succeeds', async () => {
    const p = await create()
    expect((await failure(update(p.id, { title: 'x' }, { method: 'PATCH' })))?.status).toBe(428)
    expect((await failure(update(p.id, { title: 'x' }, { method: 'PATCH', header: 'nope' })))?.status).toBe(400)
    expect((await failure(update(p.id, { title: 'x' }, { method: 'PATCH', header: '7' })))?.status).toBe(409)
    expect((await update(p.id, { title: 'ok' }, { method: 'PATCH', header: '"1"' })).versionNo).toBe(2)
  })

  it('restoring a version from the admin history needs no token, still bumps the counter and cannot be faked on other routes', async () => {
    const p = await create()
    const restore = await t.payload.update({
      collection: 'page',
      id: p.id,
      draft: true,
      data: { title: 'Restored title' },
      req: { method: 'POST', url: `https://cms.test/api/page/versions/abc?draft=true`, headers: new Headers() },
      overrideAccess: true,
    } as never)
    expect((restore as unknown as { versionNo: number }).versionNo).toBe(2)
    expect(
      (
        await failure(
          t.payload.update({
            collection: 'page',
            id: p.id,
            draft: true,
            data: { title: 'x' },
            req: { method: 'POST', url: `https://cms.test/api/page/${p.id}`, headers: new Headers() },
            overrideAccess: true,
          } as never),
        )
      )?.status,
    ).toBe(428)
  })

  it('the admin form (no headers) is protected by the versionNo it loaded: stale 409, current succeeds, nobody can set the counter', async () => {
    const p = await create()
    expect((await failure(update(p.id, { title: 'x', versionNo: 9 }, { method: 'PATCH' })))?.status).toBe(409)
    const saved = await update(p.id, { title: 'from the form', versionNo: 1 }, { method: 'PATCH' })
    expect(saved.versionNo).toBe(2) // server-owned: the value the form sent is a token, never stored
    expect((await failure(update(p.id, { title: 'again', versionNo: 1 }, { method: 'PATCH' })))?.status).toBe(409)
  })
})

describe('WFL-03 edits move approved and published documents back to draft', () => {
  it('a reviewed edit invalidates approval; a bookkeeping edit does not', async () => {
    const p = await create()
    await setStatus(p.id, 'approved')
    await update(p.id, { internalName: 'renamed for the team' })
    expect((await get(p.id)).workflowStatus).toBe('approved') // internalName is not reviewed
    await update(p.id, { title: 'A new reviewed title' })
    expect((await get(p.id)).workflowStatus).toBe('draft')
  })

  it('editing a published document creates a draft; other states are untouched', async () => {
    const p = await create()
    await setStatus(p.id, 'published')
    await update(p.id, { h1: 'Edited live content' })
    expect((await get(p.id)).workflowStatus).toBe('draft')
    await setStatus(p.id, 'in_review')
    await update(p.id, { h1: 'Edited during review' })
    expect((await get(p.id)).workflowStatus).toBe('in_review')
  })

  it('the workflow own status writes do not count as edits', async () => {
    const p = await create()
    await setStatus(p.id, 'approved')
    await setStatus(p.id, 'published')
    expect((await get(p.id)).workflowStatus).toBe('published')
  })
})
