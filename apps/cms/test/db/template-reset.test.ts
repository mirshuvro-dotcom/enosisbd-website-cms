import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SECTIONS, type Preset } from '@enosis/sections'
import type { PayloadRequest } from 'payload'
import { Page } from '../../src/collections/Page'
import { createTemplateResetEndpoint } from '../../src/workflow/templateReset'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_tplreset', [Page], ['wfl01_revisions.up.sql'])
})
afterAll(async () => {
  await t.stop()
})

const preset: Preset = {
  key: 'page-company',
  label: 'Company page',
  first: 'hero',
  entries: [
    { type: 'hero', rule: 'required' },
    { type: 'direct_summary', rule: 'required' },
    { type: 'faq', rule: 'forbidden' },
  ],
}
const endpoint = createTemplateResetEndpoint((k) => (k === preset.key ? preset : undefined))
const block = (type: string) => ({
  blockType: type,
  variant: SECTIONS.get(type)?.variants[0],
  enabled: true,
  schemaVersion: 1,
  payload: SECTIONS.get(type)?.fixtures['typical'],
})
let n = 0
async function newPage() {
  const slug = `reset-${String(++n)}`
  return (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: {
      internalName: slug,
      title: 'Cloud engineering',
      h1: 'Cloud engineering for product teams',
      slug,
      pageKind: 'company',
      sections: [block('faq'), block('direct_summary'), block('challenges')],
    },
  })) as unknown as { id: string; versionNo: number }
}
interface Body {
  applied?: boolean
  diff: { added: string[]; removed: { type: string }[] }
}
async function call(role: Parameters<typeof t.as>[0] | null, id: string, body: unknown) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
  const user = role ? (await t.as(role)).user : null
  const req = {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    user,
    payload: t.payload,
    routeParams: { entityType: 'page', id },
    headers: new Headers(),
    json: () => Promise.resolve(body),
  } as unknown as PayloadRequest
  const res = await endpoint.handler(req)
  return { status: res.status, body: (await res.json()) as Body }
}
const typesOf = async (id: string) =>
  (
    (await t.payload.findByID({
      collection: 'page',
      id,
      draft: true,
      depth: 0,
      ...(await t.as('editor')),
    })) as unknown as {
      sections: { blockType: string }[]
    }
  ).sections.map((s) => s.blockType)

describe('template reset (SCT-03)', () => {
  it('adds a disabled outline without removing, reordering or enabling existing rows', async () => {
    const page = await newPage()
    expect((await call('editor', page.id, { addMissing: true, versionNo: page.versionNo + 1 })).status).toBe(409)
    expect((await call('editor', page.id, { addMissing: true, versionNo: page.versionNo })).body.applied).toBe(true)
    const saved = (await t.payload.findByID({ collection: 'page', id: page.id, draft: true, depth: 0 })) as unknown as {
      sections: { blockType: string; enabled: boolean; payload: unknown }[]
    }
    expect(saved.sections.filter((row) => row.blockType !== 'hero').map((row) => row.blockType)).toEqual([
      'faq', 'direct_summary', 'challenges',
    ])
    expect(saved.sections.find((row) => row.blockType === 'hero')).toMatchObject({ enabled: false, payload: {} })
  })
  it('shows the plan without changing anything; unauthenticated is refused', async () => {
    const p = await newPage()
    expect((await call(null, p.id, {})).status).toBe(401)
    const r = await call('editor', p.id, {})
    expect(r.status).toBe(200)
    expect(r.body.applied).toBe(false)
    expect(r.body.diff.removed.map((x: { type: string }) => x.type).sort()).toEqual(['challenges', 'faq'])
    expect(r.body.diff.added).toEqual(['hero'])
    expect(await typesOf(p.id)).toEqual(['faq', 'direct_summary', 'challenges'])
  })

  it('confirm applies removals; added sections are reported, not created; a stale version is refused', async () => {
    const p = await newPage()
    const stale = await call('editor', p.id, { confirm: true, versionNo: p.versionNo + 5 })
    expect(stale.status).toBe(409)
    expect(await typesOf(p.id)).toEqual(['faq', 'direct_summary', 'challenges'])
    const done = await call('editor', p.id, { confirm: true, versionNo: p.versionNo })
    expect(done.status).toBe(200)
    expect(done.body.applied).toBe(true)
    expect(await typesOf(p.id)).toEqual(['direct_summary'])
    expect(done.body.diff.added).toEqual(['hero'])
  })

  it('a page with no preset for its template is refused', async () => {
    const p = await newPage()
    const other = createTemplateResetEndpoint(() => undefined)
    const req = {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
      user: (await t.as('editor')).user,
      payload: t.payload,
      routeParams: { entityType: 'page', id: p.id },
      headers: new Headers(),
      json: () => Promise.resolve({}),
    } as unknown as PayloadRequest
    expect((await other.handler(req)).status).toBe(422)
  })
})
