/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-explicit-any -- reads untyped JSON and Payload documents */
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
    'enosis_admn01',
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
const queue = async (role: Role) => call(role, '/admin/v1/publish-queue', { method: 'get' })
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

async function approved() {
  const id = await newPage()
  await call('editor', SUBMIT, { params: params(id) })
  const h = await hash(id)
  for (const [role, kind] of [
    ['subject_reviewer', 'content'],
    ['seo_reviewer', 'seo'],
  ] as const)
    expect(
      (await call(role, DECIDE, { params: params(id), body: { kind, decision: 'approved', contentHash: h } })).status,
    ).toBe(201)
  return id
}

describe('ADMN-01 publish queue', () => {
  it('is for publishers only', async () => {
    expect((await queue('editor')).status).toBe(403)
    expect((await queue('subject_reviewer')).status).toBe(403)
    expect((await queue('publisher')).status).toBe(200)
  })

  it('lists only approved documents, with the revision to publish, the validation report and the live routes touched', async () => {
    const draft = await newPage()
    const id = await approved()
    const { body } = await queue('publisher')
    const items = body['items'] as any[]
    expect(items.map((i) => i.id)).toContain(id)
    expect(items.map((i) => i.id)).not.toContain(draft)
    const it0 = items.find((i) => i.id === id)
    expect(it0).toMatchObject({ entityType: 'page', isNew: true, title: 'Review me' })
    expect(it0.revision.hash).toBe(await hash(id))
    expect(it0.validation).toEqual(
      expect.objectContaining({ ok: expect.any(Boolean), blocking: expect.any(Array), warnings: expect.any(Array) }),
    )
    expect(Array.isArray(it0.affectedRoutes)).toBe(true)
  })

  it('looking never changes anything: no snapshot, no batch, the document stays approved', async () => {
    const id = await approved()
    const count = async () =>
      Number(
        (await q('select (select count(*) from pub.snapshot) + (select count(*) from pub.publish_batch) as n', []))
          .rows[0]?.['n'],
      )
    const before = await count()
    await queue('publisher')
    await queue('publisher')
    expect(await count()).toBe(before)
    expect(
      ((await t.payload.findByID({ collection: 'page', id, draft: true, overrideAccess: true })) as any).workflowStatus,
    ).toBe('approved')
  })

  it('a document whose page cannot be built is reported as blocking instead of failing the whole queue', async () => {
    const id = await approved()
    const broken = createWorkflowEndpoints(() => ({ load: () => Promise.reject(new Error('boom')) }))
    const e = broken.find((x) => x.path === '/admin/v1/publish-queue')
    const req = {
      user: (await t.as('publisher')).user,
      payload: t.payload,
      routeParams: {},
      headers: new Headers(),
      url: 'https://cms.test/admin/v1/publish-queue',
    } as unknown as PayloadRequest
    if (!e) throw new Error('missing endpoint')
    const res = await e.handler(req)
    expect(res.status).toBe(200)
    const it0 = (await res.json()).items.find((i: any) => i.id === id)
    expect(it0.validation).toMatchObject({ ok: false, blocking: [{ rule: 'PUBLISH-BUILD', message: 'boom' }] })
  })

  it('publishing what the queue offered works and the document leaves the queue', async () => {
    const id = await approved()
    const it0 = ((await queue('publisher')).body['items'] as any[]).find((i) => i.id === id)
    expect(it0.validation.blocking, 'fixture must be publishable').toEqual([])
    expect(it0.validation.ok).toBe(true)
    const res = await call('publisher', '/admin/v1/publish', {
      key: true,
      body: { reason: 'Test publish', items: [{ entityType: 'page', entityId: id, revisionId: it0.revision.id }] },
    })
    expect(res.status).toBe(202)
    expect(((await queue('publisher')).body['items'] as any[]).map((i) => i.id)).not.toContain(id)
  })

  it('publish history: publishers only, lists batches with who and why, rolls back, and refuses a second rollback or a superseded batch', async () => {
    const history = async (role: Role) => call(role, '/admin/v1/publish-history', { method: 'get' })
    expect((await history('editor')).status).toBe(403)
    const id = await approved()
    const it0 = ((await queue('publisher')).body['items'] as any[]).find((i) => i.id === id)
    const pub = await call('publisher', '/admin/v1/publish', {
      key: true,
      body: {
        reason: 'History test publish',
        items: [{ entityType: 'page', entityId: id, revisionId: it0.revision.id }],
      },
    })
    expect(pub.status).toBe(202)
    const batchId = String(pub.body['batchId'])
    const first = ((await history('publisher')).body['batches'] as any[]).find((b) => b.id === batchId)
    expect(first).toMatchObject({
      kind: 'publish',
      status: 'committed',
      reason: 'History test publish',
      rollbackBlocked: null,
    })
    expect(first.by).toContain('@')
    expect(first.items).toEqual([{ entityType: 'page', path: expect.stringMatching(/^\/rq\//) }])

    const rb = await call('publisher', '/admin/v1/publish/:batchId/rollback', {
      key: true,
      params: { batchId },
      body: { reason: 'Rolling back in the history test' },
    })
    expect(rb.status).toBe(202)
    const after = (await history('publisher')).body['batches'] as any[]
    expect(after.find((b) => b.id === batchId)).toMatchObject({
      status: 'rolled_back',
      rollbackBlocked: 'Already rolled back.',
    })
    const rbRow = after.find((b) => b.id === rb.body['batchId'])
    expect(rbRow).toMatchObject({ kind: 'rollback', rollbackOfSeq: first.seq })
    expect(rbRow.rollbackBlocked).toMatch(/not rolled back/)
  })
})
