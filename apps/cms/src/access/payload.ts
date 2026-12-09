import type { Access, CollectionBeforeChangeHook, FieldAccess } from 'payload'
import { APIError } from 'payload'
import { auditDenial } from '../audit/hooks'
import { mfaSatisfied } from '../auth/mfa'
import { can, type Capability } from './permissions'

/** Capability check that also requires the account's MFA obligation to be met (AUTH-02). Use this, not bare `can`, inside Payload. */
export const canWithMfa = (user: Parameters<typeof can>[0], capability: Capability): boolean =>
  mfaSatisfied(user) && can(user, capability)

/** Access functions carry the capabilities they require so schema tests can assert the policy without invoking them. */
type Tagged<T> = T & { requires: readonly string[] }
const tag = <T extends object>(fn: T, requires: readonly string[]): Tagged<T> => Object.assign(fn, { requires })

/** Collection-level access: allowed iff the signed-in user holds the capability. Authenticated denials are audited (AUD-01). */
export const allow = (capability: Capability): Tagged<Access> =>
  tag(
    async ({ req }) => {
      if (canWithMfa(req.user, capability)) return true
      await auditDenial(req, { capability, kind: 'collection' })
      return false
    },
    [capability],
  )

/** Field-level access (create/update only). NB: Payload drops denied field values silently (HTTP 200) — tests assert persistence, not status. */
/** Collection-level access satisfied by ANY of the capabilities (e.g. editors and SEO reviewers may both update a page; field access narrows it). */
export const allowAny = (...capabilities: Capability[]): Tagged<Access> =>
  tag(async ({ req }) => {
    if (capabilities.some((c) => canWithMfa(req.user, c))) return true
    await auditDenial(req, { capability: capabilities.join('|'), kind: 'collection' })
    return false
  }, capabilities)

/** Field access whose required capability depends on the existing document (e.g. slug: editors while draft, SEO once live). */
export const allowFieldBy = (
  select: (existing: Record<string, unknown> | undefined) => Capability,
  possible: readonly Capability[],
): Tagged<FieldAccess> =>
  tag(async ({ req, doc }) => {
    const capability = select(doc as Record<string, unknown> | undefined)
    if (canWithMfa(req.user, capability)) return true
    await auditDenial(req, { capability, kind: 'field' })
    return false
  }, possible)

/** Fields only the server may write (workflow, importer, stamping hooks): denied for every API caller, silently dropped like any denied field. */
export const serverOnly: Tagged<FieldAccess> = tag(() => false, ['server-only'])

export const allowField = (capability: Capability): Tagged<FieldAccess> =>
  tag(
    async ({ req }) => {
      if (canWithMfa(req.user, capability)) return true
      await auditDenial(req, { capability, kind: 'field' })
      return false
    },
    [capability],
  )

/** Field access satisfied by ANY of the capabilities (e.g. an array both editors and reviewers may touch; its sub-fields narrow who changes what). */
export const allowFieldAny = (...capabilities: Capability[]): Tagged<FieldAccess> =>
  tag(async ({ req }) => {
    if (capabilities.some((c) => canWithMfa(req.user, c))) return true
    await auditDenial(req, { capability: capabilities.join('|'), kind: 'field' })
    return false
  }, capabilities)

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
