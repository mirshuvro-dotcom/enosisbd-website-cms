import { relatedContent, type RelatedCandidate, type RelatedSubject } from '@enosis/content-rules'
import { renderableSections, type SectionIssue, type SectionRegistry } from '@enosis/sections'

/**
 * Builds the public snapshot of ONE page from its already-loaded revision (PUB-01). PURE: no I/O, no clock (the caller passes
 * `now`), no randomness; the same input always gives the same output, and the input is never modified. Preview uses this same
 * function (doc 03), so what an editor previews is what gets published.
 *
 * Invariant 6: every output (sections, TOC, JSON-LD inputs, related cards) is derived from ONE list, `renderableSections`.
 * A disabled or scheduled-out section therefore cannot appear in any of them.
 */
export interface StoredSection {
  id: string
  type: string
  schemaVersion: number
  position: number
  enabled: boolean
  anchor?: string | null | undefined
  variant?: string | null | undefined
  payload?: unknown
  visibleFrom?: string | null | undefined
  visibleUntil?: string | null | undefined
  sharedBlockId?: string | null | undefined
  overrides?: Record<string, unknown> | undefined
}

export interface PageInput {
  entityType: string
  entityId: string
  /** Normalised public path of the page's live or reserved route. */
  path: string
  template: { key: string; variant?: string }
  h1: string
  summary?: string
  seo: {
    title: string
    description: string
    ogTitle?: string
    ogDescription?: string
    canonical?: string | null
    indexPolicy: 'index' | 'noindex'
  }
  sections: readonly StoredSection[]
  breadcrumbs?: readonly { label: string; path: string }[]
}

export interface EntityRef {
  path: string
  title: string
  published: boolean
}

/** What a testimonial section shows, copied from the testimonial entity at publish with its approval state (never edited in the section). */
export interface TestimonialEmbed {
  quote: string
  attribution: string
  source: string
}

/** A person shown by `team_grid`, copied from the author entity: only verified credentials (invariant 7). */
export interface PersonEmbed {
  name: string
  roleTitle?: string
  credentials: { title: string; issuer?: string }[]
}

/** A case-study result shown by `proof_strip` / `outcomes`, copied at publish. Only approved, sourced, unexpired results of a case that allows their use reach here. */
export interface ResultEmbed {
  statement: string
  metricValue?: string
  metricUnit?: string
  metricPeriod?: string
  source: string
}

/** An enabled offer of the page's service, copied by `offer_variants`. No price or duration exists on offers. */
export interface OfferEmbed {
  id: string
  name: string
  summary?: string
  engagementNote?: string
}

/** An image shown by `media_text`: descriptors only (no URL: delivery is the CDN step). */
export interface MediaEmbed {
  alt?: string
  decorative: boolean
  width?: number
  height?: number
  kind: string
  sha256?: string
  caption?: string
}

export interface BuildContext {
  registry: SectionRegistry
  now: Date
  /** Origin used for canonical URLs, e.g. `https://www.example.com` (from settings, never hard-coded in content). */
  siteUrl: string
  /** Include a table of contents (templates that allow `toc`). */
  toc: boolean
  /** Every entity a section may link to, by id. Only `published` ones resolve (invariant 5). */
  entities: ReadonlyMap<string, EntityRef>
  /** Shared blocks used by this page's sections, by id. */
  sharedBlocks: ReadonlyMap<string, { type: string; payload: unknown }>
  /** Company contact details from the current site settings snapshot, used only to check a `contact_details` block is not empty. */
  contacts?: { email?: string; phone?: string }
  /** Testimonials a `testimonial` section may show, by id: ONLY ones that pass `testimonialShowable()` (approved, sourced, unexpired). Their text is copied into the snapshot. */
  testimonials?: ReadonlyMap<string, TestimonialEmbed>
  /** Authors a `team_grid` may show, by id (verified credentials only). */
  people?: ReadonlyMap<string, PersonEmbed>
  /** Case results a `proof_strip` item or an `outcomes` `proofRef` may show, by result id (showable ones only). */
  results?: ReadonlyMap<string, ResultEmbed>
  /** Enabled offers of this page's service, in display order. Empty or absent on any other page. */
  offers?: readonly OfferEmbed[]
  /** Catalogued images a `media_text` may show, by media id (images only; a PDF is not here). */
  media?: ReadonlyMap<string, MediaEmbed>
  /**
   * Related-content inputs for the page's `related_*` sections: the subject (WITHOUT pins: each section brings its own) and the
   * published candidates, each tagged with its entity type so a section only shows the kind of entity it is for. Omit when the
   * page has none: a related section then shows only what its editor pinned.
   */
  related?: {
    subject: RelatedSubject
    candidates: readonly (RelatedCandidate & { entityType: string; group?: string })[]
  }
}

/**
 * Section types that show related content (`case_cards` works the same way, for case studies), the entity type each one lists and how many cards it may show (doc 05 §2). Cards are
 * built only for a renderable section; a section with no card at all is omitted from the snapshot (doc 05: omit, never empty).
 */
const RELATED_SECTIONS = {
  related_services: { entityType: 'service', cap: 6 },
  related_industries: { entityType: 'industry', cap: 6 },
  related_insights: { entityType: 'article', cap: 3 },
  case_cards: { entityType: 'case_study', cap: 3 },
} as const
const RELATED_SECTION_TYPES = Object.keys(RELATED_SECTIONS) as (keyof typeof RELATED_SECTIONS)[]
/** Section types that need the published pool of entities (the related lists and the hub listing). */
export const POOL_SECTION_TYPES: readonly string[] = [...RELATED_SECTION_TYPES, 'entity_cards']
/** The most cards a hub listing puts in a snapshot (the site paginates above 24). */
const LISTING_CAP = 100

export interface PageSnapshotBody {
  entityType: string
  entityId: string
  path: string
  template: { key: string; variant?: string }
  h1: string
  summary?: string
  design?: { slug: string; key?: string; copyOffset: number; homepageRedesign?: boolean }
  articleCategory?: string
  seo: {
    title: string
    description: string
    canonical: string
    robots: string
    breadcrumbs: { label: string; path: string }[]
    openGraph?: { title?: string; description?: string }
  }
  toc: { anchor: string; label: string }[]
  sections: {
    id: string
    type: string
    schemaVersion: number
    variant?: string
    anchor: string
    heading?: string
    data: unknown
  }[]
  /** Resolved entity references used by the sections' data (published targets only). */
  links: Record<string, { path: string; title: string }>
  /** Related cards per related-section id; absent when there is nothing to show (the section is then omitted). */
  related: Record<string, { items: { id: string; reason: 'pinned' | 'auto'; path: string; title: string }[] }>
  /** Facts for the JSON-LD builder (SMD-01), taken from renderable content only. */
  jsonLdInputs: { name: string; description: string; url: string; sections: { id: string; type: string }[] }
}

interface BuildResult {
  snapshot: PageSnapshotBody
  /** References that point to unpublished or missing entities (PUB-LINK-001 turns these into blocking findings). */
  unresolved: { sectionId: string; entityId: string }[]
}

export class SnapshotError extends Error {
  readonly issues: readonly (SectionIssue & { sectionId?: string })[]
  constructor(issues: readonly (SectionIssue & { sectionId?: string })[]) {
    super(
      `Cannot build snapshot: ${issues.map((i) => `${i.sectionId ? `${i.sectionId}: ` : ''}${i.path}: ${i.message}`).join('; ')}`,
    )
    this.name = 'SnapshotError'
    this.issues = issues
  }
}

const slugAnchor = (type: string) => type.replace(/_/g, '-')

export function buildPageSnapshot(page: PageInput, ctx: BuildContext): BuildResult {
  const { registry } = ctx
  const live = renderableSections(page.sections, ctx.now)
  const issues: (SectionIssue & { sectionId?: string })[] = []
  for (const i of registry.validatePage(
    live.map((s) => ({ ...s, sharedBlockId: s.sharedBlockId ?? null, overrides: s.overrides ?? {} })),
  )) {
    const sectionId = i.index === null ? undefined : live[i.index]?.id
    issues.push(sectionId === undefined ? i : { ...i, sectionId })
  }

  const used = new Set<string>()
  for (const s of live) if (s.anchor) used.add(s.anchor)
  const anchorOf = (s: StoredSection): string => {
    if (s.anchor) return s.anchor
    const base = slugAnchor(s.type)
    let a = base
    for (let n = 2; used.has(a); n++) a = `${base}-${String(n)}`
    used.add(a)
    return a
  }

  const links: PageSnapshotBody['links'] = {}
  const unresolved: BuildResult['unresolved'] = []
  const sections: PageSnapshotBody['sections'] = []
  const toc: PageSnapshotBody['toc'] = []
  const related: PageSnapshotBody['related'] = {}

  for (const s of live) {
    const def = registry.get(s.type)
    if (!def) continue // already reported by validatePage
    let payload: unknown = s.payload
    if (s.sharedBlockId) {
      const shared = ctx.sharedBlocks.get(s.sharedBlockId)
      if (!shared) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'sharedBlock',
          message: `shared block ${s.sharedBlockId} not found`,
        })
        continue
      }
      if (shared.type !== s.type) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'sharedBlock',
          message: `shared block is a ${shared.type}, not a ${s.type}`,
        })
        continue
      }
      const r = registry.resolveShared(s.type, shared.payload, s.overrides ?? {})
      for (const i of r.issues) issues.push({ ...i, sectionId: s.id })
      payload = r.payload
    }
    let data: unknown
    try {
      data = def.schema.parse(registry.migrate(s.type, payload, s.sharedBlockId ? def.schemaVersion : s.schemaVersion))
    } catch (e) {
      issues.push({
        index: null,
        sectionId: s.id,
        path: 'payload',
        message: e instanceof Error ? e.message : 'invalid payload',
      })
      continue
    }
    if (s.type === 'contact_details') {
      const c = data as { email?: string; phone?: string }
      if (!(c.email ?? ctx.contacts?.email) && !(c.phone ?? ctx.contacts?.phone)) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'payload',
          message: 'No contact route: give an email or phone here or in site settings',
        })
        continue
      }
    }
    if (s.type === 'testimonial') {
      const ref = (data as { testimonialRef: string }).testimonialRef
      const t = ctx.testimonials?.get(ref)
      if (!t) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'payload.testimonialRef',
          message: `Testimonial ${ref} cannot be shown: it must exist, be approved, have a source, belong to a case or client and not be expired`,
        })
        continue
      }
      data = { ...(data as object), ...t, approvalState: 'approved' }
    }
    if (s.type === 'team_grid') {
      const refs = (data as { people: { authorRef: string }[] }).people
      const missing = refs.filter((p) => !ctx.people?.has(p.authorRef))
      if (missing.length > 0) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'payload.people',
          message: `Team member${missing.length > 1 ? 's' : ''} not found: ${missing.map((m) => m.authorRef).join(', ')}`,
        })
        continue
      }
      data = {
        people: refs.map((p) => ({ authorRef: p.authorRef, ...ctx.people?.get(p.authorRef) })),
      }
    }
    if (s.type === 'proof_strip' || s.type === 'outcomes') {
      const items = (data as { items: { resultRef?: string; proofRef?: string }[] }).items
      const refOf = (i: { resultRef?: string; proofRef?: string }) => i.resultRef ?? i.proofRef
      const missing = items.flatMap((i) => {
        const r = refOf(i)
        return r && !ctx.results?.has(r) ? [r] : []
      })
      if (missing.length > 0) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'payload.items',
          message: `Result cannot be shown: ${missing.join(', ')} (it must exist, be approved, have a source, not be expired, and its case study must allow its use)`,
        })
        continue
      }
      data = {
        items: items.map((i) => {
          const r = refOf(i)
          const proof = r ? ctx.results?.get(r) : undefined
          return { ...i, ...(proof ? { proof: { ...proof, approvalState: 'approved' } } : {}) }
        }),
      }
    }
    if (s.type === 'offer_variants') {
      const o = data as { intro?: string; overrides: { offerRef: string; summary: string }[] }
      if (!ctx.offers || ctx.offers.length === 0) continue // suppress-empty: the page has no enabled offer, so no section
      const text = new Map(o.overrides.map((x) => [x.offerRef, x.summary]))
      data = {
        ...(o.intro ? { intro: o.intro } : {}),
        offers: ctx.offers.map((x) => ({ ...x, ...(text.has(x.id) ? { summary: text.get(x.id) } : {}) })),
      }
    }
    if (s.type === 'media_text') {
      const ref = (data as { mediaRef: string }).mediaRef
      const m = ctx.media?.get(ref)
      if (!m) {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'payload.mediaRef',
          message: `Image ${ref} cannot be shown: it must exist in the media library and be an image, not a document`,
        })
        continue
      }
      data = { ...(data as object), media: m }
    }
    if (s.type === 'entity_cards') {
      const d = data as { source: string; heading?: string; scope?: string; pinned: { targetRef: string }[] }
      if (s.variant === 'grouped' && d.source !== 'service') {
        issues.push({
          index: null,
          sectionId: s.id,
          path: 'variant',
          message: 'Grouping by category applies to services only',
        })
        continue
      }
      const pool = (ctx.related?.candidates ?? []).filter(
        (c) =>
          c.entityType === d.source &&
          ctx.entities.get(c.id)?.published &&
          (d.scope !== 'own_category' || c.group === ctx.related?.subject.id),
      )
      const title = (id: string) => ctx.entities.get(id)?.title ?? ''
      const pinOrder = new Map(d.pinned.map((p, i) => [p.targetRef, i]))
      const ordered = [...pool].sort((a, b) => {
        const pa = pinOrder.get(a.id)
        const pb = pinOrder.get(b.id)
        if (pa !== undefined || pb !== undefined) return (pa ?? Infinity) - (pb ?? Infinity)
        return title(a.id).localeCompare(title(b.id)) || a.id.localeCompare(b.id)
      })
      const card = (c: (typeof pool)[number]) => ({
        id: c.id,
        path: ctx.entities.get(c.id)?.path ?? '',
        title: title(c.id),
      })
      const cards = ordered.slice(0, LISTING_CAP)
      if (cards.length === 0) continue // nothing published to list: omit, never render empty
      const base = { source: d.source, ...(d.heading ? { heading: d.heading } : {}) }
      if (s.variant === 'grouped') {
        const groups = new Map<string, ReturnType<typeof card>[]>()
        for (const c of cards) groups.set(c.group ?? '', [...(groups.get(c.group ?? '') ?? []), card(c)])
        const named = [...groups.entries()]
          .filter(([g]) => g !== '')
          .map(([g, items]) => ({ id: g, title: title(g), items }))
          .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id))
        const rest = groups.get('')
        data = { ...base, groups: [...named, ...(rest ? [{ id: null, title: null, items: rest }] : [])] }
      } else data = { ...base, items: cards.map(card) }
    }
    const rel = (RELATED_SECTIONS as Record<string, { entityType: string; cap: number } | undefined>)[s.type]
    if (rel) {
      // Related lists: pins first, then automatic matches (REL-01). A pin that is not published is dropped by the engine, like any
      // other candidate, so it never blocks the page; a section with nothing to show is omitted (never rendered empty).
      const pins = (data as { pinned?: { targetRef: string; linkText?: string | undefined }[] }).pinned ?? []
      const text = new Map(pins.map((p) => [p.targetRef, p.linkText]))
      const subject = {
        ...(ctx.related?.subject ?? { id: page.entityId, serviceIds: [], industryIds: [] }),
        pinnedIds: pins.map((p) => p.targetRef),
      }
      const pool = (ctx.related?.candidates ?? []).filter((c) => c.entityType === rel.entityType)
      const cards = relatedContent(subject, pool, rel.cap).items.flatMap((it) => {
        const e = ctx.entities.get(it.id)
        return e?.published ? [{ id: it.id, reason: it.reason, path: e.path, title: text.get(it.id) || e.title }] : []
      })
      if (cards.length === 0) continue
      related[s.id] = { items: cards }
    } else
      for (const ref of def.references?.(data) ?? []) {
        const target = ctx.entities.get(ref)
        if (target?.published) links[ref] = { path: target.path, title: target.title }
        else unresolved.push({ sectionId: s.id, entityId: ref })
      }
    const anchor = anchorOf(s)
    if (ctx.toc && def.label) toc.push({ anchor, label: def.label })
    sections.push({
      id: s.id,
      type: s.type,
      schemaVersion: def.schemaVersion,
      ...(s.variant ? { variant: s.variant } : {}),
      anchor,
      data,
    })
  }
  if (issues.length > 0) throw new SnapshotError(issues)

  const canonical = page.seo.canonical ?? `${ctx.siteUrl.replace(/\/$/, '')}${page.path}`
  return {
    snapshot: {
      entityType: page.entityType,
      entityId: page.entityId,
      path: page.path,
      template: { key: page.template.key, ...(page.template.variant ? { variant: page.template.variant } : {}) },
      h1: page.h1,
      ...(page.summary ? { summary: page.summary } : {}),
      seo: {
        title: page.seo.title,
        description: page.seo.description,
        ...(page.seo.ogTitle || page.seo.ogDescription
          ? {
              openGraph: {
                ...(page.seo.ogTitle ? { title: page.seo.ogTitle } : {}),
                ...(page.seo.ogDescription ? { description: page.seo.ogDescription } : {}),
              },
            }
          : {}),
        canonical,
        robots: page.seo.indexPolicy === 'index' ? 'index,follow' : 'noindex,follow',
        breadcrumbs: (page.breadcrumbs ?? []).map((b) => ({ label: b.label, path: b.path })),
      },
      toc,
      sections,
      links,
      related,
      jsonLdInputs: {
        name: page.h1,
        description: page.summary ?? page.seo.description,
        url: canonical,
        sections: sections.map((s) => ({ id: s.id, type: s.type })),
      },
    },
    unresolved,
  }
}
