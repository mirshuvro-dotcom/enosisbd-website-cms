import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ROLE_KEYS, can } from '../../src/access/permissions'
import { Industry } from '../../src/collections/Industry'
import { Service } from '../../src/collections/Service'
import { ServiceCategory } from '../../src/collections/ServiceCategory'
import { ServiceOffer } from '../../src/collections/ServiceOffer'
import { Technology } from '../../src/collections/Technology'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb(
    'enosis_mod02',
    [ServiceCategory, Service, ServiceOffer, Industry, Technology],
    ['mod02_constraints.up.sql'],
  )
})
afterAll(async () => {
  await t.stop()
})

let n = 0
const slug = () => `svc-${String(++n)}`
type Role = Parameters<typeof t.as>[0]
const category = async (role: Role = 'editor', data: Record<string, unknown> = {}) =>
  t.payload.create({
    collection: 'service_category',
    ...(await t.as(role)),
    draft: true,
    data: {
      internalName: 'cat',
      title: 'Quick-Start Services',
      slug: slug(),
      templateKey: 'service-category',
      ...data,
    },
  })
const service = async (categoryId: string | number, data: Record<string, unknown> = {}, role: Role = 'editor') =>
  t.payload.create({
    collection: 'service',
    ...(await t.as(role)),
    draft: true,
    data: {
      internalName: 'svc',
      title: 'AI Readiness Assessment',
      slug: slug(),
      templateKey: 'service-technical',
      category: categoryId,
      ...data,
    },
  })
const offer = async (parent: string | number, data: Record<string, unknown> = {}, role: Role = 'editor') =>
  t.payload.create({
    collection: 'service_offer',
    ...(await t.as(role)),
    data: { parentService: parent, name: `Offer ${String(++n)}`, ...data },
  })
const stored = async (collection: 'service' | 'service_offer' | 'service_category', id: string | number) =>
  (await t.payload.findByID({ collection, id, draft: true, depth: 0 })) as unknown as Record<string, unknown>

describe('MOD-02 service: variant drives the template', () => {
  it('creates a service with a variant and derives templateKey server-side', async () => {
    const c = await category()
    const s = await service(c.id, { variant: 'quickstart' }) // client sent service-technical; server overrides
    const row = await stored('service', s.id)
    expect(row['variant']).toBe('quickstart')
    expect(row['templateKey']).toBe('service-quickstart')
    await t.payload.update({
      collection: 'service',
      id: s.id,
      ...(await t.as('editor')),
      draft: true,
      data: { variant: 'engagement' },
    })
    expect((await stored('service', s.id))['templateKey']).toBe('service-engagement')
  })

  it('defaults to technical and rejects an unknown variant', async () => {
    const c = await category()
    expect((await stored('service', (await service(c.id)).id))['variant']).toBe('technical')
    await expect(service(c.id, { variant: 'fancy' })).rejects.toMatchObject({ status: 400 })
  })

  it('requires a category', async () => {
    await expect(service(undefined as unknown as string)).rejects.toMatchObject({ status: 400 })
  })
})

describe('MOD-02 constraints (taken from reference-schema.tests.sql)', () => {
  it('duplicate slug is rejected; the slug CHECK and NOT NULL hold even when bypassing the API', async () => {
    const c = await category()
    const s = slug()
    await service(c.id, { slug: s })
    await expect(service(c.id, { slug: s })).rejects.toBeInstanceOf(Error)
    const ins = (v: string) =>
      t.sql.query(
        `insert into cms.service(internal_name,title,slug,template_key,category_id,variant) values ('x','x',$1,'service-technical',$2,'technical')`,
        [v, c.id],
      )
    await expect(ins('Bad Slug')).rejects.toThrow(/slug_format/)
    await expect(ins('x'.repeat(81))).rejects.toThrow(/slug_format/)
    await expect(
      t.sql.query(
        `insert into cms.service(internal_name,title,slug,template_key,variant) values ('x','x','no-cat','service-technical','technical')`,
      ),
    ).rejects.toThrow(/category_id/)
    await expect(
      t.sql.query(`update cms.service set seo_canonical_override='http://x.example/' where slug=$1`, [s]),
    ).rejects.toThrow(/canonical_https/)
  })

  it('deleting a category that has services is restricted; deleting a service removes only its own offers', async () => {
    const c = await category()
    const s = await service(c.id)
    const o = await offer(s.id)
    await expect(t.sql.query(`delete from cms.service_category where id=$1`, [c.id])).rejects.toThrow(
      /foreign key|violates/,
    )
    await t.sql.query(`delete from cms.service where id=$1`, [s.id])
    expect((await t.sql.query(`select 1 from cms.service_offer where id=$1`, [o.id])).rowCount).toBe(0)
    await t.sql.query(`delete from cms.service_category where id=$1`, [c.id]) // now unreferenced
  })

  it('the import key (source_id) is unique per table', async () => {
    const c = await category()
    const q = (id: string | number, key: string) =>
      t.sql.query(`update cms.service set source_id=$2 where id=$1`, [id, key])
    const a = await service(c.id)
    const b = await service(c.id)
    await q(a.id, 'SVC-T1')
    await expect(q(b.id, 'SVC-T1')).rejects.toThrow(/source_uq|unique/)
  })
})

describe('MOD-02 service offers: bundled, never routed', () => {
  it('rejects a duplicate offer name under the same parent but allows it under another service', async () => {
    const c = await category()
    const a = await service(c.id)
    const b = await service(c.id)
    await offer(a.id, { name: 'AI Integration Assessment' })
    await expect(offer(a.id, { name: 'AI Integration Assessment' })).rejects.toBeInstanceOf(Error)
    await offer(b.id, { name: 'AI Integration Assessment' })
  })

  it('has no slug, template, SEO record or route by construction', () => {
    const names = ServiceOffer.fields.flatMap((f) => ('name' in f ? [f.name] : []))
    expect(names).not.toEqual(expect.arrayContaining(['slug']))
    for (const forbidden of ['slug', 'templateKey', 'seo', 'workflowStatus'])
      expect(names, forbidden).not.toContain(forbidden)
    expect((ServiceOffer.custom as { pageLike?: boolean } | undefined)?.pageLike).toBeUndefined()
  })

  it('enabled defaults to true; the import key is server-only', async () => {
    const c = await category()
    const s = await service(c.id)
    const o = await offer(s.id, { sourceId: 'OFR-HACK' })
    const row = await stored('service_offer', o.id)
    expect(row['enabled']).toBe(true)
    expect(row['sourceId'] ?? null).toBeNull()
  })
})

describe('MOD-02 access and audit', () => {
  it('only editors create or change services, categories and offers; everyone reads; nobody deletes via the API', async () => {
    const c = await category()
    const s = await service(c.id)
    const o = await offer(s.id)
    for (const role of ROLE_KEYS.filter((r) => !can({ roles: [r] }, 'content.edit'))) {
      await expect(category(role), `category ${role}`).rejects.toMatchObject({ status: 403 })
      await expect(service(c.id, {}, role), `service ${role}`).rejects.toMatchObject({ status: 403 })
      await expect(offer(s.id, {}, role), `offer ${role}`).rejects.toMatchObject({ status: 403 })
      for (const collection of ['service_category', 'service', 'service_offer'] as const)
        await t.payload.find({ collection, ...(await t.as(role)) })
    }
    for (const role of ROLE_KEYS) {
      await expect(
        t.payload.delete({ collection: 'service_offer', id: o.id, ...(await t.as(role)) }),
        role,
      ).rejects.toMatchObject({ status: 403 })
    }
  })

  it('writes are audited under the real entity types', async () => {
    const c = await category()
    const s = await service(c.id)
    const o = await offer(s.id)
    const rows = await t.sql.query(
      `select action, entity_type::text from ops.audit_log where entity_id = any($1) and action like '%.create' order by at`,
      [[c.id, s.id, o.id]],
    )
    expect(rows.rows).toEqual(
      expect.arrayContaining([
        { action: 'service_category.create', entity_type: 'service_category' },
        { action: 'service.create', entity_type: 'service' },
        { action: 'service_offer.create', entity_type: 'service_offer' },
      ]),
    )
  })
})
