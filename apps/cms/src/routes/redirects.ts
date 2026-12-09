import {
  parseRedirectCsv,
  validateRedirects,
  type RedirectContext,
  type RedirectIssue,
  type RedirectRow,
} from '@enosis/content-rules'
import { can } from '../access/permissions'
import { enqueueTags } from '../publish/outbox'
import { audit, transaction, type Actor, type Database } from '../publish/publish'
import type { SqlRunner } from './registry'

/**
 * Redirect manager (RTE-03, G-11, doc 06). Proposals (SEO reviewer) wait in `cms.redirect_draft`; a DIFFERENT person with the
 * publisher role activates them into `cms.redirect`. Every path validates the same pure rules (`validateRedirects`): no chains,
 * loops, external targets, shadowed live pages or dead targets; issues carry CSV line numbers. Activation re-validates against
 * the state at that moment, under the publish lock, so a stale proposal cannot slip a chain in.
 */
export class RedirectError extends Error {
  constructor(
    readonly code: 'forbidden' | 'invalid' | 'not_found' | 'four_eyes' | 'empty',
    message: string,
    readonly issues: RedirectIssue[] = [],
  ) {
    super(message)
  }
}

const nullable = (v: unknown): string | null => (typeof v === 'string' ? v : null)

/** Active redirects and live route states. `includePending` overlays open proposals so two proposals cannot chain each other. */
async function loadContext(q: SqlRunner, opts: { includePending: boolean; excludeIds?: readonly string[] }) {
  const existing = new Map<string, string | null>()
  for (const r of (await q('select from_path, to_path from cms.redirect')).rows)
    existing.set(String(r['from_path']), nullable(r['to_path']))
  if (opts.includePending)
    for (const r of (
      await q(`select from_path, to_path from cms.redirect_draft where state = 'pending' and id <> all($1::uuid[])`, [
        opts.excludeIds ?? [],
      ])
    ).rows)
      existing.set(String(r['from_path']), nullable(r['to_path']))
  const routes = new Map<string, 'reserved' | 'live' | 'withdrawn' | 'retired'>()
  for (const r of (await q('select path, state from cms.route')).rows)
    routes.set(String(r['path']), r['state'] as 'reserved' | 'live' | 'withdrawn' | 'retired')
  return { existing, routes } satisfies RedirectContext
}

/** Validate without writing anything. Needs either redirect capability. */
export async function dryRunRedirects(q: SqlRunner, actor: Actor, csv: string) {
  if (!can(actor, 'redirect.create') && !can(actor, 'redirect.activate'))
    throw new RedirectError('forbidden', 'Redirects need the SEO reviewer or publisher role.')
  const parsed = parseRedirectCsv(csv)
  const issues = [...parsed.issues]
  if (parsed.issues.length === 0) {
    const ctx = await loadContext(q, { includePending: true })
    const pending = new Set(
      (await q(`select from_path from cms.redirect_draft where state = 'pending'`)).rows.map((r) =>
        String(r['from_path']),
      ),
    )
    for (const r of parsed.rows)
      if (pending.has(r.from))
        issues.push({ line: r.line, code: 'duplicate_source', message: `${r.from} already has a pending proposal.` })
    issues.push(...validateRedirects(parsed.rows, ctx))
  }
  issues.sort((a, b) => a.line - b.line)
  return { rows: parsed.rows.length, issues, ok: issues.length === 0 }
}

/** Store a valid file as pending proposals. All or nothing. */
export async function proposeRedirects(
  db: Database,
  actor: Actor,
  csv: string,
  requestId?: string,
): Promise<{ ids: string[] }> {
  if (!can(actor, 'redirect.create'))
    throw new RedirectError('forbidden', 'Proposing redirects needs the SEO reviewer role.')
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const report = await dryRunRedirects(q, actor, csv)
    if (report.rows === 0 && report.ok) throw new RedirectError('empty', 'The file has no redirects.')
    if (!report.ok) throw new RedirectError('invalid', 'The file has problems; nothing was saved.', report.issues)
    const rows = parseRedirectCsv(csv).rows
    const ids: string[] = []
    for (const r of rows) {
      const res = await q(
        `insert into cms.redirect_draft(from_path, to_path, status_code, reason, created_by) values ($1,$2,$3,$4,$5) returning id`,
        [r.from, r.status === 410 ? null : r.to, r.status, r.reason.slice(0, 500), actor.id],
      )
      ids.push(String(res.rows[0]?.['id']))
    }
    await audit(q, actor, 'redirect.propose', `${String(ids.length)} redirect(s) proposed`, { ids }, requestId)
    return { ids }
  })
}

const draftRow = (r: Record<string, unknown>, line: number): RedirectRow => ({
  line,
  from: String(r['from_path']),
  to: nullable(r['to_path']) ?? '',
  status: Number(r['status_code']),
  reason: String(r['reason']),
})

/**
 * Activate proposals. Four-eyes: none may be the activator's own. Re-validated now; issues are reported per proposal
 * (`line` is the 1-based position in `ids`).
 */
export async function activateRedirects(
  db: Database,
  actor: Actor,
  ids: readonly string[],
  requestId?: string,
): Promise<{ activated: number }> {
  if (!can(actor, 'redirect.activate'))
    throw new RedirectError('forbidden', 'Activating redirects needs the publisher role.')
  if (ids.length === 0) throw new RedirectError('empty', 'Nothing to activate.')
  return transaction(db, async (q) => {
    await q('select pg_advisory_xact_lock(hashtext($1))', ['pub.publish'])
    const drafts = (
      await q(`select * from cms.redirect_draft where id = any($1::uuid[]) and state = 'pending' for update`, [ids])
    ).rows
    const byId = new Map(drafts.map((d) => [String(d['id']), d]))
    if (ids.some((i) => !byId.has(i))) throw new RedirectError('not_found', 'A proposal is unknown or already decided.')
    if (drafts.some((d) => String(d['created_by']) === actor.id))
      throw new RedirectError('four_eyes', 'You cannot activate your own proposal.')
    const rows = ids.map((id, n) => draftRow(byId.get(id) ?? {}, n + 1))
    const issues = validateRedirects(rows, await loadContext(q, { includePending: false }))
    if (issues.length > 0)
      throw new RedirectError('invalid', 'A proposal is no longer valid; nothing was activated.', issues)
    for (const r of rows)
      await q(
        `insert into cms.redirect(from_path, to_path, status_code, reason, approved_by) values ($1,$2,$3,$4,$5)
         on conflict (from_path) do update set to_path = excluded.to_path, status_code = excluded.status_code,
           reason = excluded.reason, approved_by = excluded.approved_by, updated_at = now()`,
        [r.from, r.status === 410 ? null : r.to, r.status, r.reason, actor.id],
      )
    await q(
      `update cms.redirect_draft set state = 'activated', decided_by = $2, decided_at = now() where id = any($1::uuid[])`,
      [ids, actor.id],
    )
    await audit(
      q,
      actor,
      'redirect.activate',
      `${String(rows.length)} redirect(s) activated`,
      { ids, from: rows.map((r) => r.from) },
      requestId,
    )
    await enqueueTags(
      q,
      `redirect:${ids[0] ?? ''}`,
      rows.map((r) => `page:${r.from}`),
    )
    return { activated: rows.length }
  })
}

/** Reject proposals (publisher). They stay on record as `rejected`. */
export async function rejectRedirects(
  db: Database,
  actor: Actor,
  ids: readonly string[],
  requestId?: string,
): Promise<{ rejected: number }> {
  if (!can(actor, 'redirect.activate'))
    throw new RedirectError('forbidden', 'Rejecting redirects needs the publisher role.')
  return transaction(db, async (q) => {
    const r = await q(
      `update cms.redirect_draft set state = 'rejected', decided_by = $2, decided_at = now()
       where id = any($1::uuid[]) and state = 'pending' and created_by <> $2 returning id`,
      [ids, actor.id],
    )
    if (r.rows.length !== new Set(ids).size)
      throw new RedirectError('not_found', 'A proposal is unknown, already decided, or your own.')
    await audit(q, actor, 'redirect.reject', `${String(r.rows.length)} redirect(s) rejected`, { ids }, requestId)
    return { rejected: r.rows.length }
  })
}
