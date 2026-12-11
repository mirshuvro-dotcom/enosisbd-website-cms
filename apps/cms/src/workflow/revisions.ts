import {
  approvalStatus,
  requiredApprovals,
  reviewedView,
  type ApprovalFact,
  type ApprovalKind,
} from '@enosis/content-rules'
import { can } from '../access/permissions'
import type { SqlRunner } from '../routes/registry'
import { hashOf } from './hash'

export class WorkflowError extends Error {
  constructor(
    readonly code: 'forbidden' | 'not_found' | 'own_revision' | 'stale_revision' | 'override_reason',
    message: string,
  ) {
    super(message)
  }
}

interface RevisionRow {
  id: string
  revisionNo: number
  contentHash: string
  reviewedFieldsHash: string
  createdBy: string | null
}
const toRevision = (r: Record<string, unknown>): RevisionRow => ({
  id: String(r['id']),
  revisionNo: Number(r['revision_no']),
  contentHash: String(r['content_hash']).trim(),
  reviewedFieldsHash: String(r['reviewed_fields_hash']).trim(),
  createdBy: typeof r['created_by'] === 'string' ? r['created_by'] : null,
})
const REV_COLS = 'id, revision_no, content_hash, reviewed_fields_hash, created_by'

/**
 * Append an immutable revision (the full normalised document). Hashes are computed here, once: `contentHash` over the
 * whole document, `reviewedFieldsHash` over the reviewed view only. Run inside the caller's transaction so a concurrent
 * writer loses on the unique (entity, revision_no) rather than interleaving.
 */
export async function createRevision(
  q: SqlRunner,
  input: { entityType: string; entityId: string; content: Record<string, unknown>; authorId: string },
): Promise<RevisionRow> {
  const last = (
    await q('select coalesce(max(revision_no),0) as n from cms.revision where entity_type=$1 and entity_id=$2', [
      input.entityType,
      input.entityId,
    ])
  ).rows[0]
  const res = await q(
    `insert into cms.revision(entity_type, entity_id, revision_no, content, content_hash, reviewed_fields_hash, created_by)
     values ($1,$2,$3,$4::jsonb,$5,$6,$7) returning ${REV_COLS}`,
    [
      input.entityType,
      input.entityId,
      Number(last?.['n'] ?? 0) + 1,
      JSON.stringify(input.content),
      hashOf(input.content),
      hashOf(reviewedView(input.content)),
      input.authorId,
    ],
  )
  return toRevision(res.rows[0] ?? {})
}

const KIND_CAPABILITY = { content: 'review.content', seo: 'review.seo', legal: 'review.content' } as const // legal: proposed default (no legal capability in the matrix)

/** Record a decision bound to the revision's content hash. Reviewer capability per kind; never the author (also enforced by a DB trigger). */
export async function recordApproval(
  q: SqlRunner,
  input: {
    revisionId: string
    kind: ApprovalKind
    decision: 'approved' | 'rejected'
    reviewer: { id: string; roles: string[] }
    comment?: string
    /** Author approving their own work: needs `workflow.override` and a reason; stored on the approval and audited by the caller. */
    overrideReason?: string
  },
): Promise<{ override: boolean }> {
  if (!can(input.reviewer, KIND_CAPABILITY[input.kind]))
    throw new WorkflowError('forbidden', `Not allowed to review ${input.kind}.`)
  const rev = (await q(`select ${REV_COLS} from cms.revision where id=$1`, [input.revisionId])).rows[0]
  if (!rev) throw new WorkflowError('not_found', 'No such revision.')
  const row = toRevision(rev)
  const own = row.createdBy === input.reviewer.id
  const reason = input.overrideReason?.trim() ?? ''
  if (own && input.decision === 'approved') {
    if (!can(input.reviewer, 'workflow.override'))
      throw new WorkflowError('own_revision', 'You cannot review your own revision.')
    if (reason.length < 10)
      throw new WorkflowError('override_reason', 'Approving your own work needs a reason of at least 10 characters.')
  } else if (own) throw new WorkflowError('own_revision', 'You cannot review your own revision.')
  const override = own && input.decision === 'approved'
  await q(
    `insert into cms.approval(revision_id, kind, decision, reviewer_id, comment, content_hash, override, override_reason) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      input.revisionId,
      input.kind,
      input.decision,
      input.reviewer.id,
      input.comment ?? null,
      row.contentHash,
      override,
      override ? reason : null,
    ],
  )
  return { override }
}

/**
 * Is this revision approved for everything it needs? Looks at every decision on the entity's revisions: an approval of
 * older content counts while the reviewed fields are unchanged; editing a reviewed field invalidates it.
 */
export async function revisionApproval(
  q: SqlRunner,
  revisionId: string,
  needs: { seoChanged?: boolean; legalFlagged?: boolean } = {},
): Promise<{ satisfied: boolean; missing: ApprovalKind[]; rejected: boolean }> {
  const rev = (await q(`select entity_type, entity_id, ${REV_COLS} from cms.revision where id=$1`, [revisionId]))
    .rows[0]
  if (!rev) throw new WorkflowError('not_found', 'No such revision.')
  const target = toRevision(rev)
  const res = await q(
    `select a.kind, a.decision, a.reviewer_id, a.override, r.content_hash, r.reviewed_fields_hash
       from cms.approval a join cms.revision r on r.id = a.revision_id
      where r.entity_type = $1 and r.entity_id = $2 and r.revision_no <= $3`,
    [rev['entity_type'], rev['entity_id'], target.revisionNo],
  )
  const facts: ApprovalFact[] = res.rows.map((x) => ({
    kind: x['kind'] as ApprovalKind,
    decision: x['decision'] as 'approved' | 'rejected',
    reviewerId: String(x['reviewer_id']),
    approvedContentHash: String(x['content_hash']).trim(),
    approvedReviewedHash: String(x['reviewed_fields_hash']).trim(),
    override: x['override'] === true,
  }))
  return approvalStatus(
    requiredApprovals(needs),
    { contentHash: target.contentHash, reviewedFieldsHash: target.reviewedFieldsHash, authorId: target.createdBy },
    facts,
  )
}
