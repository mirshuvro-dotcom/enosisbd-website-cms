import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ROLE_KEYS, can } from '../../src/access/permissions'
import { Article } from '../../src/collections/Article'
import { Author } from '../../src/collections/Author'
import { CaseStudy } from '../../src/collections/CaseStudy'
import { Client } from '../../src/collections/Client'
import { Industry } from '../../src/collections/Industry'
import { Page } from '../../src/collections/Page'
import { Service } from '../../src/collections/Service'
import { ServiceCategory } from '../../src/collections/ServiceCategory'
import { Technology } from '../../src/collections/Technology'
import { Testimonial } from '../../src/collections/Testimonial'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb(
    'enosis_mod04',
    [Client, Author, ServiceCategory, Service, Industry, Technology, CaseStudy, Testimonial, Article, Page],
    ['mod04_constraints.up.sql'],
  )
})
afterAll(async () => {
  await t.stop()
})

let n = 0
const slug = () => `m4-${String(++n)}`
type Role = Parameters<typeof t.as>[0]
type Coll = 'client' | 'author' | 'case_study' | 'testimonial' | 'article' | 'page'
const drafts: Coll[] = ['case_study', 'article', 'page']
const make = async (collection: Coll, data: Record<string, unknown>, role: Role = 'editor') =>
  t.payload.create({
    collection,
    ...(await t.as(role)),
    ...(drafts.includes(collection) ? { draft: true } : {}),
    data,
  }) as unknown as Promise<{ id: string }>
const update = async (collection: Coll, id: string, data: Record<string, unknown>, role: Role) =>
  t.payload.update({
    collection,
    id,
    ...(await t.as(role)),
    ...(drafts.includes(collection) ? { draft: true } : {}),
    data,
  } as never)
const row = async (collection: Coll, id: string) =>
  (await t.payload.findByID({
    collection,
    id,
    depth: 0,
    ...(drafts.includes(collection) ? { draft: true } : {}),
  })) as unknown as Record<string, unknown>
const client = (data: Record<string, unknown> = {}) => make('client', { displayName: 'Acme', ...data })
const caseStudy = (data: Record<string, unknown> = {}, role: Role = 'editor') =>
  make(
    'case_study',
    { internalName: 'c', title: 'Case', slug: slug(), templateKey: 'case-study-detail', ...data },
    role,
  )
const result = (o: Record<string, unknown> = {}) => ({ statement: 'Cut review time', source: 'Client report', ...o })

describe('MOD-04 case study: results need a source and reviewer approval', () => {
  it('requires a source on every result, and an editor cannot approve a result', async () => {
    await expect(caseStudy({ results: [{ statement: 'No source' }] })).rejects.toMatchObject({ status: 400 })
    const c = await caseStudy({ results: [result({ approvalState: 'approved' })] })
    const rs = (await row('case_study', c.id))['results'] as Record<string, unknown>[]
    expect(rs[0]).toMatchObject({ statement: 'Cut review time', approvalState: 'unverified' })
  })
  it('the subject reviewer approves results but cannot edit their text', async () => {
    const c = await caseStudy({ results: [result()] })
    const before = (await row('case_study', c.id))['results'] as { id: string }[]
    await update(
      'case_study',
      c.id,
      { results: [{ id: before[0]?.id, statement: 'Hijacked', source: 'x', approvalState: 'approved' }] },
      'subject_reviewer',
    )
    const after = (await row('case_study', c.id))['results'] as Record<string, unknown>[]
    expect(after[0]).toMatchObject({ approvalState: 'approved', statement: 'Cut review time', source: 'Client report' })
  })
  it('the database refuses a blank or missing source on a stored result', async () => {
    const c = await caseStudy()
    await expect(
      t.sql.query(
        `insert into cms.case_study_results(_order,_parent_id,id,statement,source,approval_state) values (1,$1,'r1','s','   ','unverified')`,
        [c.id],
      ),
    ).rejects.toThrow(/case_result_source_not_blank/)
    await expect(
      t.sql.query(`insert into cms.case_study_results(_order,_parent_id,id,statement) values (1,$1,'r2','s')`, [c.id]),
    ).rejects.toThrow(/null value/)
  })
})

describe('MOD-04 case study: permission and anonymisation', () => {
  it('editors cannot grant the case permission; the reviewer can; the flag is editor-owned', async () => {
    const c = await caseStudy({ permissionState: 'named_approved', isAnonymized: true })
    expect(await row('case_study', c.id)).toMatchObject({ permissionState: 'not_requested', isAnonymized: true })
    await update('case_study', c.id, { permissionState: 'named_approved' }, 'editor')
    expect((await row('case_study', c.id))['permissionState']).toBe('not_requested')
    await update(
      'case_study',
      c.id,
      { permissionState: 'anonymized_approved', isAnonymized: false },
      'subject_reviewer',
    )
    expect(await row('case_study', c.id)).toMatchObject({ permissionState: 'anonymized_approved', isAnonymized: true })
  })
  it('validates numbers and the source link', async () => {
    await expect(caseStudy({ durationMonths: 0 })).rejects.toMatchObject({ status: 400 })
    await expect(caseStudy({ teamSize: 1.5 })).rejects.toMatchObject({ status: 400 })
    await expect(caseStudy({ sourceUrl: 'http://example.com' })).rejects.toMatchObject({ status: 400 })
    await caseStudy({ durationMonths: 6, teamSize: 8, sourceUrl: 'https://example.com/case' })
  })
  it('a client with case studies cannot be deleted', async () => {
    const k = await client()
    await caseStudy({ client: k.id })
    await t.sql.query(
      `insert into cms.case_study(internal_name,title,slug,template_key,client_id) values ('x','x',$2,'case-study-detail',$1)`,
      [k.id, slug()],
    )
    await expect(t.sql.query(`delete from cms.client where id=$1`, [k.id])).rejects.toThrow(/violates foreign key/)
  })
})

describe('MOD-04 testimonial: ties to a case or client', () => {
  const tm = (data: Record<string, unknown> = {}, role: Role = 'editor') =>
    make('testimonial', { quote: 'Great.', attribution: 'CTO, Acme', source: 'email', ...data }, role)
  it('rejects an orphan in the app and in the database', async () => {
    await expect(tm()).rejects.toThrow(/case study or a client/)
    await expect(
      t.sql.query(`insert into cms.testimonial(quote,attribution,source) values ('q','a','s')`),
    ).rejects.toThrow(/testimonial_has_subject/)
  })
  it('accepts a client or a case; editors cannot approve; the reviewer can', async () => {
    const k = await client()
    const c = await caseStudy()
    const a = await tm({ client: k.id, approvalState: 'approved' })
    const b = await tm({ caseStudy: c.id })
    expect((await row('testimonial', a.id))['approvalState']).toBe('unverified')
    await update('testimonial', b.id, { approvalState: 'approved', quote: 'Hijacked' }, 'subject_reviewer')
    expect(await row('testimonial', b.id)).toMatchObject({ approvalState: 'approved', quote: 'Great.' })
  })
  it('cannot be orphaned by clearing both links, and requires a source', async () => {
    const k = await client()
    const a = await tm({ client: k.id })
    await expect(update('testimonial', a.id, { client: null }, 'editor')).rejects.toThrow(/case study or a client/)
    await expect(tm({ client: k.id, source: '' })).rejects.toMatchObject({ status: 400 })
    await expect(
      t.sql.query(`insert into cms.testimonial(quote,attribution,source,client_id) values ('q','a','  ',$1)`, [k.id]),
    ).rejects.toThrow(/testimonial_source_not_blank/)
  })
  it('the referenced case or client cannot be deleted while a testimonial points at it', async () => {
    const k = await client()
    const a = await tm({ client: k.id })
    await expect(t.sql.query(`delete from cms.client where id=$1`, [k.id])).rejects.toThrow(/violates foreign key/)
    expect(await row('testimonial', a.id)).toBeTruthy()
  })
})

describe('MOD-04 article', () => {
  const article = (data: Record<string, unknown> = {}) =>
    make('article', { internalName: 'a', title: 'Article', slug: slug(), templateKey: 'article-detail', ...data })
  it('stores byline, tags and https references; publishedAt is server-only', async () => {
    const a = await make('author', { name: 'Ada', slug: slug() })
    const art = await article({
      author: a.id,
      tags: [{ tag: 'ai' }],
      references: [{ label: 'Spec', url: 'https://example.com/spec' }],
      publishedAt: '2026-01-01T00:00:00.000Z',
    })
    const r = await row('article', art.id)
    expect(r['author']).toBe(a.id)
    expect(r['publishedAt'] ?? null).toBeNull()
  })
  it('rejects non-https or credentialed references', async () => {
    await expect(article({ references: [{ label: 'x', url: 'http://example.com' }] })).rejects.toMatchObject({
      status: 400,
    })
    await expect(article({ references: [{ label: 'x', url: 'https://u:p@example.com' }] })).rejects.toMatchObject({
      status: 400,
    })
  })
  it('a bylined author cannot be deleted', async () => {
    const a = await make('author', { name: 'Bob', slug: slug() })
    await article({ author: a.id })
    await t.sql.query(
      `insert into cms.article(internal_name,title,slug,template_key,author_id) values ('x','x',$2,'article-detail',$1)`,
      [a.id, slug()],
    )
    await expect(t.sql.query(`delete from cms.author where id=$1`, [a.id])).rejects.toThrow(/violates foreign key/)
  })
})

describe('MOD-04 generic pages', () => {
  const page = (data: Record<string, unknown> = {}) =>
    make('page', { internalName: 'p', title: 'Page', slug: slug(), pageKind: 'legal', ...data })
  it('derives the template key from the kind, ignoring what the client sent', async () => {
    const p = await page({ pageKind: 'hub', templateKey: 'page-home' })
    expect(await row('page', p.id)).toMatchObject({ pageKind: 'hub', templateKey: 'page-hub' })
    await update('page', p.id, { pageKind: 'contact' }, 'editor')
    expect((await row('page', p.id))['templateKey']).toBe('page-contact')
  })
  it('requires a known kind', async () => {
    await expect(page({ pageKind: 'blog' })).rejects.toMatchObject({ status: 400 })
    await expect(page({ pageKind: undefined })).rejects.toMatchObject({ status: 400 })
  })
  it('isSingleton is server-only and the database allows one singleton per kind', async () => {
    const p = await page({ isSingleton: true })
    expect((await row('page', p.id))['isSingleton'] ?? false).toBe(false)
    const ins = (s: string, kind: string) =>
      t.sql.query(
        `insert into cms.page(internal_name,title,slug,template_key,page_kind,is_singleton) values ('h','h',$1,$3,$2,true)`,
        [s, kind, `page-${kind}`],
      )
    await ins(slug(), 'home')
    await expect(ins(slug(), 'home')).rejects.toThrow(/page_singleton_kind_uq/)
    await ins(slug(), 'contact')
  })
  it('enforces the slug format and unique slug', async () => {
    await expect(page({ slug: 'Bad Slug' })).rejects.toMatchObject({ status: 400 })
    const s = slug()
    await page({ slug: s })
    await expect(page({ slug: s })).rejects.toBeInstanceOf(Error)
  })
})

describe('MOD-04 access and audit', () => {
  it('only editors create; nobody deletes through the API', async () => {
    const k = await client()
    const data: Record<Coll, Record<string, unknown>> = {
      client: { displayName: 'C' },
      author: { name: 'A', slug: slug() },
      case_study: { internalName: 'c', title: 'C', slug: slug(), templateKey: 'case-study-detail' },
      testimonial: { quote: 'q', attribution: 'a', source: 's', client: k.id },
      article: { internalName: 'a', title: 'A', slug: slug(), templateKey: 'article-detail' },
      page: { internalName: 'p', title: 'P', slug: slug(), pageKind: 'system' },
    }
    for (const collection of ['case_study', 'testimonial', 'article', 'page'] as Coll[]) {
      const doc = await make(collection, { ...data[collection] })
      for (const role of ROLE_KEYS.filter((r) => !can({ roles: [r] }, 'content.edit')))
        await expect(
          make(collection, { ...data[collection], slug: slug() }, role),
          `${collection}/${role}`,
        ).rejects.toMatchObject({ status: 403 })
      for (const role of ROLE_KEYS)
        await expect(
          t.payload.delete({ collection, id: doc.id, ...(await t.as(role)) } as never),
          `delete ${collection}/${role}`,
        ).rejects.toMatchObject({ status: 403 })
    }
  })
  it('writes an audit entry for each new collection', async () => {
    const r = await t.sql.query(
      `select distinct entity_type from ops.audit_log where entity_type in ('case_study','testimonial','article','page')`,
    )
    expect(r.rows.map((x: { entity_type: string }) => x.entity_type).sort()).toEqual([
      'article',
      'case_study',
      'page',
      'testimonial',
    ])
  })
})
