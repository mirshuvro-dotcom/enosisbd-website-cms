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
  seo: { title: string; description: string; canonical?: string | null; indexPolicy: 'index' | 'noindex' }
  sections: readonly StoredSection[]
  breadcrumbs?: readonly { label: string; path: string }[]
}

export interface EntityRef {
  path: string
  title: string
  published: boolean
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
  /** Related-content inputs for the page's `related_*` sections. Omit when the page has none. */
  related?: { subject: RelatedSubject; candidates: readonly RelatedCandidate[]; cap: number }
}

/** Section types that show related content. Their cards are built only when such a section is renderable. */
export const RELATED_SECTION_TYPES = ['related_services', 'related_industries', 'related_insights'] as const

export interface PageSnapshotBody {
  entityType: string
  entityId: string
  path: string
  template: { key: string; variant?: string }
  h1: string
  summary?: string
  seo: {
    title: string
    description: string
    canonical: string
    robots: string
    breadcrumbs: { label: string; path: string }[]
  }
  toc: { anchor: string; label: string }[]
  sections: { id: string; type: string; schemaVersion: number; variant?: string; anchor: string; data: unknown }[]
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

  const related: PageSnapshotBody['related'] = {}
  if (ctx.related) {
    const result = relatedContent(ctx.related.subject, ctx.related.candidates, ctx.related.cap)
    const cards = result.items.flatMap((it) => {
      const e = ctx.entities.get(it.id)
      return e?.published ? [{ id: it.id, reason: it.reason, path: e.path, title: e.title }] : []
    })
    if (cards.length > 0)
      for (const s of sections)
        if ((RELATED_SECTION_TYPES as readonly string[]).includes(s.type)) related[s.id] = { items: cards }
  }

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
