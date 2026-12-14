import {
  canPublish,
  nextStatus,
  reviewedView,
  validatePublish,
  type Finding,
  type WorkflowEvent,
  type WorkflowStatus,
  WORKFLOW_STATUSES,
} from '@enosis/content-rules'
import type { Payload, PayloadRequest } from 'payload'
import { canWithMfa } from '../access/payload'
import { writeAudit } from '../audit/write'
import type { PublishSource } from '../publish/publish'
import { PublishError } from '../publish/publish'
import type { SqlRunner } from '../routes/registry'
import { createRevision, recordApproval, revisionApproval, WorkflowError } from './revisions'
import type { ApprovalKind } from '@enosis/content-rules'
import { hashOf } from './hash'

/** HTTP-shaped failure from the workflow service; the endpoint layer maps it to a problem response. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message)
  }
}

type Doc = Record<string, unknown>
const isStatus = (v: unknown): v is WorkflowStatus => (WORKFLOW_STATUSES as readonly string[]).includes(String(v))

/** SQL over the database's own pool (separate from any Payload transaction: revisions and approvals are append-only ledgers). */
export function sqlOf(payload: Payload): SqlRunner {
  const pool = (payload.db as unknown as { pool: { query: SqlRunner } }).pool
  return (text, params) => pool.query(text, params)
}

const userOf = (req: PayloadRequest): { id: string; roles: string[] } => {
  const u = req.user as { id?: unknown; roles?: unknown } | null
  if (!u) throw new HttpError(401, 'Unauthorized')
  return { id: String(u.id), roles: Array.isArray(u.roles) ? u.roles.map(String) : [] }
}

async function readDoc(req: PayloadRequest, entityType: string, id: string): Promise<Doc> {
  const doc = await req.payload
    .findByID({
      collection: entityType as never,
      id,
      depth: 0,
      draft: true,
      overrideAccess: false,
      user: req.user,
      disableErrors: true,
    })
    .catch(() => null)
  if (!doc) throw new HttpError(404, 'Not found')
  return doc
}

/** Move the document's workflow status. `workflowStatus` is server-only, so this is the ONLY writer (overrideAccess), always through the state machine. */
async function setStatus(req: PayloadRequest, entityType: string, id: string, status: WorkflowStatus): Promise<void> {
  await req.payload.update({
    collection: entityType as never,
    id,
    data: { workflowStatus: status },
    draft: true,
    overrideAccess: true,
    user: req.user,
  })
}

function transition(doc: Doc, event: WorkflowEvent): WorkflowStatus {
  const from = isStatus(doc['workflowStatus']) ? doc['workflowStatus'] : 'draft'
  const to = nextStatus(from, event)
  if (!to) throw new HttpError(409, `A ${from} document cannot ${event}.`, { status: from })
  return to
}

export interface ValidationReport {
  ok: boolean
  blocking: { rule: string; message: string; path?: string }[]
  warnings: { rule: string; message: string; path?: string }[]
}
export const toReport = (findings: readonly Finding[]): ValidationReport => {
  const pick = (f: Finding) => ({ rule: f.rule, message: f.message, ...(f.path ? { path: f.path } : {}) })
  return {
    ok: canPublish(findings),
    blocking: findings.filter((f) => f.severity === 'block' && !f.waived).map(pick),
    warnings: findings.filter((f) => f.severity === 'warn').map(pick),
  }
}

/** Approvals are what review produces, so their absence is not a finding at submit time (they are enforced at publish, PUB-APPR-001). */
const notApprovals = (f: Finding): boolean => f.rule !== 'PUB-APPR-001'

async function publishCheck(req: PayloadRequest, entityType: string, id: string, source: PublishSource, doc: Doc) {
  if (!source.inspect) throw new HttpError(501, 'Draft validation is unavailable for this content source.')
  const q = sqlOf(req.payload)
  const item = { entityType, entityId: id }
  const route = (
    await q(
      `select path, state from cms.route where entity_type=$1 and entity_id=$2 and state in ('reserved','live','withdrawn')`,
      [entityType, id],
    )
  ).rows[0]
  let report: ValidationReport
  try {
    report = toReport(validatePublish(await source.inspect(item, doc, q)).filter(notApprovals))
  } catch (e) {
    if (!(e instanceof PublishError) || e.code !== 'validation_failed') throw e
    report = toReport(Object.values(e.report).flat().filter(notApprovals))
  }
  return {
    report,
    reviewedHash: hashOf(reviewedView(doc)),
    path: typeof route?.['path'] === 'string' ? route['path'] : null,
    routeState: route?.['state'] ?? null,
  }
}

export async function checkGuidedPublish(
  req: PayloadRequest,
  entityType: string,
  id: string,
  source: PublishSource,
  expectedHash?: string,
  doc?: Doc,
) {
  if (!canWithMfa(req.user, 'publish') || !canWithMfa(req.user, 'workflow.override'))
    throw new HttpError(403, 'Forbidden')
  const result = await publishCheck(req, entityType, id, source, doc ?? (await readDoc(req, entityType, id)))
  if (expectedHash !== undefined) {
    if (result.reviewedHash !== expectedHash) throw new HttpError(409, 'The draft changed. Validate it again.')
    if (!result.report.ok) throw new HttpError(422, 'Resolve the publishing blockers first.', { report: result.report })
  }
  return result
}

/**
 * Draft → In review (Editor). Stores an immutable revision of the document as it is now and returns the validation report:
 * submitting is allowed with blocking findings (reviewers see them), publishing is not.
 */
export async function submitForReview(
  req: PayloadRequest,
  entityType: string,
  id: string,
  source: PublishSource,
  reviewedHash?: string,
): Promise<{ revisionId: string; revisionNo: number; report: ValidationReport }> {
  const user = userOf(req)
  if (!canWithMfa(req.user, 'content.edit')) throw new HttpError(403, 'Forbidden')
  const doc = await readDoc(req, entityType, id)
  if (reviewedHash !== undefined) await checkGuidedPublish(req, entityType, id, source, reviewedHash, doc)
  const to = transition(doc, 'submit')
  const q = sqlOf(req.payload)
  const rev = await createRevision(q, { entityType, entityId: id, content: doc, authorId: user.id })
  let report: ValidationReport
  try {
    const loaded = await source.load({ entityType, entityId: id, revisionId: rev.id }, q)
    report = toReport(validatePublish(loaded.facts).filter(notApprovals))
  } catch (e) {
    if (!(e instanceof PublishError) || e.code !== 'validation_failed') throw e
    report = toReport(Object.values(e.report).flat().filter(notApprovals))
  }
  await setStatus(req, entityType, id, to)
  return { revisionId: rev.id, revisionNo: rev.revisionNo, report }
}

/**
 * A reviewer approves or rejects the CURRENT revision. `contentHash` must equal it: a decision on content that has since
 * changed is a 409 (hash-bound approvals). Approval of everything required moves the document to `approved`; a rejection to
 * `changes_requested`.
 */
export async function recordDecision(
  req: PayloadRequest,
  entityType: string,
  id: string,
  input: {
    kind: ApprovalKind
    decision: 'approved' | 'rejected'
    contentHash: string
    comment?: string
    /** Optional note when reviewing your own work (Administrator / Super Admin). Stored on the approval and audited. */
    overrideReason?: string
  },
): Promise<{ status: WorkflowStatus; override: boolean }> {
  const reviewer = userOf(req)
  if (!reviewer.roles.length || !canWithMfa(req.user, input.kind === 'seo' ? 'review.seo' : 'review.content'))
    throw new HttpError(403, 'Forbidden')
  const doc = await readDoc(req, entityType, id)
  if (doc['workflowStatus'] !== 'in_review') throw new HttpError(409, 'Only a document in review can be decided.')
  const q = sqlOf(req.payload)
  const latest = (
    await q(
      `select id, content_hash from cms.revision where entity_type=$1 and entity_id=$2 order by revision_no desc limit 1`,
      [entityType, id],
    )
  ).rows[0]
  if (!latest) throw new HttpError(409, 'There is no revision to decide on.')
  if (String(latest['content_hash']).trim() !== input.contentHash)
    throw new HttpError(409, 'The revision changed since the review began; review the new revision.')
  let override = false
  try {
    ;({ override } = await recordApproval(q, {
      revisionId: String(latest['id']),
      kind: input.kind,
      decision: input.decision,
      reviewer,
      ...(input.comment ? { comment: input.comment } : {}),
      ...(input.overrideReason ? { overrideReason: input.overrideReason } : {}),
    }))
  } catch (e) {
    if (e instanceof WorkflowError) throw new HttpError(e.code === 'not_found' ? 404 : 403, e.message)
    if ((e as { code?: string }).code === '23505')
      throw new HttpError(409, 'You already decided this revision for that kind.')
    throw e
  }
  const approval = await revisionApproval(q, String(latest['id']), { seoChanged: true })
  const event: WorkflowEvent | null =
    approval.rejected || input.decision === 'rejected' ? 'reject' : approval.satisfied ? 'approve' : null
  if (override)
    await writeAudit(
      req,
      {
        action: 'workflow.approval_override',
        collection: entityType,
        entityId: id,
        reason: input.overrideReason ?? null,
        after: { kind: input.kind, decision: input.decision, contentHash: input.contentHash },
      },
      { inTransaction: false },
    )
  if (!event) return { status: 'in_review', override }
  const to = transition(doc, event)
  await setStatus(req, entityType, id, to)
  return { status: to, override }
}

/**
 * One action for the common case of a user who may review everything (Administrator / Super Admin): record every review kind
 * they are allowed to decide. Each is still its own hash-bound approval; approving your own work is flagged as an override and
 * audited per approval, with the optional reason. Kinds already decided by this user are skipped.
 */
export async function approveAll(
  req: PayloadRequest,
  entityType: string,
  id: string,
  input: { contentHash?: string; comment?: string; overrideReason?: string },
): Promise<{ status: WorkflowStatus; override: boolean }> {
  const kinds: ApprovalKind[] = (['content', 'seo'] as const).filter((k) =>
    canWithMfa(req.user, k === 'seo' ? 'review.seo' : 'review.content'),
  )
  if (kinds.length === 0) throw new HttpError(403, 'Forbidden')
  const contentHash =
    input.contentHash ??
    hashText(
      (
        await sqlOf(req.payload)(
          `select content_hash from cms.revision where entity_type=$1 and entity_id=$2 order by revision_no desc limit 1`,
          [entityType, id],
        )
      ).rows[0]?.['content_hash'],
    )
  let last: { status: WorkflowStatus; override: boolean } = { status: 'in_review', override: false }
  let anyOverride = false
  for (const kind of kinds) {
    try {
      last = await recordDecision(req, entityType, id, { ...input, contentHash, kind, decision: 'approved' })
      anyOverride ||= last.override
    } catch (e) {
      if (e instanceof HttpError && e.status === 409 && /already decided/.test(e.message)) continue
      throw e
    }
  }
  return { status: last.status, override: anyOverride }
}

const hashText = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/** After a committed publish: the documents are `published`. Only the state machine's `publish` event is accepted. */
export async function markPublished(
  req: PayloadRequest,
  items: readonly { entityType: string; entityId: string }[],
): Promise<void> {
  for (const i of items) {
    const doc = await readDoc(req, i.entityType, i.entityId)
    if (doc['workflowStatus'] === 'published') continue
    await setStatus(req, i.entityType, i.entityId, transition(doc, 'publish'))
  }
}

/** Preconditions of publishing: every item's document must be `approved` (or already `published`, for a republish of an approved edit). */
export async function assertPublishable(
  req: PayloadRequest,
  items: readonly { entityType: string; entityId: string; revisionId?: string }[],
  reviewedHash?: string,
): Promise<void> {
  for (const i of items) {
    const doc = await readDoc(req, i.entityType, i.entityId)
    if (doc['workflowStatus'] !== 'approved')
      throw new HttpError(409, `${i.entityType}/${i.entityId} is not approved.`, { status: doc['workflowStatus'] })
    if (reviewedHash !== undefined) {
      const revision = (
        await sqlOf(req.payload)(
          `select id, reviewed_fields_hash from cms.revision where entity_type=$1 and entity_id=$2 order by revision_no desc limit 1`,
          [i.entityType, i.entityId],
        )
      ).rows[0]
      if (
        revision?.['id'] !== i.revisionId ||
        hashText(revision?.['reviewed_fields_hash']) !== reviewedHash ||
        hashOf(reviewedView(doc)) !== reviewedHash
      )
        throw new HttpError(409, 'The approved revision changed. Validate the draft again.')
    }
  }
}
