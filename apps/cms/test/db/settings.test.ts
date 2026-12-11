/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-non-null-assertion -- test reads untyped Payload documents */
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import pg from 'pg'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createPublicApi, type Query } from '@enosis/content-api'
import { createMedia } from '../../src/collections/Media'
import { SiteSettings } from '../../src/collections/SiteSettings'
import {
  mediaFactsFromDoc,
  publishSettings,
  settingsDraftFromDoc,
  settingsImpactReport,
  type SettingsSource,
} from '../../src/publish/settings'
import type { Actor } from '../../src/publish/publish'
import type { SqlRunner } from '../../src/routes/registry'
import { createRevision } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
let ro: pg.Client
const dir = mkdtempSync(join(tmpdir(), 'enosis-set01-'))
beforeAll(async () => {
  t = await startTestDb(
    'enosis_set01',
    [createMedia({ staticDir: dir }), SiteSettings],
    [
      'wfl01_revisions.up.sql',
      'rte01_route_rules.up.sql',
      'pub02_publish.up.sql',
      'api01_public_views.up.sql',
      'set01_constraints.up.sql',
    ],
  )
  pool = new pg.Pool({ connectionString: t.uri })
  q = (text, params) => pool.query(text, params) as never
  ro = new pg.Client({ connectionString: t.uri })
  await ro.connect()
  await ro.query('set role enosis_public_ro')
})
afterAll(async () => {
  await ro.end()
  await pool.end()
  await t.stop()
  rmSync(dir, { recursive: true, force: true })
})

type Role = Parameters<typeof t.as>[0]
const png = (w: number, h: number) =>
  sharp({ create: { width: w, height: h, channels: 3, background: '#336699' } })
    .png()
    .toBuffer()
const rec = (v: unknown) => v as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
async function media(w = 1600, h = 900, name = 'x.png') {
  const data = await png(w, h)
  return rec(
    await t.payload.create({
      collection: 'media',
      ...(await t.as('editor')),
      data: { usageRights: 'owned', alt: 'A blue card' },
      file: { data, name, mimetype: 'image/png', size: data.length },
    }),
  )
}
const settingsDoc = async () => (await t.payload.find({ collection: 'site_settings', limit: 1, depth: 0 })).docs[0]
const source: SettingsSource = {
  load: async () => {
    const doc = await settingsDoc()
    if (!doc) return null
    const { draft, mediaIds } = settingsDraftFromDoc(doc)
    const docs = mediaIds.length
      ? (await t.payload.find({ collection: 'media', where: { id: { in: mediaIds } }, depth: 0, limit: 20 })).docs
      : []
    return { draft, media: docs.map((d) => mediaFactsFromDoc(d as never)).filter((m) => m !== null) }
  },
}
const pub = (): Actor => ({ id: t.ids.publisher, roles: ['publisher'] })
const update = async (role: Role, data: Record<string, unknown>) =>
  t.payload.update({ collection: 'site_settings', id: (await settingsDoc())!.id, data, ...(await t.as(role)) } as never)

describe('SET-01 site settings', () => {
  it('one record only (hook and unique index); editors create, read is open to all roles', async () => {
    const d = rec(await t.payload.create({ collection: 'site_settings', ...(await t.as('editor')), data: {} }))
    expect(d.features).toMatchObject({ chatbot: false, search: false })
    await expect(
      t.payload.create({ collection: 'site_settings', ...(await t.as('editor')), data: {} }),
    ).rejects.toThrow(/already exist/)
    await expect(pool.query(`insert into cms.site_settings default values`)).rejects.toThrow(/singleton|unique/)
    await expect(t.payload.find({ collection: 'site_settings', ...(await t.as('analyst')) })).resolves.toBeDefined()
  })

  it('integration flags are Super-Admin-only; editors and Administrators cannot flip them', async () => {
    await update('editor', { features: { chatbot: true, search: true }, contacts: { email: 'hello@example.test' } })
    let d = rec(await settingsDoc())
    expect(d.features).toMatchObject({ chatbot: false, search: true }) // chatbot silently dropped
    expect(d.contacts.email).toBe('hello@example.test')
    // Administrator edits content but the integration flags are a protected system setting: silently dropped.
    await update('administrator', {
      features: { chatbot: true, resourceGating: true },
      contacts: { email: 'admin@example.test' },
    })
    d = rec(await settingsDoc())
    expect(d.features).toMatchObject({ chatbot: false, resourceGating: false })
    expect(d.contacts.email).toBe('admin@example.test')
    await update('superadmin', { features: { chatbot: true, resourceGating: true } })
    d = rec(await settingsDoc())
    expect(d.features).toMatchObject({ chatbot: true, resourceGating: true })
    await update('superadmin', { features: { chatbot: false, resourceGating: false } })
    await update('editor', { contacts: { email: 'hello@example.test' } }) // restore for the tests below
    await expect(update('publisher', { contacts: { email: 'p@example.test' } })).rejects.toThrow()
    await expect(update('subject_reviewer', { contacts: { email: 'p@example.test' } })).rejects.toThrow()
  })

  it('rejects invalid drafts server-side: bad social host, bad phone, notice window, wrong or small images', async () => {
    await expect(
      update('editor', { social: [{ network: 'github', url: 'https://github.com.evil.test/x' }] }),
    ).rejects.toThrow(/github/)
    await expect(update('editor', { contacts: { phone: 'call me' } })).rejects.toThrow(/phone/)
    await expect(
      update('editor', {
        notices: [{ message: 'x', severity: 'info', startsAt: '2026-02-01T00:00:00Z', endsAt: '2026-01-01T00:00:00Z' }],
      }),
    ).rejects.toThrow(/end after/)
    const small = await media(800, 400, 'small.png')
    await expect(update('editor', { defaultOgImage: small.id })).rejects.toThrow(/1200/)
    expect(rec(await settingsDoc()).social ?? []).toHaveLength(0)
  })

  it('publish: publisher only, reason required, snapshot resolved and served by the public API; republish supersedes', async () => {
    const logo = await media(400, 100, 'logo.png')
    const og = await media(1600, 900, 'og.png')
    await update('editor', {
      organization: { displayName: 'Example Co' },
      logos: { light: logo.id },
      defaultOgImage: og.id,
      social: [{ network: 'linkedin', url: 'https://www.linkedin.com/company/example' }],
      notices: [
        { message: 'On', severity: 'info', enabled: true },
        { message: 'Off', severity: 'warning', enabled: false },
      ],
      features: { campaignBanner: true },
    })
    await expect(
      publishSettings(pool, source, { actor: { id: t.ids.editor, roles: ['editor'] }, reason: 'go' }),
    ).rejects.toMatchObject({ code: 'forbidden' })
    await expect(publishSettings(pool, source, { actor: pub(), reason: '  ' })).rejects.toMatchObject({
      code: 'reason_required',
    })
    const r = await publishSettings(pool, source, { actor: pub(), reason: 'Initial settings' })
    expect(r.settings.notices.map((n) => n.message)).toEqual(['On'])
    expect(r.settings.logos.light?.alt).toBe('A blue card')
    expect(r.settings.features).toMatchObject({ campaignBanner: true, chatbot: false })

    const query: Query = (text, params) => ro.query(text, params) as never
    const api = createPublicApi({ query })
    const res = await api.handle(new Request('https://api.example.test/api/public/v1/site-settings'))
    expect(res.status).toBe(200)
    const body = rec(await res.json())
    expect(body.organization).toEqual({ displayName: 'Example Co' })
    expect(body.contacts).toEqual({ email: 'hello@example.test' }) // only what the editor entered
    expect(JSON.stringify(body)).not.toMatch(/sha256|scanStatus|owner|usageRights/) // no internal media fields

    await update('editor', { organization: { displayName: 'Example Co Ltd' } })
    await publishSettings(pool, source, { actor: pub(), reason: 'Rename' })
    const cur = (
      await q(`select count(*)::int as n from pub.snapshot where entity_type='site_settings' and is_current`)
    ).rows
    const all = (await q(`select count(*)::int as n from pub.snapshot where entity_type='site_settings'`)).rows
    expect([cur[0]?.['n'], all[0]?.['n']]).toEqual([1, 2])
    expect(
      (await q(`select count(*)::int as n from ops.audit_log where action = 'publish.site_settings'`)).rows[0]?.['n'],
    ).toBe(2)
    expect(
      (await q(`select count(*)::int as n from ops.outbox_event where payload::text like '%site-settings%'`)).rows[0]?.[
        'n'
      ],
    ).toBeGreaterThan(0)
  })

  it('the API serves safe defaults before the first publish', async () => {
    const empty = createPublicApi({ query: () => Promise.resolve({ rows: [] }) })
    const res = await empty.handle(new Request('https://api.example.test/api/public/v1/site-settings'))
    expect(rec(await res.json()).features).toEqual({
      search: false,
      chatbot: false,
      resourceGating: false,
      campaignBanner: false,
    })
  })

  it('impact report: changed areas and the published routes that show them; unpublishable drafts are explained', async () => {
    // Two live routes (any entity type) so the report has something to list.
    const rev = await createRevision(q, {
      entityType: 'page',
      entityId: '00000000-0000-4000-8000-0000000000b1',
      content: { a: 1 },
      authorId: t.ids.editor,
    })
    const b = (
      await q(
        `insert into pub.publish_batch(initiated_by, reason, idempotency_key) values ($1,'seed',gen_random_uuid()) returning id`,
        [t.ids.publisher],
      )
    ).rows[0]
    await q(
      `insert into pub.snapshot(batch_id, entity_type, entity_id, revision_id, path, payload, content_hash, indexable)
       values ($1,'page','00000000-0000-4000-8000-0000000000b1',$2,'/about','{}'::jsonb,'h',true)`,
      [b?.['id'], rev.id],
    )
    let r = await settingsImpactReport(pool, source)
    expect(r).toMatchObject({ valid: true, changed: [], impact: { scope: 'none' } })
    await update('editor', { contacts: { phone: '+1 555 010 0199' } })
    r = await settingsImpactReport(pool, source)
    expect(r.changed).toEqual(['contacts'])
    expect(r.impact).toMatchObject({ scope: 'site-wide', routeCount: 1, paths: ['/about'] })
    // A draft that has since become unpublishable (its logo media was swapped for an unreadable reference) is explained.
    const bad = await media(400, 100, 'bad.png')
    await pool.query(`update cms.media set kind = 'pdf' where id = $1`, [bad.id])
    await pool.query(`update cms.site_settings set logos_dark_id = $1`, [bad.id])
    r = await settingsImpactReport(pool, source)
    expect(r.valid).toBe(false)
    expect(r.issues.join(' ')).toMatch(/dark logo/)
    await expect(publishSettings(pool, source, { actor: pub(), reason: 'try' })).rejects.toMatchObject({
      code: 'validation_failed',
    })
  })

  it('media used by the settings cannot be deleted from under them (RESTRICT)', async () => {
    const d = rec(await settingsDoc())
    await expect(pool.query(`delete from cms.media where id = $1`, [d.logos.light])).rejects.toThrow(
      /foreign key|violates/,
    )
  })
})
