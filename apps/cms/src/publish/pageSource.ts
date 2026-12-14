import {
  testimonialShowable,
  validatePublish,
  visibleCaseResults,
  type EvidenceState,
  type PublishFacts,
} from '@enosis/content-rules'
import { presetIssues, renderableSections, type Preset, type SectionRegistry } from '@enosis/sections'
import {
  POOL_SECTION_TYPES,
  SnapshotError,
  buildPageSnapshot,
  type BuildContext,
  type EntityRef,
  type PageInput,
  type PageSnapshotBody,
  type MediaEmbed,
  type OfferEmbed,
  type PersonEmbed,
  type ResultEmbed,
  type TestimonialEmbed,
  type StoredSection,
} from '@enosis/snapshot-builder'
import type { SqlRunner } from '../routes/registry'
import { revisionApproval } from '../workflow/revisions'
import { relatedFacts, type PoolRow } from './relatedFacts'
import { PublishError, type Loaded, type PublishItem, type PublishSource } from './publish'

/**
 * The `PublishSource` for page-like documents (PUB-02 wiring): reads the immutable revision (`cms.revision.content` is the
 * document as Payload stores it, depth 0), the route, shared blocks and the published targets of its links, builds the
 * snapshot with the PUB-01 builder and assembles the facts VAL-01 judges. Everything is read through the publish
 * transaction's `q`, so what is validated is what is published.
 */
interface PageSourceConfig {
  registry: SectionRegistry
  /** Origin for canonical URLs (settings; never hard-coded in content). */
  siteUrl: string
  now: () => Date
  /** Preset for a template key, when one is defined (SCT-03). */
  presetFor: (templateKey: string) => Preset | undefined
  /** Template keys that show a table of contents. */
  tocTemplates?: readonly string[]
}

type Doc = Record<string, unknown>
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const idOf = (v: unknown): string | null =>
  typeof v === 'string' || typeof v === 'number'
    ? String(v)
    : typeof v === 'object' && v !== null && 'id' in v
      ? idOf(v.id)
      : null

/** Section types that are not "primary content" for PUB-BODY-001 (calls to action and related-content lists). */
const isPrimary = (type: string) => type !== 'cta_block' && !type.startsWith('related_')

function storedSections(doc: Doc): StoredSection[] {
  const rows = Array.isArray(doc['sections']) ? (doc['sections'] as Doc[]) : []
  return rows.map((r, position) => {
    const overrides = r['overrides']
    return {
      id: str(r['id']) || `s${String(position)}`,
      type: str(r['blockType']),
      schemaVersion: typeof r['schemaVersion'] === 'number' ? r['schemaVersion'] : 1,
      position,
      enabled: r['enabled'] !== false,
      anchor: str(r['anchor']) || null,
      variant: str(r['variant']) || null,
      payload: r['payload'],
      visibleFrom: str(r['visibleFrom']) || null,
      visibleUntil: str(r['visibleUntil']) || null,
      sharedBlockId: idOf(r['sharedBlock']),
      overrides: typeof overrides === 'object' && overrides !== null ? (overrides as Record<string, unknown>) : {},
    }
  })
}

export function pageSource(cfg: PageSourceConfig): PublishSource & {
  inspect(item: { entityType: string; entityId: string }, doc: Doc, q: SqlRunner): Promise<PublishFacts>
  /** The same assembly publish uses, over a document that is not a stored revision (preview, PVW-01). */
  preview(
    item: { entityType: string; entityId: string },
    doc: Record<string, unknown>,
    q: SqlRunner,
    asOf?: Date,
  ): Promise<PageSnapshotBody>
} {
  async function assemble(item: { entityType: string; entityId: string }, doc: Doc, q: SqlRunner, now: Date) {
    const k = `${item.entityType}/${item.entityId}`
    const route = (
      await q(
        `select path from cms.route where entity_type = $1 and entity_id = $2 and state in ('reserved','live','withdrawn')`,
        [item.entityType, item.entityId],
      )
    ).rows[0]
    const path = route ? String(route['path']) : null
    const seo = (typeof doc['seo'] === 'object' && doc['seo'] !== null ? doc['seo'] : {}) as Doc
    const templateKey = str(doc['templateKey'])
    const sections = storedSections(doc)

    const sharedIds = [...new Set(sections.flatMap((s) => (s.sharedBlockId ? [s.sharedBlockId] : [])))]
    const sharedBlocks: BuildContext['sharedBlocks'] = new Map(
      sharedIds.length === 0
        ? []
        : (await q(`select id, type, payload from cms.shared_block where id = any($1::uuid[])`, [sharedIds])).rows.map(
            (r) => [String(r['id']), { type: str(r['type']), payload: r['payload'] }] as const,
          ),
    )

    const page: PageInput = {
      entityType: item.entityType,
      entityId: item.entityId,
      path: path ?? '',
      template: { key: templateKey },
      h1: str(doc['h1']),
      ...(str(doc['summary']) ? { summary: str(doc['summary']) } : {}),
      seo: {
        title: str(seo['metaTitle']) || str(doc['title']),
        description: str(seo['metaDescription']),
        ...(str(seo['ogTitle']) ? { ogTitle: str(seo['ogTitle']) } : {}),
        ...(str(seo['ogDescription']) ? { ogDescription: str(seo['ogDescription']) } : {}),
        canonical: str(seo['canonicalOverride']) || null,
        indexPolicy: seo['indexPolicy'] === 'noindex' ? 'noindex' : 'index',
      },
      sections,
    }
    let testimonials: BuildContext['testimonials']
    const testimonialIds = [
      ...new Set(
        sections.flatMap((s) => {
          if (!s.enabled || s.type !== 'testimonial') return []
          const p = s.sharedBlockId ? sharedBlocks.get(s.sharedBlockId)?.payload : s.payload
          const id = (p as { testimonialRef?: unknown } | null | undefined)?.testimonialRef
          return typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id) ? [id] : []
        }),
      ),
    ]
    if (testimonialIds.length > 0) {
      const found = new Map<string, TestimonialEmbed>()
      testimonials = found
      for (const r of (
        await q(
          `select id, quote, attribution, source, case_study_id, client_id, approval_state, expires_at from cms.testimonial where id = any($1::uuid[])`,
          [testimonialIds],
        )
      ).rows)
        if (
          testimonialShowable(
            {
              caseStudyId: str(r['case_study_id']) || null,
              clientId: str(r['client_id']) || null,
              approvalState: r['approval_state'] as EvidenceState,
              source: str(r['source']),
              expiresAt: r['expires_at'] ? new Date(r['expires_at'] as string).toISOString() : null,
            },
            now,
          )
        )
          found.set(String(r['id']), {
            quote: str(r['quote']),
            attribution: str(r['attribution']),
            source: str(r['source']),
          })
    }
    let people: BuildContext['people']
    const authorIds = [
      ...new Set(
        sections.flatMap((s) => {
          if (!s.enabled || s.type !== 'team_grid') return []
          const p = s.sharedBlockId ? sharedBlocks.get(s.sharedBlockId)?.payload : s.payload
          const list = (p as { people?: ({ authorRef?: unknown } | null)[] } | null | undefined)?.people
          return (Array.isArray(list) ? list : []).flatMap((x) => {
            const id = x?.authorRef
            return typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id) ? [id] : []
          })
        }),
      ),
    ]
    if (authorIds.length > 0) {
      const found = new Map<string, PersonEmbed>()
      people = found
      for (const r of (await q(`select id, name, role_title from cms.author where id = any($1::uuid[])`, [authorIds]))
        .rows) {
        const creds = (
          await q(
            `select title, issuer from cms.author_credentials where _parent_id = $1 and verified_by_id is not null and verified_at is not null order by _order`,
            [r['id']],
          )
        ).rows
        found.set(String(r['id']), {
          name: str(r['name']),
          ...(str(r['role_title']) ? { roleTitle: str(r['role_title']) } : {}),
          credentials: creds.map((c) => ({
            title: str(c['title']),
            ...(str(c['issuer']) ? { issuer: str(c['issuer']) } : {}),
          })),
        })
      }
    }
    let results: BuildContext['results']
    const resultIds = [
      ...new Set(
        sections.flatMap((s) => {
          if (!s.enabled || (s.type !== 'proof_strip' && s.type !== 'outcomes')) return []
          const p = s.sharedBlockId ? sharedBlocks.get(s.sharedBlockId)?.payload : s.payload
          const list = (p as { items?: ({ resultRef?: unknown; proofRef?: unknown } | null)[] } | null | undefined)
            ?.items
          return (Array.isArray(list) ? list : []).flatMap((x) => {
            const id = x?.resultRef ?? x?.proofRef
            return typeof id === 'string' && id.length > 0 && id.length <= 64 ? [id] : []
          })
        }),
      ),
    ]
    if (resultIds.length > 0) {
      const found = new Map<string, ResultEmbed>()
      results = found
      for (const r of (
        await q(
          `select r.id, r.statement, r.metric_value, r.metric_unit, r.metric_period, r.source, r.approval_state, r.expires_at, c.permission_state
           from cms.case_study_results r join cms.case_study c on c.id = r._parent_id where r.id = any($1::text[])`,
          [resultIds],
        )
      ).rows) {
        const [shown] = visibleCaseResults(
          [
            {
              statement: str(r['statement']),
              source: str(r['source']),
              approvalState: r['approval_state'] as EvidenceState,
              expiresAt: r['expires_at'] ? new Date(r['expires_at'] as string).toISOString() : null,
            },
          ],
          now,
        )
        // The case must allow its results to be used at all (named or anonymised); a denied or unrequested case shows nothing.
        const permitted = r['permission_state'] === 'named_approved' || r['permission_state'] === 'anonymized_approved'
        if (!shown || !permitted) continue
        found.set(String(r['id']), {
          statement: shown.statement,
          ...(str(r['metric_value']) ? { metricValue: str(r['metric_value']) } : {}),
          ...(str(r['metric_unit']) ? { metricUnit: str(r['metric_unit']) } : {}),
          ...(str(r['metric_period']) ? { metricPeriod: str(r['metric_period']) } : {}),
          source: str(shown.source),
        })
      }
    }
    let offers: BuildContext['offers']
    if (item.entityType === 'service' && sections.some((s) => s.enabled && s.type === 'offer_variants'))
      offers = (
        await q(
          `select id, name, summary, engagement_note from cms.service_offer where parent_service_id = $1 and enabled order by display_order, name`,
          [item.entityId],
        )
      ).rows.map((r): OfferEmbed => ({
        id: str(r['id']),
        name: str(r['name']),
        ...(str(r['summary']) ? { summary: str(r['summary']) } : {}),
        ...(str(r['engagement_note']) ? { engagementNote: str(r['engagement_note']) } : {}),
      }))
    let media: BuildContext['media']
    const mediaIds = [
      ...new Set(
        sections.flatMap((s) => {
          if (!s.enabled || s.type !== 'media_text') return []
          const p = s.sharedBlockId ? sharedBlocks.get(s.sharedBlockId)?.payload : s.payload
          const id = (p as { mediaRef?: unknown } | null | undefined)?.mediaRef
          return typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id) ? [id] : []
        }),
      ),
    ]
    if (mediaIds.length > 0) {
      const found = new Map<string, MediaEmbed>()
      media = found
      for (const r of (
        await q(
          `select id, kind, alt, decorative, caption, sha256, width, height from cms.media where id = any($1::uuid[])`,
          [mediaIds],
        )
      ).rows) {
        if (r['kind'] === 'pdf') continue
        found.set(String(r['id']), {
          decorative: r['decorative'] === true,
          kind: str(r['kind']),
          ...(str(r['alt']) ? { alt: str(r['alt']) } : {}),
          ...(str(r['caption']) ? { caption: str(r['caption']) } : {}),
          ...(str(r['sha256']) ? { sha256: str(r['sha256']) } : {}),
          ...(r['width'] ? { width: Number(r['width']) } : {}),
          ...(r['height'] ? { height: Number(r['height']) } : {}),
        })
      }
    }
    const base: BuildContext = {
      registry: cfg.registry,
      now,
      siteUrl: cfg.siteUrl,
      toc: (cfg.tocTemplates ?? []).includes(templateKey),
      entities: new Map(),
      sharedBlocks,
      ...(testimonials ? { testimonials } : {}),
      ...(people ? { people } : {}),
      ...(results ? { results } : {}),
      ...(offers ? { offers } : {}),
      ...(media ? { media } : {}),
    }

    // Two passes keep the builder pure: the first finds which entities the sections refer to, then their published routes are read.
    const sectionFindings = (issues: SnapshotError['issues']): PublishFacts['sectionIssues'] =>
      issues.map((i) => ({ path: i.sectionId ? `${i.sectionId}.${i.path}` : i.path, message: i.message }))
    let first
    try {
      first = buildPageSnapshot(page, base)
    } catch (e) {
      if (!(e instanceof SnapshotError)) throw e
      const facts = baseFacts(doc, seo, sections, cfg.registry, sectionFindings(e.issues))
      throw new PublishError('validation_failed', `${k}: ${e.message}`, { [k]: validatePublish(facts) })
    }
    const wanted = [...new Set(first.unresolved.map((u) => u.entityId))]
    const entities = new Map<string, EntityRef>()
    if (wanted.length > 0)
      for (const r of (
        await q(
          `select entity_id, path, payload->>'h1' as title from pub.snapshot where is_current and path is not null and entity_id = any($1::uuid[])`,
          [wanted.filter((w) => /^[0-9a-f-]{36}$/i.test(w))],
        )
      ).rows)
        entities.set(String(r['entity_id']), { path: String(r['path']), title: str(r['title']), published: true })
    // Related lists need the published pool; read it only for a page that has an enabled related section.
    let related: BuildContext['related']
    if (sections.some((s) => s.enabled && POOL_SECTION_TYPES.includes(s.type))) {
      const pool: PoolRow[] = (
        await q(
          `select s.entity_type, s.entity_id, s.path, s.payload->>'h1' as title, s.lastmod, r.content
           from pub.snapshot s join cms.revision r on r.id = s.revision_id
           where s.is_current and s.path is not null and s.entity_type in ('service','industry','article','case_study','service_category')`,
          [],
        )
      ).rows.map((r) => ({
        entityType: String(r['entity_type']),
        entityId: String(r['entity_id']),
        path: String(r['path']),
        title: str(r['title']),
        lastmod: r['lastmod'] ? new Date(r['lastmod'] as Date | string).toISOString() : null,
        content: (r['content'] ?? {}) as Record<string, unknown>,
      }))
      const facts = relatedFacts({ ...item, doc }, pool)
      related = facts.related
      for (const [id, e] of facts.entities) if (!entities.has(id)) entities.set(id, e)
    }
    let contacts: BuildContext['contacts']
    if (sections.some((s) => s.enabled && s.type === 'contact_details')) {
      const row = (
        await q(
          `select payload->'contacts' as c from pub.snapshot where entity_type = 'site_settings' and is_current`,
          [],
        )
      ).rows[0]
      const c = (row?.['c'] ?? {}) as { email?: string; phone?: string }
      contacts = { ...(c.email ? { email: c.email } : {}), ...(c.phone ? { phone: c.phone } : {}) }
    }
    const built = buildPageSnapshot(page, {
      ...base,
      entities,
      ...(related ? { related } : {}),
      ...(contacts ? { contacts } : {}),
    })

    if (templateKey === 'page-home' && Array.isArray(doc['sections'])) {
      const headings = new Map(
        (doc['sections'] as Doc[]).map((section) => [str(section['id']), str(section['blockName'])]),
      )
      built.snapshot.sections = built.snapshot.sections.map((section) => {
        const heading = headings.get(section.id)
        return heading && !heading.includes('[website-copy:') ? { ...section, heading } : section
      })
      if (sections.some((section) => section.type === 'hero')) {
        built.snapshot.design = { slug: str(doc['slug']), copyOffset: 0, homepageRedesign: true }
      }
    }
    return { page, built, sections, seo, templateKey, path, now }
  }

  async function load(item: PublishItem, q: SqlRunner): Promise<Loaded> {
    const rev = (
      await q(`select content, created_at from cms.revision where id = $1 and entity_type = $2 and entity_id = $3`, [
        item.revisionId,
        item.entityType,
        item.entityId,
      ])
    ).rows[0]
    if (!rev)
      throw new PublishError('not_found', `${item.entityType}/${item.entityId}: revision ${item.revisionId} not found.`)
    const doc = rev['content'] as Doc
    const assembled = await assemble(item, doc, q, cfg.now())
    const { page, built } = assembled
    const prior = (
      await q(
        `select r.content from pub.snapshot s join cms.revision r on r.id = s.revision_id where s.entity_type=$1 and s.entity_id=$2 and s.is_current`,
        [item.entityType, item.entityId],
      )
    ).rows[0]
    const before = (prior?.['content'] ?? null) as Doc | null
    const seoChanged =
      !before ||
      JSON.stringify(before['seo'] ?? null) !== JSON.stringify(doc['seo'] ?? null) ||
      before['slug'] !== doc['slug']
    const approvals = await revisionApproval(q, item.revisionId, { seoChanged })

    const rich = Array.isArray(doc['sections'])
      ? (doc['sections'] as Doc[]).find((row) => row['blockType'] === 'rich_text')
      : undefined
    const offset = /\[website-copy:(\d+)\]$/.exec(str(rich?.['blockName']))?.[1]
    const designKey = /^site-demo:([a-z0-9-]+)$/.exec(str(doc['sourceId']))?.[1]
    const category = item.entityType === 'article' ? str(doc['category']) : ''
    return {
      snapshot: {
        ...built.snapshot,
        design: {
          ...built.snapshot.design,
          slug: str(doc['slug']),
          copyOffset: Number(offset ?? 0),
          ...(designKey ? { key: designKey } : {}),
        },
        ...(category ? { articleCategory: category } : {}),
      },
      facts: { ...factsFor(doc, assembled), approvals },
      indexable: page.seo.indexPolicy === 'index',
      lastmod: new Date(String(rev['created_at'])),
    }
  }

  function factsFor(
    doc: Doc,
    { built, sections, seo, templateKey, path, now }: Awaited<ReturnType<typeof assemble>>,
  ): PublishFacts {
    const preset = cfg.presetFor(templateKey)
    const live = built.snapshot.sections
    return {
      ...baseFacts(doc, seo, sections, cfg.registry, []),
      sections: live.map((s) => ({ id: s.id, type: s.type, primary: isPrimary(s.type) })),
      templateIssues: preset ? presetIssues(preset, renderableSections(sections, now), cfg.registry) : [],
      links: built.unresolved.map(({ sectionId, entityId }) => {
        const section = live.find((s) => s.id === sectionId)
        const ctaFields = section?.data as
          Record<'primary' | 'secondary' | 'cta', { targetRef: string; label: string } | undefined> | undefined
        const cta = [ctaFields?.primary, ctaFields?.secondary, ctaFields?.cta].find(
          (candidate) => candidate?.targetRef === entityId,
        )
        const sectionLabel = section?.heading || (section && cfg.registry.get(section.type)?.label)
        const label = cta ? `“${cta.label}”` : entityId
        return {
          path: `sections.${sectionId}`,
          kind: 'entity' as const,
          targetPublished: false,
          label: sectionLabel ? `${label} in ${sectionLabel}` : label,
        }
      }),
      route: { path },
    }
  }
  return {
    load,
    async inspect(item, doc, q) {
      return factsFor(doc, await assemble(item, doc, q, cfg.now()))
    },
    async preview(item, doc, q, asOf) {
      return (await assemble(item, doc, q, asOf ?? cfg.now())).built.snapshot
    },
  }
}

function baseFacts(
  doc: Doc,
  seo: Doc,
  sections: readonly StoredSection[],
  registry: SectionRegistry,
  sectionIssues: PublishFacts['sectionIssues'],
): PublishFacts {
  const tier = str(doc['tier'])
  const evidence = str(doc['evidenceState'])
  return {
    indexable: seo['indexPolicy'] !== 'noindex',
    h1: str(doc['h1']),
    metaTitle: str(seo['metaTitle']),
    metaDescription: str(seo['metaDescription']),
    title: str(doc['title']),
    sections: sections
      .filter((s) => s.enabled && registry.get(s.type))
      .map((s) => ({ id: s.id, type: s.type, primary: isPrimary(s.type) })),
    ...(sectionIssues ? { sectionIssues } : {}),
    ...(tier === 'core' || tier === 'conditional' || tier === 'validate'
      ? {
          industry: {
            tier,
            evidenceState: (evidence || 'unverified') as 'unverified' | 'in_validation' | 'approved' | 'rejected',
          },
        }
      : {}),
    // The approved-proof count needs the proof relations (not wired yet): report 0 rather than assume proof exists (invariant 7); waivable.
    ...(doc['proofRequired'] === true ? { proofRequired: true, approvedProofCount: 0 } : {}),
    copy: (
      [
        ['h1', str(doc['h1'])],
        ['title', str(doc['title'])],
        ['summary', str(doc['summary'])],
      ] as const
    )
      .filter(([, text]) => text !== '')
      .map(([path, text]) => ({ path, text })),
  }
}
