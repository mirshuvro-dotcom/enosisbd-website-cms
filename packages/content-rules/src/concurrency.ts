import { nextStatus, type WorkflowStatus } from './workflow'

/**
 * Optimistic concurrency and edit-state rules (WFL-03). PURE.
 * A save must say which version it was based on (`If-Match`); if the document moved on, the save is refused with the current
 * version and merge guidance instead of silently overwriting someone else's work.
 */
export type IfMatchResult =
  { ok: true } | { ok: false; status: 409 | 428 | 400; message: string; currentVersion: number }

export function checkIfMatch(current: number, header: string | null | undefined, required: boolean): IfMatchResult {
  if (header === null || header === undefined || header.trim() === '')
    return required
      ? {
          ok: false,
          status: 428,
          currentVersion: current,
          message: 'An If-Match header with the version you edited is required.',
        }
      : { ok: true }
  const sent = /^"?(\d{1,9})"?$/.exec(header.trim())
  if (!sent?.[1])
    return {
      ok: false,
      status: 400,
      currentVersion: current,
      message: 'If-Match must be the numeric version of the document.',
    }
  if (Number(sent[1]) !== current)
    return {
      ok: false,
      status: 409,
      currentVersion: current,
      message: `This document changed since you opened it (you have version ${sent[1]}, the current version is ${String(current)}). Reload to see the latest, copy your changes aside, and re-apply them; nothing was overwritten.`,
    }
  return { ok: true }
}

/**
 * What an edit does to the workflow status: changing a reviewed field of an approved document invalidates the approval
 * (back to draft); editing a published document creates a new draft (the live snapshot is untouched). Bookkeeping edits and
 * edits in other states do nothing.
 */
export function statusAfterEdit(status: WorkflowStatus, reviewedFieldsChanged: boolean): WorkflowStatus {
  if (!reviewedFieldsChanged) return status
  if (status === 'approved') return nextStatus(status, 'edit_reviewed') ?? status
  if (status === 'published') return nextStatus(status, 'edit_live') ?? status
  return status
}

export interface FieldChange {
  path: string
  before: unknown
  after: unknown
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Field-level differences between two documents (revision compare, "diff vs live"). Objects recurse; arrays are compared
 * element by element (sections are positional); a value present on one side only shows as a change to/from `undefined`.
 */
export function diffDocuments(before: unknown, after: unknown, path = ''): FieldChange[] {
  if (isObject(before) && isObject(after)) {
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()
    return keys.flatMap((k) => diffDocuments(before[k], after[k], path ? `${path}.${k}` : k))
  }
  if (Array.isArray(before) && Array.isArray(after)) {
    const n = Math.max(before.length, after.length)
    return Array.from({ length: n }, (_, i) => diffDocuments(before[i], after[i], `${path}.${String(i)}`)).flat()
  }
  return JSON.stringify(before) === JSON.stringify(after) ? [] : [{ path, before, after }]
}
