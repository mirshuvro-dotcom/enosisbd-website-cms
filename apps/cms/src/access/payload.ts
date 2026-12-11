import type { Access, CollectionBeforeChangeHook, FieldAccess, FieldAccessArgs, PayloadRequest } from 'payload'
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

function deny(req: PayloadRequest, capability: string, kind: 'collection' | 'field'): false | Promise<false> {
  return req.user ? auditDenial(req, { capability, kind }).then(() => false as const) : false
}

function denyField({ req, siblingData }: FieldAccessArgs, capability: string): false | Promise<false> {
  // Payload passes siblingData for writes. Its permission scans omit it, including scans with document data.
  return siblingData === undefined ? false : deny(req, capability, 'field')
}

/** Collection-level access: allowed iff the signed-in user holds the capability. Authenticated denials are audited (AUD-01). */
export const allow = (capability: Capability): Tagged<Access> =>
  tag(({ req }) => canWithMfa(req.user, capability) || deny(req, capability, 'collection'), [capability])

/** Collection-level access satisfied by ANY of the capabilities (e.g. editors and SEO reviewers may both update a page; field access narrows it). */
export const allowAny = (...capabilities: Capability[]): Tagged<Access> =>
  tag(
    ({ req }) => capabilities.some((c) => canWithMfa(req.user, c)) || deny(req, capabilities.join('|'), 'collection'),
    capabilities,
  )

/** Field access whose required capability depends on the existing document (e.g. slug: editors while draft, SEO once live). */
export const allowFieldBy = (
  select: (existing: Record<string, unknown> | undefined) => Capability,
  possible: readonly Capability[],
): Tagged<FieldAccess> =>
  tag((args) => {
    const capability = select(args.doc as Record<string, unknown> | undefined)
    return canWithMfa(args.req.user, capability) || denyField(args, capability)
  }, possible)

/** Fields only the server may write (workflow, importer, stamping hooks): denied for every API caller, silently dropped like any denied field. */
export const serverOnly: Tagged<FieldAccess> = tag(() => false, ['server-only'])

/** Field-level write access. Payload silently drops denied field values. */
export const allowField = (capability: Capability): Tagged<FieldAccess> =>
  tag((args) => canWithMfa(args.req.user, capability) || denyField(args, capability), [capability])

/** Field access satisfied by ANY of the capabilities (e.g. an array both editors and reviewers may touch; its sub-fields narrow who changes what). */
export const allowFieldAny = (...capabilities: Capability[]): Tagged<FieldAccess> =>
  tag(
    (args) => capabilities.some((c) => canWithMfa(args.req.user, c)) || denyField(args, capabilities.join('|')),
    capabilities,
  )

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
