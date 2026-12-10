import {
  checkIfMatch,
  reviewedView,
  statusAfterEdit,
  type WorkflowStatus,
  WORKFLOW_STATUSES,
} from '@enosis/content-rules'
import { APIError, type CollectionBeforeChangeHook, type CollectionBeforeValidateHook } from 'payload'
import { hashOf } from './hash'

const REST_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']
const isStatus = (v: unknown): v is WorkflowStatus => (WORKFLOW_STATUSES as readonly string[]).includes(String(v))

/** The version the caller edited: `If-Match` on REST requests, or `context.ifMatch` for internal (Local API) callers that want the same protection. */
const sentVersion = (req: Parameters<CollectionBeforeChangeHook>[0]['req']): string | undefined => {
  const ctx = (req.context as Record<string, unknown> | undefined)?.['ifMatch']
  if (typeof ctx === 'string' || typeof ctx === 'number') return String(ctx)
  const header = req.headers.get('if-match')
  if (header !== null && header.trim() !== '') return header
  // The admin form cannot add headers, but it submits the document it loaded, `versionNo` included: that IS the version the
  // edit is based on (the field itself is server-owned and its write is dropped afterwards). A stale value is still a 409.
  // `data` in the hook is already merged with the stored document, so read the raw request body.
  const body: unknown = req.data?.['versionNo']
  return typeof body === 'number' && Number.isInteger(body) ? String(body) : undefined
}

const isRestore = (req: { method?: string | undefined; url?: string | undefined }): boolean =>
  (req.method ?? '').toUpperCase() === 'POST' && /\/versions\/[^/?]+/.test(req.url ?? '')

/** Fields an editor cannot write (server-owned, or SEO-reviewer-only) and that a restore must therefore keep from the CURRENT document. */
const SERVER_OWNED = ['workflowStatus', 'versionNo', 'sourceId', 'createdBy', 'updatedBy'] as const

/**
 * Restoring a version rewrites the document from the old version under the caller's field permissions, which silently drops the
 * fields the caller may not write; their `required` checks then fail. Keep those from the current document (an editor restoring
 * history must not be able to change workflow status or SEO-owned fields, and must not be blocked by them either).
 */
export const keepProtectedOnRestore: CollectionBeforeValidateHook = ({ data, originalDoc, req }) => {
  if (!data || !originalDoc || !isRestore(req)) return data
  const d = data as Record<string, unknown>
  const before = originalDoc as Record<string, unknown>
  for (const k of SERVER_OWNED) if (d[k] === undefined && before[k] !== undefined) d[k] = before[k]
  const seoNow = (before['seo'] ?? {}) as Record<string, unknown>
  const seo = { ...(typeof d['seo'] === 'object' && d['seo'] !== null ? (d['seo'] as Record<string, unknown>) : {}) }
  for (const [k, v] of Object.entries(seoNow)) if (seo[k] === undefined && v !== undefined) seo[k] = v
  d['seo'] = seo
  return d
}

/**
 * WFL-03 on every page-like collection (runs on update only):
 *  1. optimistic concurrency: the save must carry the version it was based on (`If-Match`, or the body's `versionNo` as the admin form sends it; required on REST, optional internally); a stale
 *     one is a 409 with the current version, a missing one 428. Nothing is overwritten silently.
 *  2. `versionNo` is server-owned: +1 on every save.
 *  3. editing reviewed fields moves an approved/published document back to draft (the live snapshot is untouched: edits to
 *     live content create a draft revision, invariant 2).
 */
export const trackVersionAndStatus: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  const d = data as Record<string, unknown>
  if (operation === 'create') {
    d['versionNo'] = 1
    return d
  }
  const before = (originalDoc ?? {}) as Record<string, unknown>
  const current = typeof before['versionNo'] === 'number' ? before['versionNo'] : 1
  const rest = REST_METHODS.includes((req.method ?? '').toUpperCase())
  // Restoring a version (`POST /api/:collection/versions/:id`) appends a new version and destroys nothing: the editor chose it
  // from the history they were looking at, so no base-version token is required (the counter and approval reset still apply).
  const restore = isRestore(req)
  const check = restore ? { ok: true as const } : checkIfMatch(current, sentVersion(req), rest)
  if (!check.ok) throw new APIError(check.message, check.status, { currentVersion: check.currentVersion }, true)
  d['versionNo'] = current + 1

  const status = isStatus(before['workflowStatus']) ? before['workflowStatus'] : 'draft'
  const after = { ...before, ...d }
  const changed = hashOf(reviewedView(after)) !== hashOf(reviewedView(before))
  // The workflow's own status writes (setStatus) carry only workflowStatus/_status/versionNo, which are not reviewed fields.
  const next = statusAfterEdit(status, changed)
  if (next !== status) d['workflowStatus'] = next
  return d
}
