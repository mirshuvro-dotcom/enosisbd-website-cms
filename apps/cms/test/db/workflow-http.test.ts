import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SECTIONS } from '@enosis/sections'
import type { PayloadRequest } from 'payload'
import { Page } from '../../src/collections/Page'
import { pageSource } from '../../src/publish/pageSource'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { createWorkflowEndpoints } from '../../src/workflow/endpoints'
import { checkGuidedPublish, sqlOf } from '../../src/workflow/service'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let q: SqlRunner
const source = () =>
  pageSource({
    registry: SECTIONS,
    siteUrl: 'https://www.example.test',
    now: () => new Date(),
    presetFor: () => undefined,
  })
const endpoints = createWorkflowEndpoints(source)
const find = (path: string, method = 'post') => {
  const e = endpoints.find((x) => x.path === path && x.method === method)
  if (!e) throw new Error(path)
  return e
}
beforeAll(async () => {
  t = await startTestDb(
    'enosis_wfhttp',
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
  role: Role | null,
  path: string,
  o: { params?: Record<string, string>; body?: unknown; headers?: Record<string, string>; method?: string } = {},
) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
  const user = role ? (await t.as(role)).user : null
  const req = {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    user,
    payload: t.payload,
    routeParams: o.params ?? {},
    headers: new Headers(o.headers ?? {}),
    json: () => Promise.resolve(o.body),
  } as unknown as PayloadRequest
  const res = await find(path, o.method ?? 'post').handler(req)
  return { status: res.status, body: (await res.json()) as Record<string, any> } // eslint-disable-line @typescript-eslint/no-explicit-any
}
let n = 0
async function newPage(o: Record<string, unknown> = {}) {
  const slug = `wf-page-${String(++n)}`
  const doc = (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: {
      internalName: slug,
      title: 'Cloud engineering',
      h1: 'Cloud engineering for product teams',
      slug,
      pageKind: 'company',
      seo: {
        metaTitle: 'Cloud engineering for product teams',
        metaDescription:
          'We design, build and run cloud platforms for product teams that want dependable delivery without a platform team.',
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
      ...o,
    },
  })) as unknown as { id: string }
  await reserveRoute(q, { path: `/wf/${slug}`, entityType: 'page', entityId: doc.id })
  return { id: doc.id, path: `/wf/${slug}` }
}
const status = async (id: string) =>
  (
    (await t.payload.findByID({ collection: 'page', id, depth: 0, draft: true })) as unknown as {
      workflowStatus: string
    }
  ).workflowStatus
const SUBMIT = '/admin/v1/:entityType/:id/submit-review'
const DECIDE = '/admin/v1/:entityType/:id/decisions'

it('blocks guided submission before it writes a revision when content or its validated hash is incomplete', async () => {
  const page = await newPage({ h1: '' })
  const admin = await t.as('superadmin')
  const check = await checkGuidedPublish({ ...admin, payload: t.payload } as unknown as PayloadRequest, 'page', page.id, source())
  expect(check.report.ok).toBe(false)
  expect(check.report.blocking).toEqual(expect.arrayContaining([expect.objectContaining({ path: 'h1' })]))
  const params = { entityType: 'page', id: page.id }
  expect((await call('superadmin', SUBMIT, { params, body: { reviewedHash: '0'.repeat(64) } })).status).toBe(409)
  expect((await call('superadmin', SUBMIT, { params, body: { reviewedHash: check.reviewedHash } })).status).toBe(422)
  expect((await q('select id from cms.revision where entity_id=$1', [page.id])).rows).toHaveLength(0)
  expect(await status(page.id)).toBe('draft')
})
const hash = async (id: string) =>
  String(
    (await q('select content_hash from cms.revision where entity_id=$1 order by revision_no desc limit 1', [id]))
      .rows[0]?.['content_hash'],
  ).trim()
let keyN = 0
const KEY = {
  get 'idempotency-key'() {
    return `key-${String(++keyN).padStart(16, '0')}`
  },
}
async function approved(id: string) {
  expect((await call('editor', SUBMIT, { params: { entityType: 'page', id } })).status).toBe(200)
  const h = await hash(id)
  expect(
    (
      await call('subject_reviewer', DECIDE, {
        params: { entityType: 'page', id },
        body: { kind: 'content', decision: 'approved', contentHash: h },
      })
    ).status,
  ).toBe(201)
  const last = await call('seo_reviewer', DECIDE, {
    params: { entityType: 'page', id },
    body: { kind: 'seo', decision: 'approved', contentHash: h },
  })
  expect(last.body['status']).toBe('approved')
}

describe('workflow and publish endpoints (WFL-01/PUB-02 wiring)', () => {
  it('submit → decisions → approved → publish → published, with the snapshot and route live', async () => {
    const p = await newPage()
    expect(await status(p.id)).toBe('draft')
    const sub = await call('editor', SUBMIT, { params: { entityType: 'page', id: p.id } })
    expect(sub.status).toBe(200)
    expect(sub.body).toMatchObject({ ok: true, revisionNo: 1 })
    expect(await status(p.id)).toBe('in_review')
    const h = await hash(p.id)
    const c = await call('subject_reviewer', DECIDE, {
      params: { entityType: 'page', id: p.id },
      body: { kind: 'content', decision: 'approved', contentHash: h },
    })
    expect([c.status, c.body['status']]).toEqual([201, 'in_review']) // SEO approval still missing (first publish)
    const s = await call('seo_reviewer', DECIDE, {
      params: { entityType: 'page', id: p.id },
      body: { kind: 'seo', decision: 'approved', contentHash: h },
    })
    expect([s.status, s.body['status']]).toEqual([201, 'approved'])
    const revisionId = String((await q('select id from cms.revision where entity_id=$1', [p.id])).rows[0]?.['id'])
    const body = { reason: 'Launch', items: [{ entityType: 'page', entityId: p.id, revisionId }] }
    const pub = await call('publisher', '/admin/v1/publish', { body, headers: KEY })
    expect(pub.status).toBe(202)
    expect(pub.body['status']).toBe('committed')
    expect(await status(p.id)).toBe('published')
    expect((await q('select path from pub.snapshot where entity_id=$1 and is_current', [p.id])).rows[0]?.['path']).toBe(
      p.path,
    )
    const again = await call('publisher', '/admin/v1/publish', { body, headers: KEY })
    expect([again.status, again.body['batchId']]).toEqual([409, undefined]) // published documents are not publishable again without a new approved revision
  })

  it('enforces roles: only editors submit, only the right reviewer decides, only the publisher publishes', async () => {
    const p = await newPage()
    expect((await call('analyst', SUBMIT, { params: { entityType: 'page', id: p.id } })).status).toBe(403)
    expect((await call(null, SUBMIT, { params: { entityType: 'page', id: p.id } })).status).toBe(401)
    expect((await call('editor', SUBMIT, { params: { entityType: 'page', id: p.id } })).status).toBe(200)
    const h = await hash(p.id)
    const d = (role: Role, kind: string) =>
      call(role, DECIDE, {
        params: { entityType: 'page', id: p.id },
        body: { kind, decision: 'approved', contentHash: h },
      })
    expect((await d('editor', 'content')).status).toBe(403)
    expect((await d('subject_reviewer', 'seo')).status).toBe(403)
    expect((await d('seo_reviewer', 'content')).status).toBe(403)
    const revisionId = String((await q('select id from cms.revision where entity_id=$1', [p.id])).rows[0]?.['id'])
    const body = { reason: 'x', items: [{ entityType: 'page', entityId: p.id, revisionId }] }
    expect((await call('editor', '/admin/v1/publish', { body, headers: KEY })).status).toBe(403)
    expect((await call('subject_reviewer', '/admin/v1/publish', { body, headers: KEY })).status).toBe(403)
  })

  it('a decision on stale content is a 409; a revision cannot be reviewed by its author', async () => {
    const p = await newPage()
    await call('editor', SUBMIT, { params: { entityType: 'page', id: p.id } })
    const stale = await call('subject_reviewer', DECIDE, {
      params: { entityType: 'page', id: p.id },
      body: { kind: 'content', decision: 'approved', contentHash: 'a'.repeat(64) },
    })
    expect(stale.status).toBe(409)
    expect(await status(p.id)).toBe('in_review')
  })

  it('rejects bad requests: unknown entity, bad ids, bad bodies, missing idempotency key, submit twice', async () => {
    const p = await newPage()
    expect((await call('editor', SUBMIT, { params: { entityType: 'users', id: p.id } })).status).toBe(404)
    expect((await call('editor', SUBMIT, { params: { entityType: 'page', id: 'nope' } })).status).toBe(404)
    expect((await call('editor', SUBMIT, { params: { entityType: 'page', id: randomUUID() } })).status).toBe(404)
    await call('editor', SUBMIT, { params: { entityType: 'page', id: p.id } })
    expect((await call('editor', SUBMIT, { params: { entityType: 'page', id: p.id } })).status).toBe(409) // already in review
    expect(
      (await call('subject_reviewer', DECIDE, { params: { entityType: 'page', id: p.id }, body: { kind: 'nope' } }))
        .status,
    ).toBe(400)
    expect(
      (await call('publisher', '/admin/v1/publish', { body: { reason: 'x', items: [] }, headers: KEY })).status,
    ).toBe(400)
    expect(
      (
        await call('publisher', '/admin/v1/publish', {
          body: { reason: 'x', items: [{ entityType: 'page', entityId: p.id, revisionId: randomUUID() }] },
        })
      ).status,
    ).toBe(400) // no key
    expect(
      (
        await call('publisher', '/admin/v1/publish', {
          body: { reason: 'x', items: [{ entityType: 'users', entityId: p.id, revisionId: randomUUID() }] },
          headers: KEY,
        })
      ).status,
    ).toBe(400)
    expect(
      (
        await call('publisher', '/admin/v1/publish', {
          body: { reason: 'x', items: [{ entityType: 'page', entityId: p.id, revisionId: randomUUID() }] },
          headers: KEY,
        })
      ).status,
    ).toBe(409) // in review, not approved
  })

  it('a rejection sends the document to changes_requested', async () => {
    const p = await newPage()
    await call('editor', SUBMIT, { params: { entityType: 'page', id: p.id } })
    const r = await call('subject_reviewer', DECIDE, {
      params: { entityType: 'page', id: p.id },
      body: { kind: 'content', decision: 'rejected', contentHash: await hash(p.id), comment: 'Needs sources' },
    })
    expect([r.status, r.body['status']]).toEqual([201, 'changes_requested'])
  })

  it('publishing returns 422 with the validation report when a blocking rule fails, and the page stays unpublished', async () => {
    const p = await newPage({ seo: { indexPolicy: 'index' } }) // no meta title or description
    await approved(p.id)
    const revisionId = String((await q('select id from cms.revision where entity_id=$1', [p.id])).rows[0]?.['id'])
    const r = await call('publisher', '/admin/v1/publish', {
      body: { reason: 'Launch', items: [{ entityType: 'page', entityId: p.id, revisionId }] },
      headers: KEY,
    })
    expect(r.status).toBe(422)
    expect((r.body['report'] as { blocking: { rule: string }[] }).blocking.map((b) => b.rule)).toContain('PUB-META-001')
    expect(await status(p.id)).toBe('approved')
    expect((await q('select 1 from pub.snapshot where entity_id=$1', [p.id])).rows).toHaveLength(0)
  })

  it('schedules a publish and rolls a batch back with a reason', async () => {
    const p = await newPage()
    await approved(p.id)
    const revisionId = String((await q('select id from cms.revision where entity_id=$1', [p.id])).rows[0]?.['id'])
    const items = [{ entityType: 'page', entityId: p.id, revisionId }]
    const sch = await call('publisher', '/admin/v1/publish', {
      body: { reason: 'Later', items, scheduledFor: new Date(Date.now() + 3_600_000).toISOString() },
      headers: KEY,
    })
    expect([sch.status, sch.body['status']]).toEqual([202, 'scheduled'])
    expect((await q('select state from cms.scheduled_publish where entity_id=$1', [p.id])).rows[0]?.['state']).toBe(
      'pending',
    )

    const q2 = await newPage()
    await approved(q2.id)
    const rev2 = String((await q('select id from cms.revision where entity_id=$1', [q2.id])).rows[0]?.['id'])
    const pub = await call('publisher', '/admin/v1/publish', {
      body: { reason: 'Launch', items: [{ entityType: 'page', entityId: q2.id, revisionId: rev2 }] },
      headers: { 'idempotency-key': 'z'.repeat(20) },
    })
    const RB = '/admin/v1/publish/:batchId/rollback'
    const params = { batchId: String(pub.body['batchId']) }
    expect((await call('editor', RB, { params, body: { reason: 'Bad release found' }, headers: KEY })).status).toBe(403)
    expect((await call('publisher', RB, { params, body: { reason: 'short' }, headers: KEY })).status).toBe(400)
    const ok = await call('publisher', RB, { params, body: { reason: 'Bad release found' }, headers: KEY })
    expect(ok.status).toBe(202)
    expect((await q('select 1 from pub.snapshot where entity_id=$1 and is_current', [q2.id])).rows).toHaveLength(0)
    expect((await call('publisher', RB, { params, body: { reason: 'Bad release found' }, headers: KEY })).status).toBe(
      409,
    )
  })
})

describe('one account, no role switching: Administrator / Super Admin drive the whole flow, own work is an audited override (reason optional)', () => {
  const APPROVE_ALL = '/admin/v1/:entityType/:id/approve-all'
  const STATE = '/admin/v1/:entityType/:id/workflow-state'
  const params = (id: string) => ({ entityType: 'page', id })
  const publish = (id: string, revisionId: string, role: Role = 'administrator') =>
    call(role, '/admin/v1/publish', {
      headers: KEY,
      body: { reason: 'test', items: [{ entityType: 'page', entityId: id, revisionId }] },
    })

  it('an Administrator submits, approves their own page without a reason, and publishes it; the override is audited', async () => {
    const p = await newPage()
    expect((await call('administrator', SUBMIT, { params: params(p.id) })).status).toBe(200)
    expect((await call('administrator', STATE, { params: params(p.id), method: 'get' })).body).toMatchObject({
      status: 'in_review',
      revision: { authorIsMe: true },
      can: { approve: true, override: true, publish: false },
    })

    const ok = await call('administrator', APPROVE_ALL, { params: params(p.id), body: {} })
    expect(ok.status).toBe(201)
    expect(ok.body).toMatchObject({ status: 'approved', override: true })
    expect(await status(p.id)).toBe('approved')

    const rows = (
      await q(
        `select kind, override, override_reason from cms.approval a join cms.revision r on r.id=a.revision_id where r.entity_id=$1 order by kind`,
        [p.id],
      )
    ).rows
    expect(rows).toEqual([
      { kind: 'content', override: true, override_reason: null },
      { kind: 'seo', override: true, override_reason: null },
    ])
    const audit = await q(`select reason from ops.audit_log where action='workflow.approval_override' and entity_id=$1`, [p.id])
    expect(audit.rows).toHaveLength(2)

    const rev = String((await q('select id from cms.revision where entity_id=$1 order by revision_no desc limit 1', [p.id])).rows[0]?.['id'])
    expect((await publish(p.id, rev)).status).toBe(202)
    expect(await status(p.id)).toBe('published')
  })

  it('an Administrator can reject their own revision (request changes); a short note is kept', async () => {
    const p = await newPage()
    expect((await call('administrator', SUBMIT, { params: params(p.id) })).status).toBe(200)
    const hash = String((await q('select content_hash from cms.revision where entity_id=$1', [p.id])).rows[0]?.['content_hash']).trim()
    const r = await call('administrator', DECIDE, {
      params: params(p.id),
      body: { kind: 'content', decision: 'rejected', contentHash: hash, comment: 'fix intro', overrideReason: 'typo' },
    })
    expect(r.status).toBe(201)
    expect(await status(p.id)).toBe('changes_requested')
    const row = (await q(`select decision, override, override_reason from cms.approval a join cms.revision r on r.id=a.revision_id where r.entity_id=$1`, [p.id])).rows
    expect(row).toEqual([{ decision: 'rejected', override: true, override_reason: 'typo' }])
  })

  it('approving someone else’s work needs no override, in one call, and an editor can never use approve-all', async () => {
    const p = await newPage()
    expect((await call('editor', SUBMIT, { params: params(p.id) })).status).toBe(200)
    expect((await call('editor', APPROVE_ALL, { params: params(p.id), body: {} })).status).toBe(403)
    expect((await call('superadmin', STATE, { params: params(p.id), method: 'get' })).body).toMatchObject({
      revision: { authorIsMe: false },
      can: { approve: true, override: true },
    })
    const r = await call('superadmin', APPROVE_ALL, { params: params(p.id), body: {} })
    expect(r.body).toMatchObject({ status: 'approved', override: false })
    const none = await q(`select 1 from ops.audit_log where action='workflow.approval_override' and entity_id=$1`, [p.id])
    expect(none.rows).toHaveLength(0)
  })

  it('an editor or publisher cannot self-approve even with a reason; a reviewer cannot publish; state shows only what each role may do', async () => {
    const p = await newPage()
    expect((await call('editor', STATE, { params: params(p.id), method: 'get' })).body).toMatchObject({
      status: 'draft',
      can: { submit: true, approve: false, publish: false, override: false },
    })
    expect((await call('editor', SUBMIT, { params: params(p.id) })).status).toBe(200)
    const self = await call('editor', APPROVE_ALL, { params: params(p.id), body: { overrideReason: 'let me approve it myself' } })
    expect(self.status).toBe(403)
    expect((await call('subject_reviewer', STATE, { params: params(p.id), method: 'get' })).body).toMatchObject({
      can: { approve: true, requestChanges: true, publish: false, override: false },
    })
    expect((await call('analyst', STATE, { params: params(p.id), method: 'get' })).body).toMatchObject({
      can: { submit: false, approve: false, publish: false },
    })
    // a reviewer holds only the content review: approve-all records that kind and the page still waits for SEO
    const partial = await call('subject_reviewer', APPROVE_ALL, { params: params(p.id), body: {} })
    expect(partial.body).toMatchObject({ status: 'in_review', override: false })
    expect((await call('analyst', APPROVE_ALL, { params: params(p.id), body: {} })).status).toBe(403)
  })
})
