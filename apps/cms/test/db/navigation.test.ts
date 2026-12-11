import type { PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ROLE_KEYS, can } from '../../src/access/permissions'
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
import { impactEndpoint } from '../../src/impact/endpoint'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb(
    'enosis_nvg01',
    [ServiceCategory, Service, Industry, Technology, Client, Author, CaseStudy, Article, Page, NavItem],
    ['nvg01_constraints.up.sql'],
  )
})
afterAll(async () => {
  await t.stop()
})

let n = 0
type Role = Parameters<typeof t.as>[0]
const make = async (collection: string, data: Record<string, unknown>, role: Role = 'editor') =>
  (await t.payload.create({
    collection,
    ...(await t.as(role)),
    ...(collection === 'page' ? { draft: true } : {}),
    data,
  })) as unknown as { id: string }
const page = () => make('page', { internalName: 'p', title: 'P', slug: `n-${String(++n)}`, pageKind: 'hub' })
const item = (data: Record<string, unknown> = {}, role: Role = 'editor') =>
  make('nav_item', { location: 'header', label: 'Item', targetType: 'group', ...data }, role)
const link = (p: { id: string }, data: Record<string, unknown> = {}) =>
  item({ targetType: 'internal', target: { relationTo: 'page', value: p.id }, ...data })
const update = async (id: string, data: Record<string, unknown>, role: Role = 'editor') =>
  t.payload.update({ collection: 'nav_item', id, ...(await t.as(role)), data } as never)

describe('NVG-01 menu items', () => {
  it('creates groups, internal and external items', async () => {
    const g = await item({ label: 'Services' })
    const p = await page()
    await link(p, { parent: g.id, label: 'Hub' })
    const ext = await item({ targetType: 'external', externalUrl: 'https://example.com', label: 'Partner' })
    const got = (await t.payload.findByID({ collection: 'nav_item', id: ext.id, depth: 0 })) as unknown as Record<
      string,
      unknown
    >
    expect(got).toMatchObject({ targetType: 'external', externalUrl: 'https://example.com', enabled: true })
  })

  it('rejects unsafe or inconsistent targets', async () => {
    const p = await page()
    for (const bad of [
      { targetType: 'external', externalUrl: 'javascript:alert(1)' },
      { targetType: 'external', externalUrl: 'http://example.com' },
      { targetType: 'external' },
      { targetType: 'internal' },
      { targetType: 'group', externalUrl: 'https://example.com' },
      { targetType: 'group', target: { relationTo: 'page', value: p.id } },
      { targetType: 'internal', target: { relationTo: 'page', value: p.id }, autoSource: 'industries' },
      { label: '' },
      { label: 'x'.repeat(41) },
      { position: -1 },
      { position: 1.5 },
      { visibleFrom: '2026-02-01T00:00:00Z', visibleUntil: '2026-01-01T00:00:00Z' },
    ])
      await expect(item(bad), JSON.stringify(bad)).rejects.toBeInstanceOf(Error)
  })

  it('rejects a duplicate sibling target, but allows it under another parent or location', async () => {
    const p = await page()
    const g = await item({ label: 'G' })
    await link(p, { parent: g.id })
    await expect(link(p, { parent: g.id, label: 'Dup' })).rejects.toThrow(/sibling/)
    await link(p, { label: 'Top level is a different parent' })
    await link(p, { location: 'footer', label: 'Footer link' })
  })

  it('rejects a self-parent, a cycle and a menu deeper than three levels', async () => {
    const a = await item({ label: 'A' })
    const b = await item({ label: 'B', parent: a.id })
    const c = await item({ label: 'C', parent: b.id })
    await expect(update(a.id, { parent: a.id })).rejects.toThrow(/under itself/)
    await expect(update(a.id, { parent: c.id })).rejects.toThrow(/under itself/)
    await expect(item({ label: 'D', parent: c.id })).rejects.toThrow(/3 levels/)
    await expect(item({ label: 'Foot', location: 'footer', parent: a.id })).rejects.toThrow(/same menu/)
    await expect(item({ parent: '00000000-0000-4000-8000-000000000000' })).rejects.toBeInstanceOf(Error)
  })

  it('only editors change menus; all roles read; items audit as `navigation`', async () => {
    const g = await item()
    for (const role of ROLE_KEYS.filter((r) => !can({ roles: [r] }, 'content.edit')))
      await expect(item({}, role), role).rejects.toMatchObject({ status: 403 })
    await expect(update(g.id, { label: 'X' }, 'publisher')).rejects.toMatchObject({ status: 403 })
    await update(g.id, { label: 'Renamed' })
    const r = await t.sql.query(`select count(*)::int as n from ops.audit_log where entity_type = 'navigation'`)
    expect((r.rows[0] as { n: number }).n).toBeGreaterThan(0)
    await t.payload.delete({ collection: 'nav_item', id: g.id, ...(await t.as('editor')) } as never) // a menu entry is a draft edit
  })

  it('children are removed with their parent, and a linked page cannot be deleted', async () => {
    const g = await item({ label: 'Parent' })
    const p = await page()
    const child = await link(p, { parent: g.id })
    await expect(t.sql.query(`delete from cms.page where id=$1`, [p.id])).rejects.toThrow(/violates foreign key/)
    await t.sql.query(`delete from cms.nav_item where id=$1`, [g.id])
    expect((await t.sql.query(`select 1 from cms.nav_item where id=$1`, [child.id])).rowCount).toBe(0)
    await t.sql.query(`delete from cms.page where id=$1`, [p.id])
  })

  it('the impact report lists menu items that link to a page', async () => {
    const p = await page()
    const i = await link(p, { label: 'Linked' })
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's user type contains `any`
    const { user } = await t.as('editor')
    const res = await impactEndpoint.handler({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      user,
      payload: t.payload,
      routeParams: { entityType: 'page', id: p.id },
    } as unknown as PayloadRequest)
    const body = (await res.json()) as {
      inboundLinks: { entityType: string; entityId: string; field: string }[]
      blocksDeletion: boolean
    }
    expect(body.inboundLinks).toEqual([
      expect.objectContaining({ entityType: 'nav_item', entityId: i.id, field: 'target' }),
    ])
    expect(body.blocksDeletion).toBe(true)
  })
})

describe('NVG-01 database constraints', () => {
  const ins = (cols: string, vals: string) => t.sql.query(`insert into cms.nav_item(${cols}) values (${vals})`)
  it('refuses unsafe external URLs, self-parent, bad labels, auto lists on non-groups', async () => {
    await expect(
      ins('location,label,target_type,external_url', `'header','x','external','javascript:alert(1)'`),
    ).rejects.toThrow(/nav_target_shape_ck/)
    await expect(
      ins('location,label,target_type,external_url', `'header','x','group','https://example.com'`),
    ).rejects.toThrow(/nav_target_shape_ck/)
    await expect(ins('location,label,target_type', `'header','','group'`)).rejects.toThrow(/nav_label_len_ck/)
    await expect(
      ins('location,label,target_type,auto_source', `'header','x','external','industries'`),
    ).rejects.toThrow()
    const g = await item()
    await expect(t.sql.query(`update cms.nav_item set parent_id=id where id=$1`, [g.id])).rejects.toThrow(
      /nav_not_own_parent_ck/,
    )
  })
})
