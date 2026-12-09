import { randomUUID } from 'node:crypto'

/** Pure helpers for ops.audit_log payloads (AUD-01). Pattern-based on purpose: a future `fooToken` field is redacted without anyone remembering to list it. */
const SENSITIVE = /(password|secret|token|hash|salt|sessions|apikey|lastcounter|failedattempts|lockuntil)/i
const IGNORED_IN_DIFF = new Set(['updatedAt', 'createdAt'])
const MAX_BYTES = 10_000
const MAX_PAYLOAD_BYTES = 100_000

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SENSITIVE.test(k) ? '[redacted]' : redact(v)]))
  }
  if (typeof value === 'string' && value.length > MAX_BYTES) return `[large value: ${String(value.length)} bytes]`
  return value
}

type Doc = Record<string, unknown>
const capped = (d: Doc): Doc =>
  JSON.stringify(d).length > MAX_PAYLOAD_BYTES
    ? { _truncated: `payload exceeded ${String(MAX_PAYLOAD_BYTES)} bytes` }
    : d
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Changed fields only (smaller rows, easier review). Create: before=null. Delete: after=null. Always redacted. */
export function diffForAudit(before: Doc | null, after: Doc | null): { before: Doc | null; after: Doc | null } {
  if (!before) return { before: null, after: after ? capped(redact(after) as Doc) : null }
  if (!after) return { before: capped(redact(before) as Doc), after: null }
  // Only fields present on BOTH sides: Payload's previousDoc carries hidden/internal fields (hash, salt, ...) that `doc` omits; those are not user changes.
  const keys = Object.keys(after).filter((k) => k in before && !IGNORED_IN_DIFF.has(k) && !same(before[k], after[k]))
  const pick = (d: Doc) => redact(Object.fromEntries(keys.map((k) => [k, d[k]]))) as Doc
  return { before: capped(pick(before)), after: capped(pick(after)) }
}

export function requestIdFrom(header: string | null | undefined): string {
  return header && /^[A-Za-z0-9._-]{8,64}$/.test(header) ? header : randomUUID()
}
