import { routePathError } from './route-rules'

/**
 * Redirect rules (RTE-03, Requirements §9, G-11). PURE: the caller supplies the current redirects and route states, so the same
 * code validates a one-row form, a CSV dry-run and the re-check at activation. Every problem carries the CSV line it came from.
 * Redirects are one hop by construction: chains and loops are rejected, never silently flattened.
 */
export const REDIRECT_STATUSES = [301, 302, 308, 410] as const
export type RedirectStatus = (typeof REDIRECT_STATUSES)[number]
export const REDIRECT_MAX_ROWS = 5000

export interface RedirectRow {
  /** 1-based line in the source file (the header is line 1). */
  line: number
  from: string
  /** Empty for 410. */
  to: string
  status: number
  reason: string
}

export interface RedirectIssue {
  line: number
  code:
    | 'bad_columns'
    | 'bad_source'
    | 'bad_target'
    | 'bad_status'
    | 'reason_required'
    | 'self_redirect'
    | 'duplicate_source'
    | 'source_is_live_route'
    | 'target_not_live'
    | 'chain'
    | 'loop'
    | 'target_gone'
    | 'too_many_rows'
  message: string
}

export interface RedirectContext {
  /** Active redirects already in force: from → to (null for 410). */
  existing: ReadonlyMap<string, string | null>
  /** Route state by path. A redirect may not shadow a live or reserved route; its target must be live. */
  routes: ReadonlyMap<string, 'reserved' | 'live' | 'withdrawn' | 'retired'>
}

const HEADER = ['from', 'to', 'status', 'reason']

/** Minimal RFC 4180 reader: quoted fields, doubled quotes, CRLF/LF. Returns fields per physical record, with line numbers. */
function records(text: string): { line: number; fields: string[] }[] {
  const out: { line: number; fields: string[] }[] = []
  let fields: string[] = []
  let cur = ''
  let quoted = false
  let line = 1
  let start = 1
  const push = () => {
    fields.push(cur)
    cur = ''
  }
  const endRecord = () => {
    push()
    if (!(fields.length === 1 && fields[0]?.trim() === '')) out.push({ line: start, fields })
    fields = []
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i)
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"'
        i++
      } else if (ch === '"') quoted = false
      else {
        if (ch === '\n') line++
        cur += ch
      }
    } else if (ch === '"' && cur === '') quoted = true
    else if (ch === ',') push()
    else if (ch === '\r') continue
    else if (ch === '\n') {
      endRecord()
      line++
      start = line
    } else cur += ch
  }
  if (cur !== '' || fields.length > 0) endRecord()
  return out
}

export function parseRedirectCsv(text: string): { rows: RedirectRow[]; issues: RedirectIssue[] } {
  const recs = records(text.replace(/^\u{FEFF}/u, ''))
  const issues: RedirectIssue[] = []
  const head = recs[0]?.fields.map((f) => f.trim().toLowerCase())
  if (!head || HEADER.some((h, i) => head[i] !== h) || head.length !== HEADER.length)
    return {
      rows: [],
      issues: [{ line: 1, code: 'bad_columns', message: `The header must be exactly: ${HEADER.join(',')}.` }],
    }
  const body = recs.slice(1)
  if (body.length > REDIRECT_MAX_ROWS)
    return {
      rows: [],
      issues: [
        { line: 1, code: 'too_many_rows', message: `At most ${String(REDIRECT_MAX_ROWS)} redirects per import.` },
      ],
    }
  const rows: RedirectRow[] = []
  for (const r of body) {
    if (r.fields.length !== HEADER.length) {
      issues.push({
        line: r.line,
        code: 'bad_columns',
        message: `Expected ${String(HEADER.length)} columns, found ${String(r.fields.length)}.`,
      })
      continue
    }
    const [from = '', to = '', status = '', reason = ''] = r.fields.map((f) => f.trim())
    rows.push({ line: r.line, from, to, status: /^\d+$/.test(status) ? Number(status) : Number.NaN, reason })
  }
  return { rows, issues }
}

function hasControlChar(s: string): boolean {
  for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) < 32) return true
  return false
}

/** A legacy source may be any clean absolute path (it is not a CMS route); it is never a URL, query, fragment or protocol-relative. */
function sourceError(from: string): string | null {
  if (from === '' || !from.startsWith('/')) return 'The source must be a path starting with "/".'
  if (from.startsWith('//')) return 'The source must not start with "//".'
  if (/[?#\\\s]/.test(from) || hasControlChar(from))
    return 'The source has no query, fragment, backslash, space or control character.'
  if (from.length > 300) return 'The source is at most 300 characters.'
  return null
}

/**
 * Validate a batch against itself and the current state. Targets must be clean internal route paths (never an external URL:
 * open-redirect risk) that are LIVE, or the destination is a dead end.
 */
export function validateRedirects(rows: readonly RedirectRow[], ctx: RedirectContext): RedirectIssue[] {
  const issues: RedirectIssue[] = []
  const add = (line: number, code: RedirectIssue['code'], message: string) => issues.push({ line, code, message })
  // The graph as it WILL be: existing redirects, overlaid by this batch (a batch row replaces an existing source).
  const graph = new Map<string, string | null>(ctx.existing)
  const seen = new Map<string, number>()
  for (const r of rows) {
    const dup = seen.get(r.from)
    if (dup !== undefined) add(r.line, 'duplicate_source', `${r.from} is already on line ${String(dup)}.`)
    else seen.set(r.from, r.line)
    graph.set(r.from, r.status === 410 ? null : r.to)
  }
  const looping = new Set<number>()
  for (const r of rows) {
    const src = sourceError(r.from)
    if (src) add(r.line, 'bad_source', src)
    if (!(REDIRECT_STATUSES as readonly number[]).includes(r.status))
      add(r.line, 'bad_status', `The status must be one of ${REDIRECT_STATUSES.join(', ')}.`)
    if (r.reason.trim() === '') add(r.line, 'reason_required', 'A reason is required.')
    const state = ctx.routes.get(r.from)
    if (state === 'live' || state === 'reserved')
      add(r.line, 'source_is_live_route', `${r.from} is a ${state} page; retire or rename it instead.`)
    if (r.status === 410) {
      if (r.to !== '') add(r.line, 'bad_target', 'A 410 has no target.')
      continue
    }
    const tgt = routePathError(r.to)
    if (tgt) {
      add(r.line, 'bad_target', `${tgt} (external and relative targets are not allowed).`)
      continue
    }
    if (r.to === r.from) {
      add(r.line, 'self_redirect', 'A redirect cannot point at itself.')
      continue
    }
    // A loop: following targets returns to the source. Checked first, since every loop is also a chain.
    let hop: string | null | undefined = r.to
    const visited = new Set<string>([r.from])
    let looped = false
    while (hop && graph.has(hop)) {
      if (visited.has(hop)) {
        looped = true
        break
      }
      visited.add(hop)
      hop = graph.get(hop)
    }
    if (looped) {
      looping.add(r.line)
      add(r.line, 'loop', `${r.from} → ${r.to} leads back to ${r.from}.`)
      continue
    }
    if (graph.has(r.to)) {
      add(
        r.line,
        graph.get(r.to) === null ? 'target_gone' : 'chain',
        graph.get(r.to) === null
          ? `${r.to} is itself gone (410).`
          : `${r.to} redirects again; point at its final destination (${String(graph.get(r.to))}).`,
      )
      continue
    }
    if (ctx.routes.get(r.to) !== 'live') add(r.line, 'target_not_live', `${r.to} is not a live page.`)
  }
  // Existing redirects whose target is one of this batch's SOURCES would now chain: report on the batch line that causes it.
  for (const [from, to] of ctx.existing)
    if (to && seen.has(to) && !seen.has(from) && !looping.has(seen.get(to) ?? 0))
      add(seen.get(to) ?? 0, 'chain', `Existing redirect ${from} → ${to} would become a two-hop chain.`)
  return issues.sort((a, b) => a.line - b.line)
}
