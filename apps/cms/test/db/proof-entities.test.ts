import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ROLE_KEYS, can } from '../../src/access/permissions'
import { Author } from '../../src/collections/Author'
import { Client } from '../../src/collections/Client'
import { Industry } from '../../src/collections/Industry'
import { Technology } from '../../src/collections/Technology'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_mod03', [Industry, Technology, Client, Author], ['mod03_constraints.up.sql'])
})
afterAll(async () => {
  await t.stop()
})

let n = 0
const slug = () => `e-${String(++n)}`
type Role = Parameters<typeof t.as>[0]
type Coll = 'industry' | 'technology' | 'client' | 'author'
const make = async (collection: Coll, data: Record<string, unknown>, role: Role = 'editor', draft = false) =>
  t.payload.create({
    collection,
    ...(await t.as(role)),
    ...(draft ? { draft: true } : {}),
    data,
  }) as unknown as Promise<{ id: string }>
const industry = (data: Record<string, unknown> = {}, role: Role = 'editor') =>
  make(
    'industry',
    { internalName: 'ind', title: 'Industry', slug: slug(), templateKey: 'industry-detail', tier: 'core', ...data },
    role,
    true,
  )
const update = async (collection: Coll, id: string, data: Record<string, unknown>, role: Role) =>
  t.payload.update({
    collection,
    id,
    ...(await t.as(role)),
    ...(collection === 'industry' ? { draft: true } : {}),
    data,
  } as never)
const row = async (collection: Coll, id: string) =>
  (await t.payload.findByID({
    collection,
    id,
    depth: 0,
    ...(collection === 'industry' ? { draft: true } : {}),
  })) as unknown as Record<string, unknown>

describe('MOD-03 industry: tier and evidence are enforced', () => {
  it('editors choose the tier at creation but cannot record evidence or change the tier afterwards', async () => {
    const i = await industry({ tier: 'conditional', evidenceState: 'approved' })
    expect(await row('industry', i.id)).toMatchObject({ tier: 'conditional', evidenceState: 'unverified' }) // approval dropped
    await update('industry', i.id, { tier: 'core', evidenceState: 'approved' }, 'editor')
    expect(await row('industry', i.id)).toMatchObject({ tier: 'conditional', evidenceState: 'unverified' })
  })

  it('the subject reviewer records evidence and may change the tier, but cannot edit content', async () => {
    const i = await industry({ tier: 'validate' })
    await update('industry', i.id, { evidenceState: 'in_validation', title: 'Hijacked' }, 'subject_reviewer')
    expect(await row('industry', i.id)).toMatchObject({ evidenceState: 'in_validation', title: 'Industry' })
    await expect(industry({}, 'subject_reviewer')).rejects.toMatchObject({ status: 403 })
    await update('industry', i.id, { evidenceState: 'approved' }, 'seo_reviewer') // may update SEO fields, so no 403: the evidence value is silently dropped
    expect((await row('industry', i.id))['evidenceState']).toBe('in_validation')
  })

  it('the database refuses a live conditional/validate industry without approved evidence, whatever wrote the status', async () => {
    // Draft saves live in the versions table; the main row is written when the publish workflow (PUB-*) goes live. The CHECK guards that write.
    const live = (id: string, status: string, evidence?: string) =>
      t.sql.query(
        `update cms.industry set workflow_status=$2, evidence_state=coalesce($3, evidence_state) where id=$1`,
        [id, status, evidence ?? null],
      )
    const core = await industry({ tier: 'core' })
    await live(core.id, 'published') // core is not gated
    for (const tier of ['conditional', 'validate']) {
      const i = await industry({ tier })
      await expect(live(i.id, 'published'), tier).rejects.toThrow(/industry_live_needs_evidence/)
      await expect(live(i.id, 'scheduled', 'in_validation'), tier).rejects.toThrow(/industry_live_needs_evidence/)
      await live(i.id, 'published', 'approved')
    }
  })

  it('requires a tier and a valid slug', async () => {
    await expect(industry({ tier: undefined })).rejects.toMatchObject({ status: 400 })
    await expect(industry({ tier: 'platinum' })).rejects.toMatchObject({ status: 400 })
    await expect(industry({ slug: 'Bad Slug' })).rejects.toMatchObject({ status: 400 })
  })
})

describe('MOD-03 technology: a tag, never a page', () => {
  it('has no page: hasPage cannot be set through the API and the database pins it to false', async () => {
    const tech = await make('technology', { name: 'React', slug: 'react', hasPage: true })
    expect((await row('technology', tech.id))['hasPage']).toBe(false)
    await expect(
      t.sql.query(`insert into cms.technology(name,slug,has_page) values ('Vue','vue',true)`),
    ).rejects.toThrow(/technology_no_page/)
  })
  it('name and slug are unique and the slug is normalised', async () => {
    await make('technology', { name: 'Node.js', slug: 'node-js' })
    await expect(make('technology', { name: 'Node.js', slug: 'node-js-2' })).rejects.toBeInstanceOf(Error)
    await expect(make('technology', { name: 'Node 2', slug: 'node-js' })).rejects.toBeInstanceOf(Error)
    await expect(make('technology', { name: 'Bad', slug: 'Bad Slug' })).rejects.toMatchObject({ status: 400 })
  })
  it('is not page-like (no slug-route identity, template or SEO record)', () => {
    expect((Technology.custom as { pageLike?: boolean } | undefined)?.pageLike).toBeUndefined()
    const names = Technology.fields.flatMap((f) => ('name' in f ? [f.name] : []))
    for (const f of ['templateKey', 'seo', 'workflowStatus']) expect(names).not.toContain(f)
  })
})

describe('MOD-03 client: permission is recorded by the reviewer, never by the editor', () => {
  it('editors create clients but cannot grant permission', async () => {
    const c = await make('client', {
      displayName: 'Acme',
      permissionState: 'named_approved',
      permissionEvidence: 'self',
    })
    expect(await row('client', c.id)).toMatchObject({ displayName: 'Acme', permissionState: 'not_requested' })
    await update('client', c.id, { permissionState: 'named_approved' }, 'editor')
    expect((await row('client', c.id))['permissionState']).toBe('not_requested')
  })
  it('the subject reviewer records permission and evidence but cannot rename the client', async () => {
    const c = await make('client', { displayName: 'Beta' })
    await update(
      'client',
      c.id,
      { permissionState: 'anonymized_approved', permissionEvidence: 'email 2026-12-01', displayName: 'Renamed' },
      'subject_reviewer',
    )
    expect(await row('client', c.id)).toMatchObject({
      permissionState: 'anonymized_approved',
      permissionEvidence: 'email 2026-12-01',
      displayName: 'Beta',
    })
  })
})

describe('MOD-03 author: credentials are verified by the reviewer', () => {
  const author = (data: Record<string, unknown> = {}, role: Role = 'editor') =>
    make('author', { name: 'Ada', slug: slug(), ...data }, role)
  it('an editor cannot mark a credential verified', async () => {
    const a = await author({
      credentials: [{ title: 'PhD', verifiedBy: t.ids.editor, verifiedAt: '2026-01-01T00:00:00.000Z' }],
    })
    const creds = (await row('author', a.id))['credentials'] as Record<string, unknown>[]
    expect(creds[0]).toMatchObject({ title: 'PhD' })
    expect(creds[0]?.['verifiedBy'] ?? null).toBeNull()
    expect(creds[0]?.['verifiedAt'] ?? null).toBeNull()
  })
  it('the reviewer can verify credentials', async () => {
    const a = await author({ credentials: [{ title: 'MSc' }] })
    const before = (await row('author', a.id))['credentials'] as { id: string; title: string }[]
    await update(
      'author',
      a.id,
      {
        credentials: [
          {
            id: before[0]?.id,
            title: 'MSc',
            verifiedBy: t.ids.subject_reviewer,
            verifiedAt: '2026-02-02T00:00:00.000Z',
          },
        ],
      },
      'subject_reviewer',
    )
    const after = (await row('author', a.id))['credentials'] as Record<string, unknown>[]
    expect(after[0]?.['verifiedBy']).toBe(t.ids.subject_reviewer)
  })
  it('validates slug, https profile links and uniqueness', async () => {
    await expect(author({ slug: 'Bad Slug' })).rejects.toMatchObject({ status: 400 })
    await expect(author({ profileLinks: [{ label: 'x', url: 'http://example.com' }] })).rejects.toMatchObject({
      status: 400,
    })
    await expect(author({ profileLinks: [{ label: 'x', url: 'https://u:p@example.com' }] })).rejects.toMatchObject({
      status: 400,
    })
    const s = slug()
    await author({ slug: s })
    await expect(author({ slug: s })).rejects.toBeInstanceOf(Error)
  })
})

describe('MOD-03 access and audit', () => {
  it('only editors create; everyone reads; nobody deletes through the API', async () => {
    const data: Record<Coll, Record<string, unknown>> = {
      industry: { internalName: 'i', title: 'I', slug: slug(), templateKey: 'industry-detail', tier: 'core' },
      technology: { name: `T${String(++n)}`, slug: slug() },
      client: { displayName: 'C' },
      author: { name: 'A', slug: slug() },
    }
    for (const collection of Object.keys(data) as Coll[]) {
      const doc = await make(collection, { ...data[collection] }, 'editor', collection === 'industry')
      for (const role of ROLE_KEYS.filter((r) => !can({ roles: [r] }, 'content.edit')))
        await expect(
          make(
            collection,
            { ...data[collection], slug: slug(), name: `x${String(++n)}` },
            role,
            collection === 'industry',
          ),
          `${collection} ${role}`,
        ).rejects.toMatchObject({ status: 403 })
      for (const role of ROLE_KEYS) {
        await t.payload.find({ collection, ...(await t.as(role)) })
        await expect(
          t.payload.delete({ collection, id: doc.id, ...(await t.as(role)) } as never),
          `${collection} delete ${role}`,
        ).rejects.toMatchObject({ status: 403 })
      }
    }
  })
  it('writes are audited under the real entity types', async () => {
    const i = await industry()
    const tech = await make('technology', { name: `Aud${String(++n)}`, slug: slug() })
    const c = await make('client', { displayName: 'Aud' })
    const a = await make('author', { name: 'Aud', slug: slug() })
    const r = await t.sql.query(
      `select entity_type::text as e from ops.audit_log where entity_id = any($1) and action like '%.create'`,
      [[i.id, tech.id, c.id, a.id]],
    )
    expect(r.rows.map((x: { e: string }) => x.e).sort()).toEqual(['author', 'client', 'industry', 'technology'])
  })
})
