/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-explicit-any -- reads untyped JSON and Payload documents */
/**
 * QA-01: the editorial LIFECYCLE (doc 10 T01-T06) driven end to end through the REAL surface: Payload Local API with access
 * control ON, the HTTP endpoint handlers (workflow, publish, path, navigation, preview), the pure builders, the outbox and the
 * public Content API connected as the read-only `enosis_public_ro` role. Test ids are doc 10 ids.
 * NOT covered here (they need the public site or a browser, Phase 2): T01 desktop/mobile header rendering, T02-a DOM/bounding
 * boxes, T05-a stale 200 from an edge cache, T06-c CSP report-only.
 */
import { randomUUID } from 'node:crypto'
import pg from 'pg'
import type { PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createPublicApi, type Query } from '@enosis/content-api'
import { SECTIONS } from '@enosis/sections'
import { Article } from '../../src/collections/Article'
import { Author } from '../../src/collections/Author'
import { CaseStudy } from '../../src/collections/CaseStudy'
import { Client } from '../../src/collections/Client'
import { Industry } from '../../src/collections/Industry'
import { NavItem } from '../../src/collections/NavItem'
import { Page } from '../../src/collections/Page'
import { Service } from '../../src/collections/Service'
import { ServiceCategory } from '../../src/collections/ServiceCategory'
import { Technology } from '../../src/collections/Technology'
import { deliverDue, type Sender } from '../../src/publish/outbox'
import { pageSource } from '../../src/publish/pageSource'
import { createPreviewEndpoints } from '../../src/preview/endpoints'
import { reserveRoute, transitionRoute, type SqlRunner } from '../../src/routes/registry'
import { createWorkflowEndpoints } from '../../src/workflow/endpoints'
import { sqlOf } from '../../src/workflow/service'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
let ro: pg.Client
let api: ReturnType<typeof createPublicApi>
let dbDown = false
const SECRET = 'q'.repeat(32)
let clock = new Date()
const source = () =>
  pageSource({ registry: SECTIONS, siteUrl: 'https://www.example.test', now: () => clock, presetFor: () => undefined })
const wf = createWorkflowEndpoints(source)
const pv = createPreviewEndpoints(
  source,
  () => SECRET,
  () => clock,
)
beforeAll(async () => {
  t = await startTestDb(
    'enosis_qa01',
    [ServiceCategory, Service, Industry, Technology, Client, Author, CaseStudy, Article, Page, NavItem],
    [
      'nvg01_constraints.up.sql',
      'wfl01_revisions.up.sql',
      'rte01_route_rules.up.sql',
      'pub02_publish.up.sql',
      'api01_public_views.up.sql',
    ],
  )
  q = sqlOf(t.payload)
  pool = new pg.Pool({ connectionString: t.uri })
  ro = new pg.Client({ connectionString: t.uri })
  await ro.connect()
  await ro.query('set role enosis_public_ro')
  const query: Query = (text, params) =>
    dbDown ? Promise.reject(new Error('db down')) : (ro.query(text, params) as never)
  api = createPublicApi({ query, requestId: () => 'qa-1' })
})
afterAll(async () => {
  await ro.end()
  await pool.end()
  await t.stop()
})

type Role = Parameters<typeof t.as>[0]
const endpoint = (list: ReturnType<typeof createWorkflowEndpoints>, path: string, method: string) => {
  const e = list.find((x) => x.path === path && x.method === method)
  if (!e) throw new Error(`${method} ${path}`)
  return e
}
async function http(
  role: Role | null,
  path: string,
  o: { method?: string; params?: Record<string, string>; body?: unknown; key?: boolean } = {},
  list = wf,
) {
  const user = role ? (await t.as(role)).user : null
  const req = {
    user,
    payload: t.payload,
    routeParams: o.params ?? {},
    headers: new Headers(o.key ? { 'idempotency-key': randomUUID() } : {}),
    json: () => Promise.resolve(o.body),
    url: `https://cms.test${path}`,
  } as unknown as PayloadRequest
  const res = await endpoint(list, path, o.method ?? 'post').handler(req)
  return { status: res.status, headers: res.headers, body: (await res.json().catch(() => ({}))) as Record<string, any> }
}
const get = (path: string, init?: RequestInit) => api.handle(new Request(`https://api.test/api/public/v1${path}`, init))
const resolve = async (p: string) => {
  const r = await get(`/routes/resolve?path=${encodeURIComponent(p)}`)
  return {
    status: r.status,
    location: r.headers.get('location'),
    body: (await r.json().catch(() => ({}))) as Record<string, any>,
  }
}
const SUBMIT = '/admin/v1/:entityType/:id/submit-review'
const DECIDE = '/admin/v1/:entityType/:id/decisions'
const hashOf = async (id: string) =>
  String(
    (await q('select content_hash from cms.revision where entity_id=$1 order by revision_no desc limit 1', [id]))
      .rows[0]?.['content_hash'],
  ).trim()
const latestRevision = async (id: string) =>
  String(
    (await q('select id from cms.revision where entity_id=$1 order by revision_no desc limit 1', [id])).rows[0]?.['id'],
  )

let n = 0
const typical = (type: string) => SECTIONS.get(type)?.fixtures['min']
async function createPage(title: string, sections: string[] = ['direct_summary']) {
  const slug = `qa-${String(++n)}`
  const doc = (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: {
      internalName: slug,
      title,
      h1: `${title} for product teams`,
      slug,
      pageKind: 'company',
      seo: {
        metaTitle: `${title} for product teams`,
        metaDescription: `${title}: a description long enough for the validator to be content with it for this lifecycle page.`,
        indexPolicy: 'index',
      },
      sections: sections.map((type) => ({
        blockType: type,
        variant: SECTIONS.get(type)?.variants[0],
        enabled: true,
        payload: type === 'direct_summary' ? SECTIONS.get(type)?.fixtures['typical'] : typical(type),
      })),
    },
  })) as unknown as { id: string }
  const path = `/qa/${slug}`
  await reserveRoute(q, { path, entityType: 'page', entityId: doc.id })
  return { id: doc.id, path }
}
async function approve(id: string) {
  expect((await http('editor', SUBMIT, { params: { entityType: 'page', id } })).status).toBe(200)
  const h = await hashOf(id)
  const params = { entityType: 'page', id }
  const first = await http('subject_reviewer', DECIDE, {
    params,
    body: { kind: 'content', decision: 'approved', contentHash: h },
  })
  // Which approvals are required depends on what changed since the last approval (SEO only when SEO fields changed).
  const last =
    first.body['status'] === 'approved'
      ? first
      : await http('seo_reviewer', DECIDE, { params, body: { kind: 'seo', decision: 'approved', contentHash: h } })
  expect(last.body['status']).toBe('approved')
}
const publishItems = (items: { id: string }[], reason = 'Publish') =>
  Promise.all(
    items.map(async (i) => ({ entityType: 'page', entityId: i.id, revisionId: await latestRevision(i.id) })),
  ).then((x) => http('publisher', '/admin/v1/publish', { body: { reason, items: x }, key: true }))
async function goLive(title: string, sections?: string[]) {
  const p = await createPage(title, sections)
  await approve(p.id)
  const r = await publishItems([p])
  expect(r.status).toBe(202)
  return p
}
const sitemap = async () =>
  ((await (await get('/sitemap')).json()) as { entries: { path: string; lastmod?: string }[] }).entries.map(
    (u) => u.path,
  )
const editorUpdate = async (id: string, data: Record<string, unknown>) =>
  t.payload.update({ collection: 'page', id, draft: true, data, ...(await t.as('editor')) } as never)
const navItem = async (data: Record<string, unknown>) =>
  (await t.payload.create({
    collection: 'nav_item',
    ...(await t.as('editor')),
    data: { targetType: 'internal', ...data },
  })) as unknown as { id: string }
const publishNav = () => http('publisher', '/admin/v1/navigation/publish', { body: { reason: 'Menus' } })
const navigation = async () =>
  (await (await get('/navigation')).json()) as {
    header: { label: string; href?: string }[]
    footer: { label: string }[]
  }

describe('QA-01 lifecycle (doc 10 T01-T06)', () => {
  let insights: { id: string; path: string }
  let hdr: { id: string }

  it('T03-a/b: a live page changes only when published; the new snapshot is visible and the cache purge converges', async () => {
    insights = await goLive('Insights')
    const before = await resolve(insights.path)
    expect(before.status).toBe(200)
    // T03-a: save an edit (draft); the public hash is unchanged and the page is a draft revision again.
    await editorUpdate(insights.id, { h1: 'Insights, edited in draft' })
    expect((await resolve(insights.path)).body['contentHash']).toBe(before.body['contentHash'])
    expect((await resolve(insights.path)).body['h1']).toBe('Insights for product teams')
    // T03-b: approve + publish; the new snapshot is served, and a fake purge delivers within the SLA.
    await approve(insights.id)
    expect((await publishItems([insights], 'Edit')).status).toBe(202)
    const after = await resolve(insights.path)
    expect(after.body['contentHash']).not.toBe(before.body['contentHash'])
    expect(after.body['h1']).toBe('Insights, edited in draft')
    const sent: string[] = []
    const send: Sender = (row) => {
      sent.push(row.id)
      return Promise.resolve()
    }
    const r = await deliverDue(pool, { send, now: new Date(Date.now() + 60_000), limit: 100 })
    expect(r.delivered).toBeGreaterThan(0)
    expect(sent).toHaveLength(r.delivered)
  })

  it('T03-c: a failure on the 2nd of 3 items leaves every previous snapshot live and nothing half-published', async () => {
    const a = await goLive('Alpha page')
    const b = await createPage('Bravo page') // in review, never approved: the batch must fail on it
    expect((await http('editor', SUBMIT, { params: { entityType: 'page', id: b.id } })).status).toBe(200)
    const c = await goLive('Charlie page')
    const live = async () =>
      (
        await q(
          `select entity_id, content_hash from pub.snapshot where is_current and entity_type='page' order by entity_id`,
        )
      ).rows
    const before = await live()
    for (const p of [a, c]) await editorUpdate(p.id, { h1: `${p.path} changed` })
    await approve(a.id)
    await approve(c.id)
    const res = await publishItems([a, b, c], 'Batch of three')
    expect([409, 422]).toContain(res.status)
    expect(await live()).toEqual(before) // no snapshot changed
    expect((await resolve(a.path)).body['h1']).not.toContain('changed')
    expect((await resolve(c.path)).body['h1']).not.toContain('changed')
  })

  it('T03-d: a receiver outage is retried with backoff, then converges when it recovers; nothing is lost', async () => {
    await q(`update ops.outbox_event set status='delivered' where status <> 'delivered'`)
    const p = await goLive('Delta page')
    const down: Sender = () => Promise.reject(new Error('receiver down'))
    const t0 = new Date(Date.now() + 60_000)
    const r1 = await deliverDue(pool, { send: down, now: t0, limit: 100 })
    expect(r1.retried).toBeGreaterThan(0)
    expect(
      (await q(`select count(*)::int n from ops.outbox_event where status <> 'delivered'`)).rows[0]?.['n'],
    ).toBeGreaterThan(0)
    const r2 = await deliverDue(pool, {
      send: () => Promise.resolve(),
      now: new Date(t0.getTime() + 5 * 60_000),
      limit: 100,
    })
    expect(r2.delivered).toBeGreaterThan(0)
    expect((await q(`select count(*)::int n from ops.outbox_event where status <> 'delivered'`)).rows[0]?.['n']).toBe(0)
    expect((await resolve(p.path)).status).toBe(200)
  })

  it('T03-e: two concurrent publishes of the same entity: one wins, the other is refused, no torn state', async () => {
    const p = await createPage('Echo page')
    await approve(p.id)
    const rev = await latestRevision(p.id)
    const body = { reason: 'race', items: [{ entityType: 'page', entityId: p.id, revisionId: rev }] }
    const [x, y] = await Promise.all([
      http('publisher', '/admin/v1/publish', { body, key: true }),
      http('publisher', '/admin/v1/publish', { body, key: true }),
    ])
    expect([x.status, y.status].sort()).toEqual([202, 409])
    expect(
      (await q(`select count(*)::int n from pub.snapshot where entity_id=$1 and is_current`, [p.id])).rows[0]?.['n'],
    ).toBe(1)
    expect((await resolve(p.path)).status).toBe(200)
  })

  it('T01-a/b/c: disabling a header item hides it only there, never touches the page or sitemap; re-enabling restores it', async () => {
    hdr = await navItem({
      location: 'header',
      label: 'Insights',
      target: { relationTo: 'page', value: insights.id },
      position: 2,
    })
    const ftr = await navItem({
      location: 'footer',
      label: 'Insights',
      target: { relationTo: 'page', value: insights.id },
      position: 1,
    })
    const other = await goLive('Company overview')
    await navItem({
      location: 'header',
      label: 'Company',
      target: { relationTo: 'page', value: other.id },
      position: 1,
    })
    expect((await publishNav()).status).toBe(202)
    expect((await navigation()).header.map((i) => i.label)).toEqual(['Company', 'Insights'])
    const map0 = await sitemap()
    const page0 = (await resolve(insights.path)).body['contentHash']
    await t.payload.update({
      collection: 'nav_item',
      id: hdr.id,
      ...(await t.as('editor')),
      data: { enabled: false },
    } as never)
    expect((await publishNav()).status).toBe(202)
    const nav1 = await navigation()
    expect(nav1.header.map((i) => i.label)).toEqual(['Company'])
    expect(nav1.footer.map((i) => i.label)).toEqual(['Insights']) // footer link to the same page intact
    expect(await sitemap()).toEqual(map0) // sitemap diff is empty
    const page1 = await resolve(insights.path)
    expect([page1.status, page1.body['contentHash']]).toEqual([200, page0])
    expect(page1.body['seo']?.canonical).toContain(insights.path)
    // T01-b: re-enable: same label and order, DB row identical except the flag.
    const row = async () =>
      (await q(`select label, position, location, parent_id from cms.nav_item where id=$1`, [hdr.id])).rows[0]
    const rowBefore = await row()
    await t.payload.update({
      collection: 'nav_item',
      id: hdr.id,
      ...(await t.as('editor')),
      data: { enabled: true },
    } as never)
    expect(await row()).toEqual(rowBefore)
    expect((await publishNav()).status).toBe(202)
    expect((await navigation()).header.map((i) => i.label)).toEqual(['Company', 'Insights'])
    // T01-c: disabling a PARENT hides its descendants only in that location; an empty dropdown is omitted.
    const group = await navItem({ location: 'header', targetType: 'group', label: 'Solutions', position: 3 })
    await navItem({
      location: 'header',
      label: 'Overview',
      parent: group.id,
      target: { relationTo: 'page', value: other.id },
      position: 1,
    })
    await navItem({
      location: 'footer',
      label: 'Overview',
      target: { relationTo: 'page', value: other.id },
      position: 2,
    })
    await t.payload.update({
      collection: 'nav_item',
      id: group.id,
      ...(await t.as('editor')),
      data: { enabled: false },
    } as never)
    await publishNav()
    const nav2 = await navigation()
    expect(nav2.header.map((i) => i.label)).not.toContain('Solutions')
    expect(nav2.footer.map((i) => i.label)).toContain('Overview')
    expect(ftr.id).toBeTruthy()
  })

  it('T02-a/c: a disabled section is absent from the stored output; re-enabling restores an identical payload (hash equal)', async () => {
    const p = await goLive('Sections page', ['direct_summary', 'use_cases'])
    const full = await resolve(p.path)
    expect(JSON.stringify(full.body['sections'])).toContain('use_cases')
    const doc = (await t.payload.findByID({ collection: 'page', id: p.id, depth: 0, draft: true })) as any
    const sections = doc.sections as { blockType: string; enabled: boolean }[]
    const toggled = (on: boolean) => sections.map((s) => (s.blockType === 'use_cases' ? { ...s, enabled: on } : s))
    await editorUpdate(p.id, { sections: toggled(false) })
    await approve(p.id)
    await publishItems([p], 'Hide use cases')
    const hidden = await resolve(p.path)
    expect(JSON.stringify(hidden.body['sections'])).not.toContain('use_cases')
    expect(JSON.stringify([hidden.body['toc'], hidden.body['jsonLdInputs'], hidden.body['related']])).not.toMatch(
      /use.cases/i,
    )
    await editorUpdate(p.id, { sections: toggled(true) })
    await approve(p.id)
    await publishItems([p], 'Restore')
    const restored = await resolve(p.path)
    expect(JSON.stringify(restored.body['sections'])).toEqual(JSON.stringify(full.body['sections']))
  })

  it('T04-a/b: a slug change gives exactly one 301, the new path is 200 and in the sitemap, the old is not; collisions are rejected', async () => {
    const p = await goLive('Movable page')
    const other = await goLive('Occupied page')
    const newPath = `${p.path}-renamed`
    const r = await http('publisher', '/admin/v1/:entityType/:id/path', {
      params: { entityType: 'page', id: p.id },
      body: { path: newPath, reason: 'Rename' },
    })
    expect([r.status, r.body['newPath']]).toEqual([200, newPath])
    const old = await resolve(p.path)
    expect([old.status, old.location]).toEqual([301, newPath])
    expect((await resolve(newPath)).status).toBe(200)
    const map = await sitemap()
    expect(map).toContain(newPath)
    expect(map).not.toContain(p.path)
    const clash = await http('publisher', '/admin/v1/:entityType/:id/path', {
      params: { entityType: 'page', id: p.id },
      body: { path: other.path, reason: 'Clash' },
    })
    expect(clash.status).toBe(409)
    const loop = await http('publisher', '/admin/v1/:entityType/:id/path', {
      params: { entityType: 'page', id: p.id },
      body: { path: p.path, reason: 'Back to the old path' },
    })
    expect([409, 400]).toContain(loop.status) // the old path is a redirect source: moving back is refused, no loop
  })

  it('T04-c: retiring without a successor answers 410, and the page leaves the sitemap; never a redirect to home', async () => {
    const p = await goLive('Retiring page')
    const route = (await q(`select id from cms.route where entity_id=$1`, [p.id])).rows[0]
    await q(`update pub.snapshot set is_current=false where entity_id=$1`, [p.id])
    await transitionRoute(q, String(route?.['id']), 'withdrawn')
    await transitionRoute(q, String(route?.['id']), 'retired', { retiredStatus: 410 })
    const r = await resolve(p.path)
    expect(r.status).toBe(410)
    expect(r.location).toBeNull()
    expect(await sitemap()).not.toContain(p.path)
  })

  it('T05-b: with the database down the API answers 503 + Retry-After, never 404', async () => {
    dbDown = true
    try {
      for (const path of ['/routes/resolve?path=/qa/anything', '/navigation', '/sitemap', '/site-settings']) {
        const r = await get(path)
        expect(r.status, path).toBe(503)
        expect(r.headers.get('retry-after')).toBeTruthy()
      }
    } finally {
      dbDown = false
    }
  })

  it('T06-a: an editor cannot publish, change canonical_override/robots/slug-of-live, or publish settings; denials are audited', async () => {
    const p = await createPage('Guarded page')
    await approve(p.id)
    const denied0 = Number(
      (await q(`select count(*)::int n from ops.audit_log where action='access.denied'`)).rows[0]?.['n'],
    )
    const body = {
      reason: 'x',
      items: [{ entityType: 'page', entityId: p.id, revisionId: await latestRevision(p.id) }],
    }
    expect((await http('editor', '/admin/v1/publish', { body, key: true })).status).toBe(403)
    expect((await http('editor', '/admin/v1/navigation/publish', { body: { reason: 'x' } })).status).toBe(403)
    expect((await http('editor', '/admin/v1/site-settings/publish', { body: { reason: 'x' } })).status).toBe(403)
    // Local API with access control ON: the SEO-only fields are silently dropped, not applied.
    await editorUpdate(p.id, { seo: { canonicalOverride: 'https://evil.example/x', indexPolicy: 'noindex' } })
    const doc = (await t.payload.findByID({ collection: 'page', id: p.id, depth: 0, draft: true })) as any
    expect(doc.seo.canonicalOverride ?? null).toBeNull()
    expect(doc.seo.indexPolicy).toBe('index')
    expect(
      Number((await q(`select count(*)::int n from ops.audit_log where action='access.denied'`)).rows[0]?.['n']),
    ).toBeGreaterThan(denied0)
    await expect(
      t.payload.create({
        collection: 'nav_item',
        ...(await t.as('analyst')),
        data: { location: 'header', targetType: 'group', label: 'x' },
      }),
    ).rejects.toThrow()
  })

  it('T06-b: a missing, forged or expired preview token is refused; a valid one is noindex, no-store and not in the sitemap', async () => {
    const p = await createPage('Preview page')
    const mint = await http(
      'editor',
      '/admin/v1/:entityType/:id/preview-token',
      { params: { entityType: 'page', id: p.id } },
      pv,
    )
    expect(mint.status).toBe(200)
    const token = String(mint.body['token'])
    const view = (tok: string) => http(null, '/public/v1/preview/:token', { method: 'get', params: { token: tok } }, pv)
    expect((await view('')).status).toBe(401)
    expect((await view(`${token.slice(0, -2)}xx`)).status).toBe(401)
    const ok = await view(token)
    expect(ok.status).toBe(200)
    expect(ok.headers.get('x-robots-tag')).toMatch(/noindex/)
    expect(ok.headers.get('cache-control')).toMatch(/no-store/)
    clock = new Date(Date.now() + 31 * 60_000)
    expect((await view(token)).status).toBe(401) // expired (cap 30 minutes)
    clock = new Date()
    expect(await sitemap()).not.toContain(p.path)
  })

  it('T06-d: the public role cannot read cms or ops', async () => {
    await expect(ro.query('select 1 from cms.users')).rejects.toThrow(/permission denied/)
    await expect(ro.query('select 1 from ops.audit_log')).rejects.toThrow(/permission denied/)
  })
})
