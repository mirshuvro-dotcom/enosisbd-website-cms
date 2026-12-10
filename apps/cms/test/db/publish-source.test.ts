import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SECTIONS, type Preset } from '@enosis/sections'
import { SharedBlock } from '../../src/collections/SharedBlock'
import { pageSource } from '../../src/publish/pageSource'
import { findStaleEmbeds, refreshStaleEmbeds } from '../../src/publish/refresh'
import { PublishError, publishBatch, type Actor, type PublishItem } from '../../src/publish/publish'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { createRevision, recordApproval } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb(
    'enosis_pubsrc',
    [SharedBlock],
    ['wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql'],
  )
  pool = new pg.Pool({ connectionString: t.uri })
  q = (text, params) => pool.query(text, params) as never
})
afterAll(async () => {
  await pool.end()
  await t.stop()
})

const publisher: Actor = { id: '', roles: ['publisher'] }
let preset: Preset | undefined
const source = () =>
  pageSource({
    registry: SECTIONS,
    siteUrl: 'https://www.example.test',
    now: () => new Date('2026-06-01T00:00:00Z'),
    presetFor: () => preset,
    tocTemplates: ['page-company'],
  })
const typical = (type: string) => SECTIONS.get(type)?.fixtures['typical']
const block = (type: string, o: Record<string, unknown> = {}) => ({
  id: randomUUID(),
  blockType: type,
  variant: SECTIONS.get(type)?.variants[0],
  enabled: true,
  schemaVersion: 1,
  payload: typical(type),
  ...o,
})
const doc = (o: Record<string, unknown> = {}) => ({
  title: 'Cloud engineering',
  h1: 'Cloud engineering for product teams',
  slug: 's',
  templateKey: 'page-company',
  seo: {
    metaTitle: 'Cloud engineering for product teams',
    metaDescription:
      'We design, build and run cloud platforms for product teams that want dependable delivery without a platform team.',
    indexPolicy: 'index',
  },
  sections: [block('direct_summary'), block('challenges')],
  ...o,
})
let n = 0
async function page(content: Record<string, unknown>, approve = true) {
  const entityId = randomUUID()
  const path = `/src/page-${String(++n)}`
  await reserveRoute(q, { path, entityType: 'page', entityId })
  return { entityId, path, ...(await revise(entityId, content, approve)) }
}
async function revise(
  entityId: string,
  content: Record<string, unknown>,
  approve = true,
): Promise<{ item: PublishItem }> {
  const r = await createRevision(q, { entityType: 'page', entityId, content, authorId: t.ids.editor })
  if (approve) {
    await recordApproval(q, {
      revisionId: r.id,
      kind: 'content',
      decision: 'approved',
      reviewer: { id: t.ids.subject_reviewer, roles: ['subject_reviewer'] },
    })
    await recordApproval(q, {
      revisionId: r.id,
      kind: 'seo',
      decision: 'approved',
      reviewer: { id: t.ids.seo_reviewer, roles: ['seo_reviewer'] },
    })
  }
  return { item: { entityType: 'page', entityId, revisionId: r.id } }
}
const pub = (items: PublishItem[]) =>
  publishBatch(pool, source(), { items, actor: { ...publisher, id: t.ids.publisher }, reason: 'Go live' })
const failed = async (p: Promise<unknown>) => {
  const e = await p.then(
    () => null,
    (x: unknown) => x,
  )
  expect(e).toBeInstanceOf(PublishError)
  return Object.values((e as PublishError).report)
    .flat()
    .filter((f) => f.severity === 'block' && !f.waived)
    .map((f) => f.rule)
}
const snap = async (entityId: string) =>
  (await q(`select payload, path, indexable from pub.snapshot where entity_id=$1 and is_current`, [entityId])).rows[0]

describe('page publish source (PUB-02 wiring)', () => {
  it('publishes an approved revision end to end: snapshot, canonical, route live', async () => {
    const p = await page(doc())
    await pub([p.item])
    const s = await snap(p.entityId)
    const body = s?.['payload'] as {
      sections: { type: string; anchor: string }[]
      seo: { canonical: string; robots: string }
      toc: unknown[]
    }
    expect(body.sections.map((x) => x.type)).toEqual(['direct_summary', 'challenges'])
    expect(body.seo).toMatchObject({ canonical: `https://www.example.test${p.path}`, robots: 'index,follow' })
    expect(body.toc.map((x) => (x as { anchor: string }).anchor)).toEqual(['direct-summary', 'challenges']) // page-company shows a TOC
    expect((await q('select state from cms.route where entity_id=$1', [p.entityId])).rows[0]?.['state']).toBe('live')
  })

  it('T02 end to end: a disabled section is absent from the stored snapshot, and a disabled invalid draft does not block', async () => {
    const hidden = block('offering', { enabled: false, payload: { text: '' } })
    const p = await page(doc({ sections: [block('direct_summary'), block('challenges'), hidden] }))
    await pub([p.item])
    expect(JSON.stringify((await snap(p.entityId))?.['payload'])).not.toContain(hidden.id)
  })

  it('blocks without both approvals; editing a reviewed field after approval invalidates them', async () => {
    const unapproved = await page(doc(), false)
    expect(await failed(pub([unapproved.item]))).toContain('PUB-APPR-001')
    const p = await page(doc())
    await pub([p.item])
    const edited = await revise(p.entityId, doc({ title: 'A different title' }), false)
    expect(await failed(pub([edited.item]))).toContain('PUB-APPR-001')
    const refresh = await revise(p.entityId, doc({ title: 'A different title' }), true)
    await expect(pub([refresh.item])).resolves.toMatchObject({ replayed: false })
  })

  it('an enabled invalid section blocks with PUB-SEC-001 and nothing goes live', async () => {
    const p = await page(doc({ sections: [block('direct_summary'), block('outcomes', { payload: { items: [] } })] }))
    expect(await failed(pub([p.item]))).toContain('PUB-SEC-001')
    expect(await snap(p.entityId)).toBeUndefined()
  })

  it('PUB-LINK-001: a link to an unpublished page blocks; once the target is live it resolves into `links`', async () => {
    const target = await page(doc())
    const linking = await page(
      doc({
        sections: [
          block('direct_summary'),
          block('use_cases', {
            payload: { items: ['a', 'b', 'c'].map((x) => ({ title: x, text: x, serviceRef: target.entityId })) },
          }),
        ],
      }),
    )
    expect(await failed(pub([linking.item]))).toContain('PUB-LINK-001')
    await pub([target.item])
    await pub([linking.item])
    const links = ((await snap(linking.entityId))?.['payload'] as { links: Record<string, { path: string }> }).links
    expect(links[target.entityId]?.path).toBe(target.path)
  })

  it('PUB-TPL-001: a template preset with a missing required section blocks', async () => {
    preset = {
      key: 'x',
      label: 'Test template',
      entries: [
        { type: 'direct_summary', rule: 'required' },
        { type: 'challenges', rule: 'required' },
        { type: 'use_cases', rule: 'required' },
      ],
    }
    try {
      const p = await page(doc())
      expect(await failed(pub([p.item]))).toContain('PUB-TPL-001')
    } finally {
      preset = undefined
    }
  })

  it('PUB-EVID-001 and PUB-META-001 come from the document', async () => {
    const ind = await page(doc({ tier: 'conditional', evidenceState: 'in_validation' }))
    expect(await failed(pub([ind.item]))).toContain('PUB-EVID-001')
    const noMeta = await page(doc({ seo: { indexPolicy: 'index' } }))
    expect(await failed(pub([noMeta.item]))).toEqual(expect.arrayContaining(['PUB-META-001']))
    const noindex = await page(doc({ seo: { indexPolicy: 'noindex' } }))
    await pub([noindex.item])
    expect((await snap(noindex.entityId))?.['indexable']).toBe(false)
  })

  it('a shared block is resolved into the snapshot; a missing one blocks', async () => {
    const s = await t.payload.create({
      collection: 'shared_block',
      ...(await t.as('editor')),
      data: { name: `SB ${String(++n)}`, type: 'challenges', variant: 'pairs', payload: typical('challenges') },
    })
    const ok = await page(
      doc({
        sections: [
          block('direct_summary'),
          {
            id: randomUUID(),
            blockType: 'challenges',
            variant: 'pairs',
            enabled: true,
            schemaVersion: 1,
            sharedBlock: (s as { id: string }).id,
          },
        ],
      }),
    )
    await pub([ok.item])
    expect(((await snap(ok.entityId))?.['payload'] as { sections: { type: string }[] }).sections).toHaveLength(2)
    const missing = await page(
      doc({
        sections: [
          block('direct_summary'),
          {
            id: randomUUID(),
            blockType: 'challenges',
            variant: 'pairs',
            enabled: true,
            schemaVersion: 1,
            sharedBlock: randomUUID(),
          },
        ],
      }),
    )
    expect(await failed(pub([missing.item]))).toContain('PUB-SEC-001')
  })

  it('testimonial: the approved quote is copied into the snapshot; unapproved or expired blocks with PUB-SEC-001', async () => {
    // This DB holds only the shared-block collection, so a minimal table with the columns the source reads stands in for cms.testimonial.
    await q(
      `create table cms.testimonial (id uuid primary key default gen_random_uuid(), quote text, attribution text, source text, case_study_id uuid, client_id uuid, approval_state text, expires_at timestamptz)`,
      [],
    )
    const cid = randomUUID()
    const mk = async (state: string, expires: string | null) =>
      (
        await q(
          `insert into cms.testimonial(quote,attribution,source,client_id,approval_state,expires_at) values ('Great.','A. Person, CTO','Email 2026-01-05',$1,$2,$3) returning id`,
          [cid, state, expires],
        )
      ).rows[0]?.['id'] as string
    const withT = (id: string) =>
      doc({
        sections: [block('direct_summary'), block('testimonial', { payload: { testimonialRef: id } })],
      })
    const ok = await page(withT(await mk('approved', null)))
    await pub([ok.item])
    const sections = ((await snap(ok.entityId))?.['payload'] as { sections: { type: string; data: unknown }[] })
      .sections
    expect(sections.find((x) => x.type === 'testimonial')?.data).toMatchObject({
      quote: 'Great.',
      attribution: 'A. Person, CTO',
      source: 'Email 2026-01-05',
      approvalState: 'approved',
    })
    const draft = await page(withT(await mk('unverified', null)))
    expect(await failed(pub([draft.item]))).toContain('PUB-SEC-001')
    const old = await page(withT(await mk('approved', '2026-01-01T00:00:00Z')))
    expect(await failed(pub([old.item]))).toContain('PUB-SEC-001')
  })

  it('team_grid: name, role and only VERIFIED credentials are copied; a missing author blocks', async () => {
    await q(`create table cms.author (id uuid primary key default gen_random_uuid(), name text, role_title text)`, [])
    await q(
      `create table cms.author_credentials (_order int, _parent_id uuid, title text, issuer text, verified_by_id uuid, verified_at timestamptz)`,
      [],
    )
    const aid = (await q(`insert into cms.author(name, role_title) values ('Ada L.', 'CTO') returning id`, []))
      .rows[0]?.['id'] as string
    await q(
      `insert into cms.author_credentials values (0,$1,'PMP','PMI',$2,now()), (1,$1,'Unchecked',null,null,null)`,
      [aid, t.ids.subject_reviewer],
    )
    const withG = (id: string) =>
      doc({ sections: [block('direct_summary'), block('team_grid', { payload: { people: [{ authorRef: id }] } })] })
    const ok = await page(withG(aid))
    await pub([ok.item])
    const sections = ((await snap(ok.entityId))?.['payload'] as { sections: { type: string; data: unknown }[] })
      .sections
    expect(sections.find((x) => x.type === 'team_grid')?.data).toEqual({
      people: [{ authorRef: aid, name: 'Ada L.', roleTitle: 'CTO', credentials: [{ title: 'PMP', issuer: 'PMI' }] }],
    })
    const bad = await page(withG(randomUUID()))
    expect(await failed(pub([bad.item]))).toContain('PUB-SEC-001')
  })

  it('proof_strip: only approved, sourced, unexpired results of a permitted case are copied; others block', async () => {
    await q(`create table cms.case_study (id uuid primary key default gen_random_uuid(), permission_state text)`, [])
    await q(
      `create table cms.case_study_results (_order int, _parent_id uuid, id text primary key, statement text, metric_value text, metric_unit text, metric_period text, source text, approval_state text, expires_at timestamptz)`,
      [],
    )
    const mkCase = async (perm: string) =>
      (await q(`insert into cms.case_study(permission_state) values ($1) returning id`, [perm])).rows[0]?.[
        'id'
      ] as string
    const mkRes = async (caseId: string, state: string, source: string | null, expires: string | null) => {
      const id = `res-${randomUUID()}`
      await q(`insert into cms.case_study_results values (0,$1,$2,'Cut cost','30','%','Q1',$3,$4,$5)`, [
        caseId,
        id,
        source,
        state,
        expires,
      ])
      return id
    }
    const withR = (id: string) =>
      doc({ sections: [block('direct_summary'), block('proof_strip', { payload: { items: [{ resultRef: id }] } })] })
    const good = await mkCase('named_approved')
    const ok = await page(withR(await mkRes(good, 'approved', 'Report 2026', null)))
    await pub([ok.item])
    const sections = ((await snap(ok.entityId))?.['payload'] as { sections: { type: string; data: unknown }[] })
      .sections
    expect(sections.find((x) => x.type === 'proof_strip')?.data).toMatchObject({
      items: [
        {
          proof: {
            statement: 'Cut cost',
            metricValue: '30',
            metricUnit: '%',
            metricPeriod: 'Q1',
            source: 'Report 2026',
            approvalState: 'approved',
          },
        },
      ],
    })
    for (const [state, source, expires, perm] of [
      ['unverified', 'Report', null, 'named_approved'],
      ['approved', null, null, 'named_approved'],
      ['approved', 'Report', '2026-01-01T00:00:00Z', 'named_approved'],
      ['approved', 'Report', null, 'denied'],
    ] as const) {
      const bad = await page(withR(await mkRes(await mkCase(perm), state, source, expires)))
      expect(await failed(pub([bad.item]))).toContain('PUB-SEC-001')
    }
  })

  it('offer_variants: a service page lists its enabled offers in order; none (or a non-service page) omits the section', async () => {
    await q(
      `create table cms.service_offer (id uuid primary key default gen_random_uuid(), parent_service_id uuid, name text, summary text, engagement_note text, display_order numeric default 0, enabled boolean default true)`,
      [],
    )
    const withO = doc({ sections: [block('direct_summary'), block('offer_variants')] })
    const publishAs = async (entityType: string) => {
      const entityId = randomUUID()
      await reserveRoute(q, { path: `/src/offers-${String(++n)}`, entityType, entityId })
      const r = await createRevision(q, { entityType, entityId, content: withO, authorId: t.ids.editor })
      for (const [kind, who, role] of [
        ['content', 'subject_reviewer', 'subject_reviewer'],
        ['seo', 'seo_reviewer', 'seo_reviewer'],
      ] as const)
        await recordApproval(q, {
          revisionId: r.id,
          kind,
          decision: 'approved',
          reviewer: { id: t.ids[who], roles: [role] },
        })
      return { entityId, item: { entityType, entityId, revisionId: r.id } }
    }
    const types = async (id: string) =>
      ((await snap(id))?.['payload'] as { sections: { type: string; data: unknown }[] }).sections
    const none = await publishAs('service')
    await pub([none.item])
    expect((await types(none.entityId)).map((x) => x.type)).toEqual(['direct_summary'])
    const svc = await publishAs('service')
    await q(
      `insert into cms.service_offer(parent_service_id,name,summary,engagement_note,display_order,enabled) values ($1,'Build','Second.',null,2,true),($1,'Audit','First.','Fixed scope',1,true),($1,'Hidden','x',null,0,false)`,
      [svc.entityId],
    )
    await pub([svc.item])
    const sec = (await types(svc.entityId)).find((x) => x.type === 'offer_variants')
    expect((sec?.data as { offers: { name: string; engagementNote?: string }[] }).offers.map((o) => o.name)).toEqual([
      'Audit',
      'Build',
    ])
    expect((sec?.data as { offers: { engagementNote?: string }[] }).offers[0]?.engagementNote).toBe('Fixed scope')
    const other = await publishAs('page')
    await pub([other.item])
    expect((await types(other.entityId)).map((x) => x.type)).toEqual(['direct_summary'])
  })

  it('media_text: the image descriptors are copied; a PDF or an unknown media blocks', async () => {
    await q(
      `create table cms.media (id uuid primary key default gen_random_uuid(), kind text, alt text, decorative boolean, caption text, sha256 text, width numeric, height numeric)`,
      [],
    )
    const mk = async (kind: string) =>
      (
        await q(
          `insert into cms.media(kind,alt,decorative,sha256,width,height) values ($1,'Team at work',false,'abc',1200,800) returning id`,
          [kind],
        )
      ).rows[0]?.['id'] as string
    const withM = (id: string) =>
      doc({
        sections: [block('direct_summary'), block('media_text', { payload: { mediaRef: id, text: 'Body.' } })],
      })
    const ok = await page(withM(await mk('webp')))
    await pub([ok.item])
    const sections = ((await snap(ok.entityId))?.['payload'] as { sections: { type: string; data: unknown }[] })
      .sections
    expect(sections.find((x) => x.type === 'media_text')?.data).toMatchObject({
      media: { alt: 'Team at work', decorative: false, kind: 'webp', sha256: 'abc', width: 1200, height: 800 },
    })
    expect(await failed(pub([(await page(withM(await mk('pdf')))).item]))).toContain('PUB-SEC-001')
    expect(await failed(pub([(await page(withM(randomUUID()))).item]))).toContain('PUB-SEC-001')
  })

  it('entity_cards: a hub lists the published services grouped under their category, titles from the snapshots', async () => {
    const ent = async (entityType: string, entityId: string, content: Record<string, unknown>) => {
      const path = `/hub/${entityType.replace('_', '-')}-${String(++n)}`
      await reserveRoute(q, { path, entityType, entityId })
      const r = await createRevision(q, { entityType, entityId, content, authorId: t.ids.editor })
      for (const [kind, who, role] of [
        ['content', t.ids.subject_reviewer, 'subject_reviewer'],
        ['seo', t.ids.seo_reviewer, 'seo_reviewer'],
      ] as const)
        await recordApproval(q, { revisionId: r.id, kind, decision: 'approved', reviewer: { id: who, roles: [role] } })
      return { path, item: { entityType, entityId, revisionId: r.id } }
    }
    const catId = randomUUID()
    const cat = await ent('service_category', catId, doc({ h1: 'Engineering' }))
    const a = await ent('service', randomUUID(), doc({ h1: 'Zeta service', category: catId }))
    const b = await ent('service', randomUUID(), doc({ h1: 'Alpha service', category: catId }))
    const loose = await ent('service', randomUUID(), doc({ h1: 'Loose service' }))
    await pub([cat.item, a.item, b.item, loose.item])
    const list = block('entity_cards', { variant: 'grouped', payload: { source: 'service' } })
    const hubId = randomUUID()
    const hub = await ent('page', hubId, doc({ sections: [block('direct_summary'), list] }))
    await pub([hub.item])
    const body = (await snap(hubId))?.['payload'] as {
      sections: {
        type: string
        data: { groups: { id: string | null; title: string | null; items: { title: string; path: string }[] }[] }
      }[]
    }
    const groups = body.sections.find((x) => x.type === 'entity_cards')?.data.groups
    // Earlier tests in this file published other services, which a hub rightly lists too: look only at this test's own.
    const mine = new Set(['Alpha service', 'Zeta service', 'Loose service'])
    expect(groups?.map((g) => [g.title, g.items.map((i) => i.title).filter((t) => mine.has(t))])).toEqual([
      ['Engineering', ['Alpha service', 'Zeta service']],
      [null, ['Loose service']],
    ])
    expect(groups?.[0]?.items[0]?.path).toBe(b.path)
  })

  it('refresh: a live page whose copied testimonial was edited is found and refreshed in one batch; an expired one is reported, not changed', async () => {
    const tid = (
      await q(
        `insert into cms.testimonial(quote,attribution,source,client_id,approval_state) values ('Before.','A. Person','Email',$1,'approved') returning id`,
        [randomUUID()],
      )
    ).rows[0]?.['id'] as string
    const p = await page(
      doc({
        sections: [block('direct_summary'), block('testimonial', { payload: { testimonialRef: tid } })],
      }),
    )
    await pub([p.item])
    const none = (await findStaleEmbeds(q, source())).stale.filter((x) => x.entityId === p.entityId)
    expect(none).toEqual([])
    await q(`update cms.testimonial set quote = 'After.' where id = $1`, [tid])
    expect((await findStaleEmbeds(q, source())).stale.map((x) => x.entityId)).toContain(p.entityId)
    const actor = { ...publisher, id: t.ids.publisher }
    await expect(
      refreshStaleEmbeds(pool, source(), { actor: { ...actor, roles: ['editor'] }, reason: 'x' }),
    ).rejects.toThrow(/publisher/)
    const r = await refreshStaleEmbeds(pool, source(), { actor, reason: 'Testimonial reworded' })
    expect(r.refreshed.map((x) => x.entityId)).toContain(p.entityId)
    const sections = (
      (await snap(p.entityId))?.['payload'] as { sections: { type: string; data: { quote?: string } }[] }
    ).sections
    expect(sections.find((x) => x.type === 'testimonial')?.data.quote).toBe('After.')
    expect((await findStaleEmbeds(q, source())).stale.filter((x) => x.entityId === p.entityId)).toEqual([])
    // The source can no longer be shown: reported as blocked, the live copy is left alone.
    await q(`update cms.testimonial set approval_state = 'unverified' where id = $1`, [tid])
    const f = await findStaleEmbeds(q, source())
    expect(f.blocked.map((x) => x.entityId)).toContain(p.entityId)
    expect(
      ((await snap(p.entityId))?.['payload'] as { sections: { data: { quote?: string } }[] }).sections.some(
        (x) => x.data.quote === 'After.',
      ),
    ).toBe(true)
  })

  it('related sections: an industry page lists the published services that list it (automatic), omits sections with no match, and pins win', async () => {
    const ent = async (entityType: string, entityId: string, content: Record<string, unknown>) => {
      const path = `/rel/${entityType}-${String(++n)}`
      await reserveRoute(q, { path, entityType, entityId })
      const r = await createRevision(q, { entityType, entityId, content, authorId: t.ids.editor })
      for (const [kind, who, role] of [
        ['content', t.ids.subject_reviewer, 'subject_reviewer'],
        ['seo', t.ids.seo_reviewer, 'seo_reviewer'],
      ] as const)
        await recordApproval(q, {
          revisionId: r.id,
          kind,
          decision: 'approved',
          reviewer: { id: who, roles: [role] },
        })
      return { path, item: { entityType, entityId, revisionId: r.id } }
    }
    const industryId = randomUUID()
    const service = await ent('service', randomUUID(), doc({ industryLinks: [{ industry: industryId }] }))
    const unrelated = await ent('service', randomUUID(), doc({ industryLinks: [{ industry: randomUUID() }] }))
    await pub([service.item, unrelated.item])
    const related = block('related_services', {
      payload: { pinned: [{ targetRef: unrelated.item.entityId, linkText: 'Also see' }] },
    })
    const none = block('related_industries', { payload: {} })
    const industry = await ent(
      'industry',
      industryId,
      doc({ sections: [block('direct_summary'), block('challenges'), related, none] }),
    )
    await pub([industry.item])
    const body = (await snap(industryId))?.['payload'] as {
      sections: { id: string; type: string }[]
      related: Record<string, { items: { id: string; reason: string; path: string; title: string }[] }>
    }
    expect(body.related[related.id]?.items).toEqual([
      { id: unrelated.item.entityId, reason: 'pinned', path: unrelated.path, title: 'Also see' },
      { id: service.item.entityId, reason: 'auto', path: service.path, title: 'Cloud engineering for product teams' },
    ])
    expect(body.sections.map((x) => x.type)).toEqual(['direct_summary', 'challenges', 'related_services']) // related_industries had nothing to show
    expect(body.related[none.id]).toBeUndefined()
  })
})
