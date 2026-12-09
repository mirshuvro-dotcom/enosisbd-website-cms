import {
  checkIfMatch,
  reviewedView,
  statusAfterEdit,
  type WorkflowStatus,
  WORKFLOW_STATUSES,
} from '@enosis/content-rules'
import { APIError, type CollectionBeforeChangeHook } from 'payload'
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
  const check = checkIfMatch(current, sentVersion(req), rest)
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
