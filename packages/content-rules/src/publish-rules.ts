import { isSafeExternalUrl } from './nav-rules'
import { industryPublishBlockers, type EvidenceState, type IndustryTier } from './proof-rules'
import { routePathError } from './route-rules'

/**
 * Publish-time validator (VAL-01; rule IDs of doc 04 §3). PURE: the caller (publish pipeline, editor sidebar) gathers
 * `PublishFacts` (already resolved from the database, the section registry, the preset and the workflow), and this module
 * decides. One implementation of every rule (invariant 3). Rules that need a dependency that is not built yet (images, JSON-LD
 * builders) take their facts as input and simply find nothing when none are supplied.
 */
export type Severity = 'block' | 'warn'

export interface Finding {
  rule: string
  severity: Severity
  message: string
  /** Where in the document, for the editor to scroll to (e.g. `sections.3.payload.items`). */
  path?: string
  /** A named reviewer may waive this finding (A-03). Everything else can never be waived. */
  waivable: boolean
  waived: boolean
}

export interface Waiver {
  rule: string
  reason: string
  waivedBy: string
}

export interface PublishFacts {
  /** Indexable pages need meta fields; `noindex` pages do not. */
  indexable: boolean
  h1?: string | null
  /** Rich text must never contain an H1; callers report any they found. */
  richTextH1Count?: number
  metaTitle?: string | null
  metaDescription?: string | null
  title?: string | null
  /** Enabled sections only (disabled sections are absent from publication). `primary` = counts as primary content. */
  sections: readonly { id: string; type: string; primary: boolean }[]
  /** From the section registry's `validatePage` (PUB-SEC-001). */
  sectionIssues?: readonly { index?: number; path: string; message: string }[]
  /** From the preset engine's `presetIssues` (PUB-TPL-001). */
  templateIssues?: readonly { type: string; message: string }[]
  images?: readonly { id: string; alt?: string | null; decorative?: boolean }[]
  links?: readonly (
    | { path: string; kind: 'entity'; targetPublished: boolean; label?: string }
    | { path: string; kind: 'external'; url: string }
  )[]
  /** Normalised public path and any route-registry finding (collision, loop, chain). */
  route?: { path: string | null; problem?: string | null }
  /** From `approvalStatus` for the current content hash. */
  approvals?: { satisfied: boolean; missing: readonly string[]; rejected: boolean }
  proof?: readonly { id: string; kind: string; approved: boolean; expired?: boolean; namedUseAllowed: boolean }[]
  /** A service that requires proof, and how many approved proof items back it. */
  proofRequired?: boolean
  approvedProofCount?: number
  industry?: { tier: IndustryTier; evidenceState: EvidenceState }
  gate?: { primaryKeywordOwnedByOther: boolean; depth: number; minDepth: number; internalLinks: number }
  jsonLd?: { unapprovedFacts: readonly string[]; disallowedTypes: readonly string[] }
  duplicates?: { titleDuplicate: boolean; competingIntent: boolean; orphan: boolean }
  lowDemand?: { lowOrUnknownDemand: boolean; rationaleConfirmed: boolean }
  /** Visible copy to scan for placeholders and sloppy wording. */
  copy?: readonly { path: string; text: string }[]
  waivers?: readonly Waiver[]
}

/** Findings of these rules may be waived (A-03). `PUB-GATE-001` only its depth part (see below). Everything else never. */
export const WAIVABLE_RULES = ['PUB-PROOF-002', 'PUB-GATE-001'] as const

const PLACEHOLDER = /\b(lorem|ipsum|tbd|todo|placeholder|xxx)\b/i
const META_TITLE_RANGE = [20, 65] as const
const META_DESC_RANGE = [70, 160] as const

type Add = (rule: string, severity: Severity, message: string, path?: string, waivable?: boolean) => void

const blank = (v: string | null | undefined): boolean => v === null || v === undefined || v.trim() === ''

/** Evaluate every rule against the facts. Returns all findings (waivers applied); use `canPublish` for the verdict. */
export function validatePublish(f: PublishFacts): Finding[] {
  const out: Finding[] = []
  const add: Add = (rule, severity, message, path, waivable = false) =>
    out.push({ rule, severity, message, ...(path ? { path } : {}), waivable, waived: false })

  // PUB-H1-001
  if (blank(f.h1)) add('PUB-H1-001', 'block', 'The page needs exactly one H1 (the h1 field is empty).', 'h1')
  if ((f.richTextH1Count ?? 0) > 0)
    add('PUB-H1-001', 'block', 'Rich text must not contain an H1; the H1 comes from the h1 field.', 'sections')
  // PUB-META-001
  if (f.indexable) {
    if (blank(f.metaTitle)) add('PUB-META-001', 'block', 'meta_title is required on an indexable page.', 'metaTitle')
    if (blank(f.metaDescription))
      add('PUB-META-001', 'block', 'meta_description is required on an indexable page.', 'metaDescription')
    const t = f.metaTitle?.trim().length ?? 0
    if (t > 0 && (t < META_TITLE_RANGE[0] || t > META_TITLE_RANGE[1]))
      add(
        'PUB-META-001',
        'warn',
        `meta_title length ${String(t)} is outside ${String(META_TITLE_RANGE[0])}–${String(META_TITLE_RANGE[1])}.`,
        'metaTitle',
      )
    const d = f.metaDescription?.trim().length ?? 0
    if (d > 0 && (d < META_DESC_RANGE[0] || d > META_DESC_RANGE[1]))
      add(
        'PUB-META-001',
        'warn',
        `meta_description length ${String(d)} is outside ${String(META_DESC_RANGE[0])}–${String(META_DESC_RANGE[1])}.`,
        'metaDescription',
      )
  }
  // PUB-BODY-001
  if (!f.sections.some((s) => s.primary))
    add('PUB-BODY-001', 'block', 'No enabled primary-content section remains.', 'sections')
  // PUB-TPL-001
  for (const i of f.templateIssues ?? []) add('PUB-TPL-001', 'block', i.message, 'sections')
  // PUB-SEC-001
  for (const i of f.sectionIssues ?? [])
    add('PUB-SEC-001', 'block', i.message, `sections.${String(i.index ?? 0)}.${i.path}`)
  // PUB-ALT-001
  for (const img of f.images ?? [])
    if (!img.decorative && blank(img.alt))
      add('PUB-ALT-001', 'block', `Image ${img.id} needs alt text or must be marked decorative.`, `images.${img.id}`)
  // PUB-LINK-001
  for (const l of f.links ?? []) {
    if (l.kind === 'entity' && !l.targetPublished)
      add('PUB-LINK-001', 'block', `Link ${l.label ?? l.path} points to content that is not published.`, l.path)
    if (l.kind === 'external' && !isSafeExternalUrl(l.url))
      add('PUB-LINK-001', 'block', `External link ${l.path} is not an allowed https/mailto/tel URL.`, l.path)
  }
  // PUB-ROUTE-001
  if (f.route) {
    const e = f.route.path === null ? 'The page has no route.' : routePathError(f.route.path)
    if (e) add('PUB-ROUTE-001', 'block', e, 'slug')
    if (f.route.problem) add('PUB-ROUTE-001', 'block', f.route.problem, 'slug')
  }
  // PUB-APPR-001
  if (f.approvals && !f.approvals.satisfied)
    add(
      'PUB-APPR-001',
      'block',
      f.approvals.rejected
        ? 'The current content was rejected.'
        : `Approval missing for the current content: ${f.approvals.missing.join(', ')}.`,
    )
  // PUB-PROOF-001 / 002
  for (const p of f.proof ?? []) {
    if (!p.approved || p.expired)
      add('PUB-PROOF-001', 'block', `${p.kind} ${p.id} is not approved or its approval expired.`, `proof.${p.id}`)
    else if (!p.namedUseAllowed)
      add(
        'PUB-PROOF-001',
        'block',
        `${p.kind} ${p.id} names a client whose permission does not allow it.`,
        `proof.${p.id}`,
      )
  }
  if (f.proofRequired && (f.approvedProofCount ?? 0) < 1)
    add('PUB-PROOF-002', 'block', 'This service requires at least one approved case or proof item.', 'proof', true)
  // PUB-EVID-001
  if (f.industry) for (const m of industryPublishBlockers(f.industry)) add('PUB-EVID-001', 'block', m, 'evidenceState')
  // PUB-GATE-001: keyword ownership and internal links never waivable; only the depth part is.
  if (f.gate) {
    if (f.gate.primaryKeywordOwnedByOther)
      add('PUB-GATE-001', 'block', 'Another published page already owns this primary keyword.', 'primaryKeyword')
    if (f.gate.internalLinks < 2)
      add(
        'PUB-GATE-001',
        'block',
        `At least 2 contextual internal links are required (found ${String(f.gate.internalLinks)}).`,
        'links',
      )
    if (f.gate.depth < f.gate.minDepth)
      add(
        'PUB-GATE-001',
        'block',
        `Content depth ${String(f.gate.depth)} is below the template minimum ${String(f.gate.minDepth)}.`,
        'sections',
        true,
      )
  }
  // PUB-JSONLD-001
  for (const x of f.jsonLd?.unapprovedFacts ?? [])
    add('PUB-JSONLD-001', 'block', `Structured data would state an unapproved or hidden fact: ${x}.`)
  for (const t of f.jsonLd?.disallowedTypes ?? [])
    add('PUB-JSONLD-001', 'block', `Structured data type ${t} is not allowed for this template.`)
  // Warnings that need a reviewer decision.
  if (f.duplicates?.titleDuplicate) add('SEO-DUP-001', 'warn', 'Another page has the same title.', 'metaTitle')
  if (f.duplicates?.competingIntent) add('SEO-DUP-002', 'warn', 'Another page competes for the same intent.')
  if (f.duplicates?.orphan) add('SEO-DUP-002', 'warn', 'No published page links to this page.')
  if (f.lowDemand?.lowOrUnknownDemand && !f.lowDemand.rationaleConfirmed)
    add(
      'PUB-LOWDEMAND-001',
      'warn',
      'Low or unknown search demand: a reviewer must confirm the commercial-intent rationale.',
    )
  for (const c of f.copy ?? [])
    if (PLACEHOLDER.test(c.text)) add('PUB-COPY-001', 'warn', `Placeholder text in ${c.path}.`, c.path)
  const words: string[] = (f.h1 ?? '').toLowerCase().match(/[a-z0-9]+/g) ?? []
  if (words.length > 1 && words.some((w, i) => w.length > 3 && words.indexOf(w) !== i))
    add('PUB-COPY-001', 'warn', 'The H1 repeats a word.', 'h1')
  if (f.h1 && /^[a-z]/.test(f.h1.trim())) add('PUB-COPY-001', 'warn', 'The H1 starts with a lowercase letter.', 'h1')

  return applyWaivers(out, f.waivers ?? [])
}

/**
 * A waiver counts only for a waivable rule and only with a reason and a named waiver. A waiver for any other rule is itself
 * reported (`WAIVER-INVALID`, blocking) so nobody believes a non-waivable rule was bypassed.
 */
function applyWaivers(findings: Finding[], waivers: readonly Waiver[]): Finding[] {
  const out = [...findings]
  for (const w of waivers) {
    const ok = (WAIVABLE_RULES as readonly string[]).includes(w.rule)
    if (!ok) {
      out.push({
        rule: 'WAIVER-INVALID',
        severity: 'block',
        waivable: false,
        waived: false,
        message: `${w.rule} cannot be waived.`,
      })
      continue
    }
    if (blank(w.reason) || blank(w.waivedBy)) {
      out.push({
        rule: 'WAIVER-INVALID',
        severity: 'block',
        waivable: false,
        waived: false,
        message: `Waiver for ${w.rule} needs a reason and a named reviewer.`,
      })
      continue
    }
    for (const f of out) if (f.rule === w.rule && f.waivable) f.waived = true
  }
  return out
}

/** The verdict: publishing is allowed when no blocking finding is left unwaived. Warnings never block. */
export const canPublish = (findings: readonly Finding[]): boolean =>
  !findings.some((f) => f.severity === 'block' && !f.waived)
