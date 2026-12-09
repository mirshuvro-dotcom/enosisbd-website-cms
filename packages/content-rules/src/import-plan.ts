import { serviceTemplateKey, isServiceVariant } from './service-rules'
import { INDUSTRY_TIERS } from './proof-rules'
import { isValidSlug } from './page-rules'

/**
 * Seed import planning (IMP-01). PURE: maps workbook-derived seed rows (`data/seed/*.json`) to document data and decides, per row,
 * what an import would do against what already exists. No I/O; the runner (`apps/cms/src/import`) only executes the plan.
 * Invariants: nothing is ever above `draft` (workflow status is not part of the data at all), industry evidence is always
 * `unverified`, rows are matched ONLY by `sourceId`, unknown existing rows are reported and never deleted, and an existing row
 * an editor has changed is never overwritten unless the operator asked for `update` AND the row is still a draft.
 */
export interface SeedCategory {
  name: string
  slug: string
  order: number
}
export interface SeedService {
  source_id: string
  name: string
  slug: string
  category: string
  primary_keyword: string | null
  us_monthly_sv: number | null
  template_variant: string
  status?: string
}
export interface SeedOffer {
  source_id: string
  name: string
  slug?: string
  parent: string
  has_route: boolean
}
export interface SeedIndustry {
  source_id: string
  name: string
  slug: string
  tier: string
  primary_keyword: string | null
  claim_guardrails: string | null
  publication_evidence_state?: string
  status?: string
  brief?: {
    persona?: string | null
    suggested_h1?: string | null
    draft_seo_title?: string | null
    meta_draft?: string | null
  } | null
}
export interface Seed {
  categories: readonly SeedCategory[]
  services: readonly SeedService[]
  offers: readonly SeedOffer[]
  industries: readonly SeedIndustry[]
}

export type ImportKind = 'service_category' | 'service' | 'service_offer' | 'industry'
export type ImportAction = 'create' | 'unchanged' | 'update' | 'drift' | 'conflict'

export interface ExistingDoc {
  id: string
  sourceId: string | null
  slug: string | null
  workflowStatus: string
  /** Flattened values of the compared fields (dotted names for groups, e.g. `seo.metaTitle`). */
  values: Readonly<Record<string, unknown>>
}
export interface PlannedOp {
  kind: ImportKind
  sourceId: string
  label: string
  action: ImportAction
  data: Record<string, unknown>
  /** Source ids of the documents this row points at, resolved by the runner (never guessed here). */
  refs: { field: 'category' | 'parentService'; sourceId: string }[]
  existingId?: string
  /** Compared fields that differ from the stored document. */
  changed: string[]
  note?: string
}
export interface ImportPlan {
  ops: PlannedOp[]
  /** Existing imported rows whose source id is not in the seed: reported, never deleted. */
  unknown: { kind: ImportKind; sourceId: string; id: string }[]
  /** Seed problems (the row is skipped), e.g. a missing category or an invalid slug. */
  issues: string[]
}

export const categorySourceId = (slug: string) => `CAT:${slug}`

const clean = (v: string | null | undefined): string | null => {
  const t = v?.trim()
  return t ? t : null
}
const LIMITS = { targetBuyer: 500, claimGuardrails: 2000, metaTitle: 300, metaDescription: 600, h1: 300, title: 300 }

const get = (o: Record<string, unknown>, path: string): unknown => {
  let cur: unknown = o
  for (const k of path.split('.'))
    cur = typeof cur === 'object' && cur !== null ? (cur as Record<string, unknown>)[k] : undefined
  return cur
}
const norm = (v: unknown) => (v === undefined || v === '' ? null : v)

/** Dotted paths compared for drift: exactly the fields the importer owns. */
const COMPARED: Record<ImportKind, readonly string[]> = {
  service_category: ['title', 'slug', 'displayOrder'],
  service: ['title', 'slug', 'variant', 'displayOrder', 'primaryKeyword', 'usMonthlySv'],
  service_offer: ['name', 'displayOrder'],
  industry: [
    'title',
    'slug',
    'tier',
    'targetBuyer',
    'claimGuardrails',
    'primaryKeyword',
    'displayOrder',
    'h1',
    'seo.metaTitle',
    'seo.metaDescription',
  ],
}
export const comparedFields = (kind: ImportKind): readonly string[] => COMPARED[kind]

export function planSeedImport(
  seed: Seed,
  existing: Readonly<Record<ImportKind, readonly ExistingDoc[]>>,
  opts: { update?: boolean } = {},
): ImportPlan {
  const ops: PlannedOp[] = []
  const issues: string[] = []
  const categoryBySlug = new Map(seed.categories.map((c) => [c.name, c.slug]))
  const seenSlug = new Set<string>()
  const seenId = new Set<string>()

  const decide = (
    kind: ImportKind,
    sourceId: string,
    label: string,
    data: Record<string, unknown>,
    refs: PlannedOp['refs'],
  ) => {
    if (seenId.has(`${kind}:${sourceId}`))
      return void issues.push(`${kind} ${sourceId}: duplicate source id in the seed.`)
    seenId.add(`${kind}:${sourceId}`)
    const slug = typeof data['slug'] === 'string' ? data['slug'] : null
    if (slug !== null) {
      if (!isValidSlug(slug)) return void issues.push(`${kind} ${sourceId}: "${String(slug)}" is not a valid slug.`)
      if (seenSlug.has(`${kind}:${slug}`))
        return void issues.push(`${kind} ${sourceId}: slug "${slug}" appears twice in the seed.`)
      seenSlug.add(`${kind}:${slug}`)
    }
    const mine = existing[kind].find((d) => d.sourceId === sourceId)
    if (!mine) {
      const clash = slug === null ? undefined : existing[kind].find((d) => d.slug === slug)
      ops.push(
        clash
          ? {
              kind, sourceId, label, data, refs, action: 'conflict', changed: [],
              note: `slug "${slug ?? ''}" is already used by another ${kind} that was not imported.`,
            }
          : { kind, sourceId, label, data, refs, action: 'create', changed: [] },
      ) // prettier-ignore
      return
    }
    const flat = Object.fromEntries(COMPARED[kind].map((p) => [p, get(data, p)]))
    const changed = COMPARED[kind].filter((p) => JSON.stringify(norm(flat[p])) !== JSON.stringify(norm(mine.values[p])))
    const action: ImportAction =
      changed.length === 0 ? 'unchanged' : opts.update && mine.workflowStatus === 'draft' ? 'update' : 'drift'
    ops.push({
      kind, sourceId, label, data, refs, action, existingId: mine.id, changed,
      ...(action === 'drift'
        ? { note: mine.workflowStatus === 'draft' ? 'differs from the seed; not overwritten (run with update).' : `is ${mine.workflowStatus}; never overwritten by import.` }
        : {}),
    }) // prettier-ignore
  }

  for (const c of seed.categories)
    decide(
      'service_category',
      categorySourceId(c.slug),
      c.name,
      { internalName: c.name, title: c.name, slug: c.slug, templateKey: 'service-category', displayOrder: c.order, hasLandingPage: false },
      [],
    ) // prettier-ignore

  const perCategory = new Map<string, number>()
  for (const s of seed.services) {
    const catSlug = categoryBySlug.get(s.category)
    if (!catSlug) {
      issues.push(`service ${s.source_id}: category "${s.category}" is not in the seed.`)
      continue
    }
    if (!isServiceVariant(s.template_variant)) {
      issues.push(`service ${s.source_id}: unknown template variant "${s.template_variant}".`)
      continue
    }
    const order = (perCategory.get(catSlug) ?? 0) + 1
    perCategory.set(catSlug, order)
    decide(
      'service',
      s.source_id,
      s.name,
      {
        internalName: s.name, title: s.name, slug: s.slug, variant: s.template_variant,
        templateKey: serviceTemplateKey(s.template_variant), displayOrder: order,
        primaryKeyword: clean(s.primary_keyword), usMonthlySv: s.us_monthly_sv,
      },
      [{ field: 'category', sourceId: categorySourceId(catSlug) }],
    ) // prettier-ignore
  }

  const knownServices = new Set(seed.services.map((s) => s.source_id))
  seed.offers.forEach((o, i) => {
    if (o.has_route)
      return void issues.push(`offer ${o.source_id}: has_route is true but offers are never routed (doc 05).`)
    if (!knownServices.has(o.parent))
      return void issues.push(`offer ${o.source_id}: parent ${o.parent} is not in the seed.`)
    decide('service_offer', o.source_id, o.name, { name: o.name, displayOrder: i + 1, enabled: true }, [
      { field: 'parentService', sourceId: o.parent },
    ])
  })

  seed.industries.forEach((ind, i) => {
    if (!(INDUSTRY_TIERS as readonly string[]).includes(ind.tier))
      return void issues.push(`industry ${ind.source_id}: unknown tier "${ind.tier}".`)
    const b = ind.brief ?? {}
    const data: Record<string, unknown> = {
      internalName: ind.name, title: ind.name, slug: ind.slug, templateKey: 'industry-detail', tier: ind.tier,
      // Never approved by import (invariant 7): evidence is recorded later by a subject reviewer.
      evidenceState: 'unverified',
      targetBuyer: clean(b.persona), claimGuardrails: clean(ind.claim_guardrails), primaryKeyword: clean(ind.primary_keyword),
      displayOrder: i + 1, h1: clean(b.suggested_h1),
      seo: { metaTitle: clean(b.draft_seo_title), metaDescription: clean(b.meta_draft), primaryKeyword: clean(ind.primary_keyword) },
    } // prettier-ignore
    const tooLong = (
      [
        ['targetBuyer', LIMITS.targetBuyer],
        ['claimGuardrails', LIMITS.claimGuardrails],
        ['h1', LIMITS.h1],
      ] as const
    ).find(([k, max]) => (typeof data[k] === 'string' ? data[k] : '').length > max)
    if (tooLong)
      return void issues.push(
        `industry ${ind.source_id}: ${tooLong[0]} is longer than ${String(tooLong[1])} characters.`,
      )
    decide('industry', ind.source_id, ind.name, data, [])
  })

  const known = new Set(ops.map((o) => `${o.kind}:${o.sourceId}`))
  const unknown = (Object.keys(existing) as ImportKind[]).flatMap((kind) =>
    existing[kind].flatMap((d) =>
      d.sourceId && !known.has(`${kind}:${d.sourceId}`) ? [{ kind, sourceId: d.sourceId, id: d.id }] : [],
    ),
  )
  return { ops, unknown, issues }
}

export interface ImportSummary {
  counts: Record<ImportKind, Record<ImportAction, number>>
  servicesPerCategory: { category: string; count: number }[]
  industryTiers: Record<string, number>
  variants: Record<string, number>
}
/** Numbers the dry-run report shows; these must equal the Phase 0 generated report (IMP-01 acceptance). */
export function summarizePlan(seed: Seed, plan: ImportPlan): ImportSummary {
  const counts = Object.fromEntries(
    (['service_category', 'service', 'service_offer', 'industry'] as const).map((k) => [
      k,
      { create: 0, unchanged: 0, update: 0, drift: 0, conflict: 0 },
    ]),
  ) as ImportSummary['counts']
  for (const o of plan.ops) counts[o.kind][o.action]++
  const per = new Map<string, number>()
  for (const s of seed.services) per.set(s.category, (per.get(s.category) ?? 0) + 1)
  const tally = (xs: readonly string[]) => {
    const r: Record<string, number> = {}
    for (const x of xs) r[x] = (r[x] ?? 0) + 1
    return r
  }
  return {
    counts,
    servicesPerCategory: seed.categories.map((c) => ({ category: c.name, count: per.get(c.name) ?? 0 })),
    industryTiers: tally(seed.industries.map((i) => i.tier)),
    variants: tally(seed.services.map((s) => s.template_variant)),
  }
}
