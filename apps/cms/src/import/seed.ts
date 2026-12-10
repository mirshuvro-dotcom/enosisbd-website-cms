import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createLocalReq, type Payload } from 'payload'
import { z } from 'zod'
import {
  comparedFields,
  planSeedImport,
  summarizePlan,
  type ExistingDoc,
  type ImportKind,
  type ImportPlan,
  type ImportSummary,
  type Seed,
} from '@enosis/content-rules'
import { writeAudit } from '../audit/write'

/** Seed files are an input boundary: validate shape before anything is planned (Zod at every boundary). */
const str = z.string()
const nstr = z.string().nullish()
const SeedSchema = z.object({
  categories: z.array(z.object({ name: str, slug: str, order: z.number() })),
  services: z.array(
    z.object({
      source_id: str,
      name: str,
      slug: str,
      category: str,
      primary_keyword: nstr.transform((v) => v ?? null),
      us_monthly_sv: z
        .number()
        .nullish()
        .transform((v) => v ?? null),
      template_variant: str,
      status: str.optional(),
    }),
  ),
  offers: z.array(z.object({ source_id: str, name: str, slug: str.optional(), parent: str, has_route: z.boolean() })),
  industries: z.array(
    z.object({
      source_id: str,
      name: str,
      slug: str,
      tier: str,
      primary_keyword: nstr.transform((v) => v ?? null),
      claim_guardrails: nstr.transform((v) => v ?? null),
      publication_evidence_state: str.optional(),
      status: str.optional(),
      brief: z.object({ persona: nstr, suggested_h1: nstr, draft_seo_title: nstr, meta_draft: nstr }).loose().nullish(),
    }),
  ),
})

export function loadSeed(dir: string): Seed {
  const read = (f: string): unknown => JSON.parse(readFileSync(resolve(dir, f), 'utf8'))
  return SeedSchema.parse({
    categories: read('service_categories.json'),
    services: read('services.json'),
    offers: read('service_offers.json'),
    industries: read('industries.json'),
  })
}

const COLLECTION: Record<ImportKind, 'service_category' | 'service' | 'service_offer' | 'industry'> = {
  service_category: 'service_category',
  service: 'service',
  service_offer: 'service_offer',
  industry: 'industry',
}
const KINDS = Object.keys(COLLECTION) as ImportKind[]

const flat = (doc: Record<string, unknown>, paths: readonly string[]): Record<string, unknown> =>
  Object.fromEntries(
    paths.map((p) => {
      let cur: unknown = doc
      for (const k of p.split('.'))
        cur = typeof cur === 'object' && cur !== null ? (cur as Record<string, unknown>)[k] : undefined
      return [p, cur]
    }),
  )
const idOf = (v: unknown): string => (typeof v === 'object' && v !== null && 'id' in v ? idOf(v.id) : String(v))

async function loadExisting(payload: Payload): Promise<Record<ImportKind, ExistingDoc[]>> {
  const out = {} as Record<ImportKind, ExistingDoc[]>
  for (const kind of KINDS) {
    // `draft: true` reads the latest (draft) version, which is what editors see and what an update would change.
    const docs = (
      await payload.find({ collection: COLLECTION[kind], limit: 0, depth: 0, draft: true, overrideAccess: true })
    ).docs as unknown as Record<string, unknown>[]
    out[kind] = docs.map((d) => ({
      id: idOf(d['id']),
      sourceId: typeof d['sourceId'] === 'string' && d['sourceId'] !== '' ? d['sourceId'] : null,
      slug: typeof d['slug'] === 'string' ? d['slug'] : null,
      workflowStatus: typeof d['workflowStatus'] === 'string' ? d['workflowStatus'] : 'draft',
      values: flat(d, comparedFields(kind)),
    }))
  }
  return out
}

interface ImportReport {
  applied: boolean
  summary: ImportSummary
  plan: ImportPlan
  /** Documents written by this run (empty for a dry run). */
  written: { kind: ImportKind; sourceId: string; id: string; action: 'create' | 'update' }[]
  failures: { kind: ImportKind; sourceId: string; message: string }[]
}

/**
 * Dry-run or apply the seed (IMP-01, doc 04 §5). Dry-run reads only. Apply writes through the Local API as the importer (no user:
 * access control is bypassed deliberately, so server-only fields such as `sourceId` can be set), always as a DRAFT with
 * `workflowStatus` untouched (default draft) and industry evidence `unverified`. Every document write is audited by the
 * collection hooks with this run's reason; a summary row closes the run (the import log). A failed row is reported and the
 * run continues; re-running is safe (matched by `sourceId` only).
 */
export async function runSeedImport(
  payload: Payload,
  seed: Seed,
  opts: { apply: boolean; update?: boolean; runId?: string },
): Promise<ImportReport> {
  const plan = planSeedImport(seed, await loadExisting(payload), { update: opts.update === true })
  const summary = summarizePlan(seed, plan)
  const report: ImportReport = { applied: opts.apply, summary, plan, written: [], failures: [] }
  if (!opts.apply) return report

  const reason = `IMP-01 seed import ${opts.runId ?? new Date().toISOString()}`
  const context = { auditReason: reason }
  const ids = new Map<string, string>() // `${kind}:${sourceId}` -> document id (existing and newly created)
  for (const kind of KINDS)
    for (const d of (await loadExisting(payload))[kind]) if (d.sourceId) ids.set(`${kind}:${d.sourceId}`, d.id)

  const REF_KIND = { category: 'service_category', parentService: 'service' } as const
  // Parents first: categories, then services, offers, industries (plan order already follows this).
  for (const op of plan.ops) {
    if (op.action !== 'create' && op.action !== 'update') continue
    try {
      const data: Record<string, unknown> = { ...op.data, sourceId: op.sourceId }
      for (const r of op.refs) {
        const target = ids.get(`${REF_KIND[r.field]}:${r.sourceId}`)
        if (!target) throw new Error(`${r.field} ${r.sourceId} does not exist (its own row failed or was skipped).`)
        data[r.field] = target
      }
      const common = { collection: COLLECTION[op.kind], draft: true, overrideAccess: true, depth: 0, context } as const
      const doc =
        op.action === 'create'
          ? await payload.create({ ...common, data })
          : await payload.update({ ...common, id: op.existingId ?? '', data } as never)
      const id = idOf((doc as { id: unknown }).id)
      ids.set(`${op.kind}:${op.sourceId}`, id)
      report.written.push({ kind: op.kind, sourceId: op.sourceId, id, action: op.action })
    } catch (e) {
      report.failures.push({
        kind: op.kind,
        sourceId: op.sourceId,
        message: e instanceof Error ? e.message : String(e),
      })
    }
  }

  await writeAudit(
    await createLocalReq({ context }, payload),
    {
      action: 'import.seed',
      reason,
      after: {
        created: report.written.filter((w) => w.action === 'create').length,
        updated: report.written.filter((w) => w.action === 'update').length,
        failed: report.failures.length,
        unchanged: plan.ops.filter((o) => o.action === 'unchanged').length,
        drift: plan.ops.filter((o) => o.action === 'drift').length,
        conflicts: plan.ops.filter((o) => o.action === 'conflict').length,
        unknown: plan.unknown.length,
        issues: plan.issues.length,
      },
    },
    { inTransaction: false },
  )
  return report
}

/** Markdown for the dry-run/apply report; the counts section mirrors `docs/phase-0/generated/import-dry-run-report.md`. */
export function renderImportReport(r: ImportReport): string {
  const c = r.summary.counts
  const line = (label: string, k: ImportKind) => {
    const x = c[k]
    return `- ${label}: **${String(x.create + x.unchanged + x.update + x.drift + x.conflict)}** (create ${String(x.create)}, unchanged ${String(x.unchanged)}, update ${String(x.update)}, drift ${String(x.drift)}, conflict ${String(x.conflict)})`
  }
  const out = [
    `# Seed import ${r.applied ? 'report (applied)' : 'dry-run report'}`,
    '',
    line('Service categories', 'service_category'),
    line('Services', 'service'),
    line('Bundled offers (no route)', 'service_offer'),
    line('Industries', 'industry'),
    `- Industry tiers: ${Object.entries(r.summary.industryTiers)
      .map(([k, v]) => `${k} ${String(v)}`)
      .join(', ')}`,
    `- Template variants (by category, provisional, FND-01): ${Object.entries(r.summary.variants)
      .map(([k, v]) => `${k} ${String(v)}`)
      .join(', ')}`,
    '',
    '## Services per category',
    '',
    ...r.summary.servicesPerCategory.map((s) => `- ${s.category}: ${String(s.count)}`),
  ]
  const notes = r.plan.ops.filter((o) => o.action === 'drift' || o.action === 'conflict')
  if (notes.length || r.plan.unknown.length || r.plan.issues.length || r.failures.length) {
    out.push('', '## Needs attention', '')
    for (const i of r.plan.issues) out.push(`- Seed issue: ${i}`)
    for (const o of notes)
      out.push(
        `- ${o.kind} ${o.sourceId} (${o.label}): ${o.action}${o.note ? `; ${o.note}` : ''}${o.changed.length ? ` Fields: ${o.changed.join(', ')}.` : ''}`,
      )
    for (const u of r.plan.unknown)
      out.push(`- ${u.kind} ${u.sourceId}: imported earlier, not in the seed now; left untouched (never deleted).`)
    for (const f of r.failures) out.push(`- FAILED ${f.kind} ${f.sourceId}: ${f.message}`)
  }
  return `${out.join('\n')}\n`
}
