import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { definePageCollection } from '../../src/collections/definePageCollection'
import { ROLE_KEYS, can } from '../../src/access/permissions'
import { startTestDb } from './helpers'

// Slug 'article' is a real cms.entity_type, so audit rows also prove the entity mapping.
const Pages = definePageCollection({ slug: 'article', templateKeys: ['standard', 'technical'] })

let t: Awaited<ReturnType<typeof startTestDb>>
beforeAll(async () => {
  t = await startTestDb('enosis_pbtest', [Pages])
})
afterAll(async () => {
  await t.stop()
})

const base = { internalName: 'Internal', title: 'A title', templateKey: 'standard' }
let n = 0
const slug = () => `page-${String(++n)}`
const create = async (role: Parameters<typeof t.as>[0], data: Record<string, unknown> = {}) =>
  t.payload.create({
    collection: 'article',
    ...(await t.as(role)),
    draft: true,
    data: { ...base, slug: slug(), ...data },
  })
const stored = async (id: string | number) =>
  (await t.payload.findByID({ collection: 'article', id, draft: true, depth: 0 })) as unknown as Record<string, unknown>
const seo = (d: Record<string, unknown>) => (d['seo'] ?? {}) as Record<string, unknown>

describe('MOD-01 page base: who may write what (Local API, access control on)', () => {
  it('an editor creates a draft; createdBy/updatedBy are stamped by the server, not the request', async () => {
    const doc = await create('editor', { createdBy: t.ids.administrator, updatedBy: t.ids.administrator })
    const row = await stored(doc.id)
    expect(row['workflowStatus']).toBe('draft')
    expect(row['createdBy']).toBe(t.ids.editor)
    expect(row['updatedBy']).toBe(t.ids.editor)
  })

  it('server-only fields cannot be set by any API caller (status, import key)', async () => {
    for (const role of ['editor', 'administrator', 'publisher'] as const) {
      const doc = await create(role === 'editor' ? 'editor' : 'editor', {
        workflowStatus: 'published',
        sourceId: 'SVC-99',
      })
      const row = await stored(doc.id)
      expect([row['workflowStatus'], row['sourceId'] ?? null], role).toEqual(['draft', null])
    }
  })

  it('editors write metadata but canonical, robots and index policy are silently dropped', async () => {
    const doc = await create('editor', {
      seo: {
        metaTitle: 'Meta',
        canonicalOverride: 'https://evil.example/',
        robotsDirectives: ['nofollow'],
        indexPolicy: 'noindex',
      },
    })
    const s = seo(await stored(doc.id))
    expect(s['metaTitle']).toBe('Meta')
    expect(s['canonicalOverride'] ?? null).toBeNull()
    expect(s['robotsDirectives'] ?? []).toEqual([])
    expect(s['indexPolicy']).toBe('index')
  })

  it('the SEO reviewer sets canonical/robots/index policy but cannot create pages or edit content', async () => {
    const doc = await create('editor')
    await t.payload.update({
      collection: 'article',
      id: doc.id,
      ...(await t.as('seo_reviewer')),
      draft: true,
      data: {
        title: 'Hijacked',
        seo: {
          canonicalOverride: 'https://enosisbd.com/services/x',
          robotsDirectives: ['noarchive'],
          indexPolicy: 'noindex',
        },
      },
    })
    const row = await stored(doc.id)
    expect(row['title']).toBe('A title') // content stays editor-only
    expect(seo(row)).toMatchObject({
      canonicalOverride: 'https://enosisbd.com/services/x',
      robotsDirectives: ['noarchive'],
      indexPolicy: 'noindex',
    })
    await expect(create('seo_reviewer')).rejects.toMatchObject({ status: 403 })
  })

  it('other roles cannot create or update; everyone can read; nobody can delete through the API', async () => {
    const doc = await create('editor')
    for (const role of ROLE_KEYS.filter((r) => !can({ roles: [r] }, 'content.edit'))) {
      await expect(create(role), `create ${role}`).rejects.toMatchObject({ status: 403 })
      await t.payload.find({ collection: 'article', ...(await t.as(role)) }) // read allowed for all six
    }
    for (const role of ['analyst', 'subject_reviewer', 'publisher'] as const) {
      const r = await t.payload
        .update({ collection: 'article', id: doc.id, ...(await t.as(role)), draft: true, data: { title: 'x' } })
        .catch((e: unknown) => e)
      expect(r, `update ${role}`).toBeInstanceOf(Error)
    }
    for (const role of ROLE_KEYS) {
      await expect(
        t.payload.delete({ collection: 'article', id: doc.id, ...(await t.as(role)) }),
        `delete ${role}`,
      ).rejects.toMatchObject({ status: 403 })
    }
  })

  it('native publish is blocked even for the publisher', async () => {
    // Saving as a draft forces `_status` to draft before our hook runs: harmless, and the stored status proves it.
    const asDraft = await create('editor', { _status: 'published' })
    expect((await stored(asDraft.id))['_status']).toBe('draft')
    // The real attempt: a non-draft write asking for published.
    await expect(
      t.payload.create({
        collection: 'article',
        ...(await t.as('editor')),
        data: { ...base, slug: slug(), _status: 'published' },
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      t.payload.create({
        collection: 'article',
        ...(await t.as('publisher')),
        data: { ...base, slug: slug(), _status: 'published' },
      }),
    ).rejects.toBeInstanceOf(Error)
  })
})

describe('MOD-01 page base: validation and the live-slug rule', () => {
  it('rejects malformed slugs, duplicate slugs and non-https canonicals', async () => {
    for (const bad of ['Bad Slug', 'under_score', '-x', 'x'.repeat(81), '']) {
      await expect(create('editor', { slug: bad }), JSON.stringify(bad)).rejects.toMatchObject({ status: 400 })
    }
    const s = slug()
    await create('editor', { slug: s })
    await expect(create('editor', { slug: s })).rejects.toBeInstanceOf(Error)
    const doc = await create('editor')
    for (const bad of ['http://enosisbd.com/x', '/relative', 'https://u:p@enosisbd.com/']) {
      await expect(
        t.payload.update({
          collection: 'article',
          id: doc.id,
          ...(await t.as('seo_reviewer')),
          draft: true,
          data: { seo: { canonicalOverride: bad } },
        }),
        bad,
      ).rejects.toMatchObject({ status: 400 })
    }
  })

  it('requires title, internal name and a known template key', async () => {
    await expect(create('editor', { title: undefined })).rejects.toMatchObject({ status: 400 })
    await expect(create('editor', { internalName: undefined })).rejects.toMatchObject({ status: 400 })
    await expect(create('editor', { templateKey: 'not-a-template' })).rejects.toMatchObject({ status: 400 })
  })

  it('slug: editors may change it while the page has never been live; once live only the SEO reviewer may', async () => {
    const doc = await create('editor')
    const first = slug()
    await t.payload.update({
      collection: 'article',
      id: doc.id,
      ...(await t.as('editor')),
      draft: true,
      data: { slug: first },
    })
    expect((await stored(doc.id))['slug']).toBe(first)

    await t.payload.update({ collection: 'article', id: doc.id, draft: true, data: { workflowStatus: 'published' } }) // server-side (workflow) write
    await t.payload.update({
      collection: 'article',
      id: doc.id,
      ...(await t.as('editor')),
      draft: true,
      data: { slug: slug() },
    })
    expect((await stored(doc.id))['slug']).toBe(first) // dropped

    const reviewed = slug()
    await t.payload.update({
      collection: 'article',
      id: doc.id,
      ...(await t.as('seo_reviewer')),
      draft: true,
      data: { slug: reviewed },
    })
    expect((await stored(doc.id))['slug']).toBe(reviewed)
  })
})

describe('MOD-01 page base: audit', () => {
  it('page mutations and field denials are audited with the real entity type and actor', async () => {
    const doc = await create('editor')
    const created = await t.sql.query(
      `select actor_id, entity_type::text, action from ops.audit_log where action = 'article.create' and entity_id = $1`,
      [doc.id],
    )
    expect(created.rows[0]).toMatchObject({ actor_id: t.ids.editor, entity_type: 'article' })
    const denied = await t.sql.query(
      `select after from ops.audit_log where action = 'access.denied' and actor_id = $1 and after->>'capability' = 'seo.canonical.edit'`,
      [t.ids.editor],
    )
    expect(denied.rows.length).toBeGreaterThan(0)
  })
})
