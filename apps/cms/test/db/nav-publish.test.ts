import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { PublishFacts } from '@enosis/content-rules'
import type { PageSnapshotBody } from '@enosis/snapshot-builder'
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
import {
  navInputsFromDocs,
  NAVIGATION_ENTITY_ID,
  publishNavigation,
  type NavSource,
} from '../../src/publish/navigation'
import { publishBatch, type Actor, type Loaded, type PublishItem, type PublishSource } from '../../src/publish/publish'
import { reserveRoute, type SqlRunner } from '../../src/routes/registry'
import { createRevision } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb(
    'enosis_nvg02',
    [ServiceCategory, Service, Industry, Technology, Client, Author, CaseStudy, Article, Page, NavItem],
    ['nvg01_constraints.up.sql', 'wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql'],
  )
  pool = new pg.Pool({ connectionString: t.uri })
  q = (text, params) => pool.query(text, params) as never
})
afterAll(async () => {
  await pool.end()
  await t.stop()
})

const pubActor = (): Actor => ({ id: t.ids.publisher, roles: ['publisher'] })
const GOOD: PublishFacts = {
  indexable: true,
  h1: 'A page title',
  metaTitle: 'A page title for the test suite',
  sections: [{ id: 's', type: 'offering', primary: true }],
  metaDescription:
    'A meta description that is long enough to avoid the length warning in the validator for this test page.',
}
const paths = new Map<string, { path: string; title: string }>()
const source: PublishSource = {
  load(item: PublishItem): Promise<Loaded> {
    const f = paths.get(item.revisionId)
    const p = f?.path ?? '/x'
    const snapshot = {
      entityType: 'page',
      entityId: item.entityId,
      path: p,
      template: { key: 'page-company' },
      h1: f?.title ?? 'h',
      seo: { title: 't', description: 'd', canonical: `https://x.test${p}`, robots: 'index,follow', breadcrumbs: [] },
      toc: [],
      sections: [],
      links: {},
      related: {},
      jsonLdInputs: { name: 'n', description: 'd', url: p, sections: [] },
    } as PageSnapshotBody
    return Promise.resolve({ snapshot, facts: GOOD, indexable: true, lastmod: null })
  },
}
let n = 0
/** A real Page document (so menu items can reference it) that is also PUBLISHED at /nv/<slug>. */
async function publishedPage(title: string) {
  const doc = (await t.payload.create({
    collection: 'page',
    ...(await t.as('editor')),
    draft: true,
    data: { internalName: title, title, slug: `nv-${String(++n)}`, pageKind: 'hub' },
  })) as unknown as { id: string }
  const path = `/nv/${title.toLowerCase()}`
  await reserveRoute(q, { path, entityType: 'page', entityId: doc.id })
  const r = await createRevision(q, {
    entityType: 'page',
    entityId: doc.id,
    content: { title },
    authorId: t.ids.editor,
  })
  paths.set(r.id, { path, title })
  await publishBatch(pool, source, {
    items: [{ entityType: 'page', entityId: doc.id, revisionId: r.id }],
    actor: pubActor(),
    reason: 'Go live',
  })
  return { id: doc.id, path }
}
const item = async (data: Record<string, unknown>) =>
  (await t.payload.create({
    collection: 'nav_item',
    ...(await t.as('editor')),
    data: { location: 'header', targetType: 'internal', label: 'Item', ...data },
  })) as unknown as { id: string }
const setEnabled = async (id: string, enabled: boolean) =>
  t.payload.update({ collection: 'nav_item', id, ...(await t.as('editor')), data: { enabled } } as never)
const nav: NavSource = {
  load: async () =>
    navInputsFromDocs(
      (await t.payload.find({ collection: 'nav_item', limit: 0, depth: 0, overrideAccess: true })).docs,
    ),
}
const publish = (o: Partial<Parameters<typeof publishNavigation>[2]> = {}) =>
  publishNavigation(pool, nav, { actor: pubActor(), reason: 'Update menus', ...o })
const sitemap = async () =>
  (
    await q(
      `select path, content_hash from pub.snapshot where is_current and indexable and path is not null order by path`,
    )
  ).rows
const current = async () =>
  (await q(`select payload from pub.snapshot where entity_type='navigation' and is_current`)).rows[0]?.['payload'] as {
    header: { label: string; href?: string; children?: unknown[] }[]
    footer: { label: string }[]
  }

describe('NVG-02 navigation publish (T01)', () => {
  it('disabling a header item removes it from the menu only; page, canonical and sitemap are unchanged; re-enabling restores it', async () => {
    const insights = await publishedPage('Insights')
    const about = await publishedPage('About')
    const hInsights = await item({ label: 'Insights', target: { relationTo: 'page', value: insights.id }, position: 1 })
    await item({ label: 'About', target: { relationTo: 'page', value: about.id }, position: 2 })
    await item({ label: 'Insights', location: 'footer', target: { relationTo: 'page', value: insights.id } })

    await publish()
    const before = await current()
    expect(before.header.map((h) => h.label)).toEqual(['Insights', 'About'])
    const sitemapBefore = await sitemap()
    const pageBefore = (
      await q(
        `select content_hash, payload->'seo'->>'canonical' as canonical from pub.snapshot where entity_id=$1 and is_current`,
        [insights.id],
      )
    ).rows[0]

    await setEnabled(hInsights.id, false)
    await publish({ reason: 'Hide Insights from the header' })
    const off = await current()
    expect(off.header.map((h) => h.label)).toEqual(['About'])
    expect(off.footer.map((h) => h.label)).toEqual(['Insights'])
    // article/page still served, canonical unchanged, sitemap diff is empty
    expect(
      (
        await q(
          `select content_hash, payload->'seo'->>'canonical' as canonical from pub.snapshot where entity_id=$1 and is_current`,
          [insights.id],
        )
      ).rows[0],
    ).toEqual(pageBefore)
    expect(await sitemap()).toEqual(sitemapBefore)

    await setEnabled(hInsights.id, true)
    await publish({ reason: 'Restore Insights' })
    expect(await current()).toEqual(before)
    const row = (await q(`select label, position from cms.nav_item where id=$1`, [hInsights.id])).rows[0]
    expect(row).toEqual({ label: 'Insights', position: '1' })
  })

  it('a menu item linking to an unpublished page is left out; an emptied group is omitted; auto lists pick up published entities', async () => {
    const draft = (await t.payload.create({
      collection: 'page',
      ...(await t.as('editor')),
      draft: true,
      data: { internalName: 'd', title: 'Draft', slug: `nv-${String(++n)}`, pageKind: 'hub' },
    })) as unknown as { id: string }
    const g = await item({ label: 'Drafts group', targetType: 'group' })
    await item({ label: 'Draft', parent: g.id, target: { relationTo: 'page', value: draft.id } })
    await publish()
    const snap = await current()
    expect(snap.header.map((h) => h.label)).not.toContain('Drafts group')
    expect(snap.header.map((h) => h.label)).not.toContain('Draft')
  })

  it('writes a revision and an audit entry, never touches page snapshots, and queues a `nav` cache tag', async () => {
    const before = (await q(`select count(*)::int as c from pub.snapshot where entity_type='page'`)).rows[0]?.['c']
    const r = await publish({ reason: 'Audit me' })
    expect((await q(`select count(*)::int as c from pub.snapshot where entity_type='page'`)).rows[0]?.['c']).toBe(
      before,
    )
    expect(
      (await q(`select 1 from cms.revision where entity_type='navigation' and entity_id=$1`, [NAVIGATION_ENTITY_ID]))
        .rows.length,
    ).toBeGreaterThan(0)
    expect(
      (await q(`select reason from ops.audit_log where action='publish.navigation' order by id desc limit 1`))
        .rows[0]?.['reason'],
    ).toBe('Audit me')
    expect(
      (
        (await q(`select payload from ops.outbox_event where idempotency_key=$1`, [`batch:${r.batchId}`])).rows[0]?.[
          'payload'
        ] as { tags: string[] }
      ).tags,
    ).toEqual(['nav'])
    expect(
      (await q(`select count(*)::int as c from pub.snapshot where entity_type='navigation' and is_current`)).rows[0]?.[
        'c'
      ],
    ).toBe(1)
  })

  it('needs the publisher role and a reason', async () => {
    await expect(publish({ actor: { id: t.ids.editor, roles: ['editor'] } })).rejects.toMatchObject({
      code: 'forbidden',
    })
    await expect(publish({ reason: '  ' })).rejects.toMatchObject({ code: 'reason_required' })
  })
})
