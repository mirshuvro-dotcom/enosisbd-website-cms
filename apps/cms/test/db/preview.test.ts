import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SECTIONS } from '@enosis/sections'
import type { PayloadRequest } from 'payload'
import { Page } from '../../src/collections/Page'
import { createPreviewEndpoints } from '../../src/preview/endpoints'
import { pageSource } from '../../src/publish/pageSource'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { sqlOf } from '../../src/workflow/service'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let q: SqlRunner
let clock = new Date('2026-06-01T10:00:00Z')
const SECRET = 'v'.repeat(32)
const source = () =>
  pageSource({ registry: SECTIONS, siteUrl: 'https://www.example.test', now: () => clock, presetFor: () => undefined })
const endpoints = createPreviewEndpoints(
  source,
  () => SECRET,
  () => clock,
)
const find = (path: string, method: string) => {
  const e = endpoints.find((x) => x.path === path && x.method === method)
  if (!e) throw new Error(path)
  return e
}
beforeAll(async () => {
  t = await startTestDb(
    'enosis_pvw',
    [Page],
    ['wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql'],
  )
  q = sqlOf(t.payload)
})
afterAll(async () => {
  await t.stop()
})

type Role = Parameters<typeof t.as>[0]
async function mint(role: Role | null, entityType: string, id: string) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
  const user = role ? (await t.as(role)).user : null
  const req = {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload user type contains `any`
    user,
    payload: t.payload,
    routeParams: { entityType, id },
    headers: new Headers(),
  } as unknown as PayloadRequest
  const res = await find('/admin/v1/:entityType/:id/preview-token', 'post').handler(req)
  return { status: res.status, body: (await res.json()) as Record<string, string> }
}
async function view(token: string, query = '') {
  const req = {
    user: null,
    payload: t.payload,
    routeParams: { token },
    headers: new Headers(),
    url: `https://cms.test/api/public/v1/preview/x${query}`,
  } as unknown as PayloadRequest
  const res = await find('/public/v1/preview/:token', 'get').handler(req)
  return { status: res.status, headers: res.headers, body: (await res.json()) as Record<string, any> } // eslint-disable-line @typescript-eslint/no-explicit-any
}
let n = 0
async function draft(o: Record<string, unknown> = {}) {
  const slug = `pv-${String(++n)}`
  const doc = (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: {
      internalName: slug,
      title: 'Preview me',
      h1: 'Original heading',
      slug,
      pageKind: 'company',
      seo: {
        metaTitle: 'Preview me',
        metaDescription:
          'A description long enough for the validator to be content with it for this preview test page.',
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
  await reserveRoute(q, { path: `/pv/${slug}`, entityType: 'page', entityId: doc.id })
  return doc.id
}
const counts = async () =>
  (await q(`select (select count(*) from cms.revision) r, (select count(*) from pub.snapshot) s`)).rows[0]

describe('PVW-01 preview', () => {
  it('mints a token for a readable draft; unauthenticated is 401, unknown entity or type 404', async () => {
    const id = await draft()
    expect((await mint(null, 'page', id)).status).toBe(401)
    expect((await mint('editor', 'page', randomUUID())).status).toBe(404)
    expect((await mint('editor', 'nav_item', id)).status).toBe(404)
    const ok = await mint('editor', 'page', id)
    expect(ok.status).toBe(200)
    expect(Date.parse(ok.body['expiresAt'] ?? '') - clock.getTime()).toBe(900_000)
  })

  it('renders the LIVE DRAFT with the publish builder, noindex and no-store, and writes nothing', async () => {
    const id = await draft()
    const { body } = await mint('editor', 'page', id)
    const before = await counts()
    const r = await view(body['token'] ?? '')
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ preview: true, entityId: id, h1: 'Original heading' })
    expect(r.body['sections']).toHaveLength(1)
    expect(r.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    expect(r.headers.get('cache-control')).toBe('no-store')
    // edit the draft: the same token now shows the change (it is not a frozen copy)
    await t.payload.update({
      collection: 'page',
      id,
      ...(await t.as('editor')),
      draft: true,
      data: { h1: 'Edited heading' },
    } as never)
    expect((await view(body['token'] ?? '')).body['h1']).toBe('Edited heading')
    expect(await counts()).toEqual(before) // no revision, no snapshot: nothing a sitemap or approval could pick up
  })

  it('asOf shows scheduled sections as they will be on that date', async () => {
    const id = await draft({
      sections: [
        {
          blockType: 'direct_summary',
          variant: 'standard',
          enabled: true,
          payload: SECTIONS.get('direct_summary')?.fixtures['typical'],
        },
        {
          blockType: 'offering',
          variant: 'standard',
          enabled: true,
          visibleFrom: '2026-07-01T00:00:00Z',
          payload: SECTIONS.get('offering')?.fixtures['typical'],
        },
      ],
    })
    const { body } = await mint('editor', 'page', id)
    expect((await view(body['token'] ?? '')).body['sections']).toHaveLength(1)
    expect((await view(body['token'] ?? '', '?asOf=2026-07-02T00:00:00Z')).body['sections']).toHaveLength(2)
    expect((await view(body['token'] ?? '', '?asOf=nonsense')).status).toBe(400)
  })

  it('expired, forged and malformed tokens are 401 (and still noindex)', async () => {
    const id = await draft()
    const { body } = await mint('editor', 'page', id)
    const token = body['token'] ?? ''
    expect((await view(`${token.slice(0, -3)}AAA`)).status).toBe(401)
    expect((await view('garbage')).status).toBe(401)
    const forgedPart = Buffer.from(
      JSON.stringify({
        ...JSON.parse(Buffer.from(token.split('.')[0] ?? '', 'base64url').toString()),
        entityId: randomUUID(),
      }),
    ).toString('base64url')
    const forged = await view(`${forgedPart}.${token.split('.')[1] ?? ''}`)
    expect(forged.status).toBe(401)
    expect(forged.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    const keep = clock
    clock = new Date(clock.getTime() + 15 * 60 * 1000)
    try {
      expect((await view(token)).status).toBe(401)
    } finally {
      clock = keep
    }
    expect((await view(token)).status).toBe(200)
  })

  it('stops working when the actor loses access (MFA enrolment removed) after minting', async () => {
    const id = await draft()
    const { body } = await mint('editor', 'page', id)
    expect((await view(body['token'] ?? '')).status).toBe(200)
    await t.payload.update({
      collection: 'users',
      id: t.ids.editor,
      data: { mfaEnrolled: false },
      overrideAccess: true,
    })
    try {
      expect((await view(body['token'] ?? '')).status).toBe(401)
    } finally {
      await t.payload.update({
        collection: 'users',
        id: t.ids.editor,
        data: { mfaEnrolled: true },
        overrideAccess: true,
      })
    }
    expect((await view(body['token'] ?? '')).status).toBe(200)
  })
})
