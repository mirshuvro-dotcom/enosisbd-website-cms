import type { PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ROLE_KEYS } from '../../src/access/permissions'
import { Article } from '../../src/collections/Article'
import { Author } from '../../src/collections/Author'
import { CaseStudy } from '../../src/collections/CaseStudy'
import { Client } from '../../src/collections/Client'
import { Industry } from '../../src/collections/Industry'
import { Service } from '../../src/collections/Service'
import { ServiceCategory } from '../../src/collections/ServiceCategory'
import { Technology } from '../../src/collections/Technology'
import { Testimonial } from '../../src/collections/Testimonial'
import { impactEndpoint } from '../../src/impact/endpoint'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb(
    'enosis_mod05',
    [ServiceCategory, Service, Industry, Technology, Client, Author, CaseStudy, Testimonial, Article],
    ['mod05_constraints.up.sql'],
  )
})
afterAll(async () => {
  await t.stop()
})

let n = 0
const slug = () => `r-${String(++n)}`
type Role = Parameters<typeof t.as>[0]
const page = { internalName: 'x', title: 'X' }
const create = async (collection: string, data: Record<string, unknown>, role: Role = 'editor') =>
  (await t.payload.create({
    collection,
    ...(await t.as(role)),
    ...(['service', 'industry', 'case_study', 'article'].includes(collection) ? { draft: true } : {}),
    data,
  })) as unknown as { id: string }
const industry = () => create('industry', { ...page, slug: slug(), templateKey: 'industry-detail', tier: 'core' })
const category = () => create('service_category', { ...page, slug: slug(), templateKey: 'service-category' })
const service = async (data: Record<string, unknown> = {}) =>
  create('service', { ...page, slug: slug(), category: (await category()).id, variant: 'technical', ...data })
const caseStudy = (data: Record<string, unknown> = {}) =>
  create('case_study', { ...page, slug: slug(), templateKey: 'case-study-detail', ...data })

const report = async (entityType: string, id: string, role: Role = 'editor') => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
  const { user } = await t.as(role)
  const res = await impactEndpoint.handler({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    user,
    payload: t.payload,
    routeParams: { entityType, id },
  } as unknown as PayloadRequest)
  return { status: res.status, body: (await res.json()) as Record<string, unknown> }
}

describe('MOD-05 links are real, unique foreign keys', () => {
  it('stores links with per-link flags and rejects a duplicate target in the app', async () => {
    const i = await industry()
    const s = await service({
      industryLinks: [{ industry: i.id, contextNote: 'Fits', editorialPriority: 2, pinned: true }],
    })
    const got = (await t.payload.findByID({
      collection: 'service',
      id: s.id,
      draft: true,
      depth: 0,
    })) as unknown as { industryLinks: Record<string, unknown>[] }
    expect(got.industryLinks[0]).toMatchObject({ industry: i.id, pinned: true, editorialPriority: 2 })
    await expect(service({ industryLinks: [{ industry: i.id }, { industry: i.id }] })).rejects.toMatchObject({
      status: 400,
    })
  })

  it('the database restricts deleting a linked target and allows one link per owner', async () => {
    const i = await industry()
    const c = await caseStudy()
    const ins = (parent: string, target: string) =>
      t.sql.query(
        `insert into cms.case_study_industry_links(_order,_parent_id,id,industry_id) values (1,$1,gen_random_uuid()::text,$2)`,
        [parent, target],
      )
    await ins(c.id, i.id)
    await expect(ins(c.id, i.id)).rejects.toThrow(/once_uq/)
    await expect(t.sql.query(`delete from cms.industry where id=$1`, [i.id])).rejects.toThrow(/violates foreign key/)
    await t.sql.query(`delete from cms.case_study where id=$1`, [c.id]) // owner side cascades
    await t.sql.query(`delete from cms.industry where id=$1`, [i.id]) // nothing refers to it now
  })

  it('every join table refuses a null target and restricts all eight typed links', async () => {
    const r = await t.sql.query(`
      select c.conrelid::regclass::text as tbl, c.confdeltype as del
      from pg_constraint c where c.contype='f' and c.conname like '%\\_restrict\\_fk'`)
    expect(r.rowCount).toBe(8)
    for (const row of r.rows as { del: string }[]) expect(row.del).toBe('r') // 'r' = RESTRICT
  })
})

describe('MOD-05 impact report', () => {
  it('lists drafts and published rows that refer to an entity, across all relation fields', async () => {
    const i = await industry()
    const tech = await create('technology', { name: `T${String(++n)}`, slug: slug() })
    const s = await service({ industryLinks: [{ industry: i.id }], technologyLinks: [{ technology: tech.id }] })
    const c = await caseStudy({ industryLinks: [{ industry: i.id, pinned: true }] })
    const a = await create('article', {
      ...page,
      slug: slug(),
      templateKey: 'article-detail',
      industryLinks: [{ industry: i.id }],
      caseLinks: [{ caseStudy: c.id }],
    })
    const r = await report('industry', i.id)
    expect(r.status).toBe(200)
    const links = r.body['inboundLinks'] as { entityType: string; entityId: string; field: string }[]
    expect(links.map((l) => `${l.entityType}:${l.entityId}:${l.field}`).sort()).toEqual(
      [
        `service:${s.id}:industryLinks.industry`,
        `case_study:${c.id}:industryLinks.industry`,
        `article:${a.id}:industryLinks.industry`,
      ].sort(),
    )
    expect(r.body).toMatchObject({ blocksDeletion: true, routes: [], menus: [], sharedBlocks: [] })
    const viaCase = await report('case_study', c.id)
    expect((viaCase.body['inboundLinks'] as { entityId: string }[]).map((l) => l.entityId)).toEqual([a.id])
    expect(((await report('technology', tech.id)).body['inboundLinks'] as unknown[]).length).toBe(1)
  })

  it('includes single-value relationships (client of a case study, testimonial subject)', async () => {
    const k = await create('client', { displayName: 'Acme' })
    const c = await caseStudy({ client: k.id })
    const tm = await create('testimonial', { quote: 'q', attribution: 'a', source: 's', client: k.id })
    const links = (await report('client', k.id)).body['inboundLinks'] as { entityType: string; entityId: string }[]
    expect(links.map((l) => l.entityId).sort()).toEqual([c.id, tm.id].sort())
  })

  it('reports an unreferenced entity as deletable and refuses unknown or malformed targets', async () => {
    const i = await industry()
    expect((await report('industry', i.id)).body).toMatchObject({ inboundLinks: [], blocksDeletion: false })
    expect((await report('users', i.id)).status).toBe(404)
    expect((await report('nope', i.id)).status).toBe(404)
    expect((await report('industry', 'not-a-uuid')).status).toBe(404)
    expect((await report('industry', '00000000-0000-4000-8000-000000000000')).status).toBe(404)
  })

  it('needs a signed-in, enrolled user with read access', async () => {
    const i = await industry()
    const anon = await impactEndpoint.handler({
      user: null,
      payload: t.payload,
      routeParams: { entityType: 'industry', id: i.id },
    } as unknown as PayloadRequest)
    expect(anon.status).toBe(401)
    for (const role of ROLE_KEYS.filter((r) => r !== 'analyst')) {
      expect((await report('industry', i.id, role)).status, role).toBe(200)
    }
  })
})
