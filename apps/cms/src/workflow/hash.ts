import { createHash } from 'node:crypto'

/** Deterministic JSON: object keys sorted recursively, `undefined` dropped, no whitespace. The hash input must not depend on key order. */
export function canonicalJson(value: unknown): string {
  if (value === undefined) return 'null'
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v === undefined ? null : v)).join(',')}]`
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`
}

export const sha256Hex = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex')
export const hashOf = (value: unknown): string => sha256Hex(canonicalJson(value))
