import type { Access, CollectionBeforeChangeHook, FieldAccess } from 'payload'
import { APIError } from 'payload'
import { auditDenial } from '../audit/hooks'
import { mfaSatisfied } from '../auth/mfa'
import { can, type Capability } from './permissions'

/** Capability check that also requires the account's MFA obligation to be met (AUTH-02). Use this, not bare `can`, inside Payload. */
export const canWithMfa = (user: Parameters<typeof can>[0], capability: Capability): boolean =>
  mfaSatisfied(user) && can(user, capability)

/** Collection-level access: allowed iff the signed-in user holds the capability. Authenticated denials are audited (AUD-01). */
export const allow =
  (capability: Capability): Access =>
  async ({ req }) => {
    if (canWithMfa(req.user, capability)) return true
    await auditDenial(req, { capability, kind: 'collection' })
    return false
  }

/** Field-level access (create/update only). NB: Payload drops denied field values silently (HTTP 200) — tests assert persistence, not status. */
export const allowField =
  (capability: Capability): FieldAccess =>
  async ({ req }) => {
    if (canWithMfa(req.user, capability)) return true
    await auditDenial(req, { capability, kind: 'field' })
    return false
  }

/** Context flag only the (future, WFL-*) publish workflow may set. Native `_status: 'published'` is workflow bypass (ADR-005). */
export const PUBLISH_CONTEXT_KEY = 'enosisPublishWorkflow'

export const forbidDirectPublish: CollectionBeforeChangeHook = async ({ data, req }) => {
  const data_ = data as { _status?: string }
  if (data_._status === 'published' && !(req.context as Record<string, unknown>)[PUBLISH_CONTEXT_KEY]) {
    await auditDenial(req, { capability: 'publish', kind: 'direct_publish_blocked' })
    throw new APIError('Direct publishing is not allowed; use the publish workflow.', 403, null, true)
  }
  return data
}
