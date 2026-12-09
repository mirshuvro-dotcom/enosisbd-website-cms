import type { Access, CollectionBeforeChangeHook, FieldAccess } from 'payload'
import { APIError } from 'payload'
import { can, type Capability } from './permissions'

/** Collection-level access: allowed iff the signed-in user holds the capability. */
export const allow =
  (capability: Capability): Access =>
  ({ req }) =>
    can(req.user, capability)

/** Field-level access (create/update/read). NB: Payload drops denied field values silently (HTTP 200) — tests assert persistence, not status. */
export const allowField =
  (capability: Capability): FieldAccess =>
  ({ req }) =>
    can(req.user, capability)

/** Context flag only the (future, WFL-*) publish workflow may set. Native `_status: 'published'` is workflow bypass (ADR-005). */
export const PUBLISH_CONTEXT_KEY = 'enosisPublishWorkflow'

export const forbidDirectPublish: CollectionBeforeChangeHook = ({ data, req }) => {
  const data_ = data as { _status?: string }
  if (data_._status === 'published' && !(req.context as Record<string, unknown>)[PUBLISH_CONTEXT_KEY]) {
    throw new APIError('Direct publishing is not allowed; use the publish workflow.', 403, null, true)
  }
  return data
}
