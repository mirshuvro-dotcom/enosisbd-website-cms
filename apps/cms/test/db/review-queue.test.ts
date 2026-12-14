/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-explicit-any -- reads untyped JSON and Payload documents */
import { randomUUID } from 'node:crypto'
import type { PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SECTIONS } from '@enosis/sections'
import { Page } from '../../src/collections/Page'
import { pageSource } from '../../src/publish/pageSource'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { createWorkflowEndpoints } from '../../src/workflow/endpoints'
import { sqlOf } from '../../src/workflow/service'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let q: SqlRunner
const wf = createWorkflowEndpoints(() =>
  pageSource({
    registry: SECTIONS,
    siteUrl: 'https://www.example.test',
    now: () => new Date(),
    presetFor: () => undefined,
  }),
)
beforeAll(async () => {
  t = await startTestDb(
    'enosis_wfl02',
    [Page],
    ['wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql'],
  )
  q = sqlOf(t.payload)
})
afterAll(async () => {
  await t.stop()
})

type Role = Parameters<typeof t.as>[0]
async function call(
  role: Role,
  path: string,
  o: { method?: string; params?: Record<string, string>; body?: unknown; key?: boolean } = {},
) {
  const user = (await t.as(role)).user
  const req = {
    user,
    payload: t.payload,
    routeParams: o.params ?? {},
    headers: new Headers(o.key ? { 'idempotency-key': randomUUID() } : {}),
    json: () => Promise.resolve(o.body),
    url: `https://cms.test${path}`,
  } as unknown as PayloadRequest
  const e = wf.find((x) => x.path === path && x.method === (o.method ?? 'post'))
  if (!e) throw new Error(path)
  const res = await e.handler(req)
  return { status: res.status, body: (await res.json()) as Record<string, any> }
}
const SUBMIT = '/admin/v1/:entityType/:id/submit-review'
const DECIDE = '/admin/v1/:entityType/:id/decisions'
const queue = async (role: Role) =>
  (await call(role, '/admin/v1/review-queue', { method: 'get' })).body['items'] as any[]
let n = 0
async function newPage() {
  const slug = `rq-${String(++n)}`
  const doc = (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: {
      internalName: slug,
      title: 'Review me',
      h1: 'Original heading',
      slug,
      pageKind: 'company',
      seo: {
        metaTitle: 'Review me',
        metaDescription: 'A description long enough for the validator to be content with it for this queue test page.',
        indexPolicy: 'index',
      },
      sections: [
        {
          blockType: 'direct_summary',
          variant: 'standard',
          enabled: true,
          payload: SECTIONS.get('direct_summary')?.fixtures['typical'],
        },
      ],
    },
  })) as unknown as { id: string }
  await reserveRoute(q, { path: `/rq/${slug}`, entityType: 'page', entityId: doc.id })
  return doc.id
}
const hash = async (id: string) =>
  String(
    (await q('select content_hash from cms.revision where entity_id=$1 order by revision_no desc limit 1', [id]))
      .rows[0]?.['content_hash'],
  ).trim()
const params = (id: string) => ({ entityType: 'page', id })

describe('WFL-02 review queue', () => {
  it('lists a submitted document with its diff against nothing (new), who submitted it, and what each user may decide', async () => {
    const id = await newPage()
    expect(await queue('subject_reviewer')).toEqual([]) // drafts are not in the queue
    await call('editor', SUBMIT, { params: params(id) })
    const items = await queue('subject_reviewer')
    expect(items).toHaveLength(1)
    const it0 = items[0]
    expect(it0).toMatchObject({
      entityType: 'page',
      id,
      title: 'Review me',
      path: expect.stringContaining('/rq/'),
      isNew: true,
      rejected: false,
    })
    expect(it0.revision).toMatchObject({ no: 1, hash: await hash(id), author: 'editor@example.test' })
    const paths = it0.changes.map((c: { path: string }) => c.path)
    expect(paths).toEqual(expect.arrayContaining(['h1', 'seo.metaTitle', 'sections.0.payload.text'])) // nested values list as readable leaves
    expect(paths.filter((p: string) => /(^|\.)id$/.test(p))).toEqual([]) // block ids are bookkeeping
    expect(paths).not.toContain('isSingleton') // false/empty on both sides is not a change worth reading
    expect(it0.missing.sort()).toEqual(['content', 'seo'])
    expect(it0.canDecide).toEqual({ content: true, seo: false, legal: false }) // content reviewers only; SEO needs the SEO reviewer; legal is not required here
    expect((await queue('seo_reviewer'))[0].canDecide).toEqual({ content: false, seo: true, legal: false })
    expect((await queue('editor'))[0].canDecide).toEqual({ content: false, seo: false, legal: false }) // the editor holds no review capability
    expect((await queue('analyst'))[0].canDecide).toEqual({ content: false, seo: false, legal: false }) // read-only
  })

  it('shows decisions as they arrive and stops offering a decision the user already made', async () => {
    const [first] = await queue('subject_reviewer')
    await call('subject_reviewer', DECIDE, {
      params: params(first.id),
      body: { kind: 'content', decision: 'approved', contentHash: first.revision.hash, comment: 'Facts check out' },
    })
    const after = (await queue('subject_reviewer')).find((x) => x.id === first.id)
    expect(after.decisions).toMatchObject([
      { kind: 'content', decision: 'approved', reviewer: 'subject_reviewer@example.test', comment: 'Facts check out' },
    ])
    expect(after.missing).toEqual(['seo'])
    expect(after.canDecide.content).toBe(false)
  })

  it('a rejection needs a comment; with one the document leaves the queue as changes requested', async () => {
    const id = await newPage()
    await call('editor', SUBMIT, { params: params(id) })
    const h = await hash(id)
    const noComment = await call('seo_reviewer', DECIDE, {
      params: params(id),
      body: { kind: 'seo', decision: 'rejected', contentHash: h },
    })
    expect(noComment.status).toBe(400)
    expect(JSON.stringify(noComment.body)).toMatch(/comment/)
    const ok = await call('seo_reviewer', DECIDE, {
      params: params(id),
      body: { kind: 'seo', decision: 'rejected', contentHash: h, comment: 'Meta title repeats the H1' },
    })
    expect([ok.status, ok.body['status']]).toEqual([201, 'changes_requested'])
    expect((await queue('seo_reviewer')).find((x) => x.id === id)).toBeUndefined()
  })

  it('an edit to a live page shows ONLY what changed against the live revision', async () => {
    const id = await newPage()
    await call('editor', SUBMIT, { params: params(id) })
    const h = await hash(id)
    await call('subject_reviewer', DECIDE, {
      params: params(id),
      body: { kind: 'content', decision: 'approved', contentHash: h },
    })
    await call('seo_reviewer', DECIDE, {
      params: params(id),
      body: { kind: 'seo', decision: 'approved', contentHash: h },
    })
    const rev = String(
      (await q('select id from cms.revision where entity_id=$1 order by revision_no desc limit 1', [id])).rows[0]?.[
        'id'
      ],
    )
    const pub = await call('publisher', '/admin/v1/publish', {
      body: { reason: 'Go live', items: [{ entityType: 'page', entityId: id, revisionId: rev }] },
      key: true,
    })
    expect(pub.status).toBe(202)
    await t.payload.update({
      collection: 'page',
      id,
      draft: true,
      data: { h1: 'A better heading' },
      ...(await t.as('editor')),
    } as never)
    await call('editor', SUBMIT, { params: params(id) })
    const item = (await queue('subject_reviewer')).find((x) => x.id === id)
    expect(item.isNew).toBe(false)
    expect(item.revision.no).toBe(2)
    expect(item.changes).toEqual([{ path: 'h1', before: 'Original heading', after: 'A better heading' }])
    expect(item.changeCount).toBe(1)
  })
})
