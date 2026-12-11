/**
 * Editorial workflow rules (WFL-01, Requirements §8, doc 06 §2). PURE: no I/O, no hashing (hashes arrive as strings).
 * The database enforces the same invariants (append-only revisions/approvals, hash and 4-eyes checks on insert).
 */
export const WORKFLOW_STATUSES = [
  'draft',
  'in_review',
  'changes_requested',
  'approved',
  'scheduled',
  'published',
  'archived',
] as const
export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number]

export type WorkflowEvent =
  | 'submit'
  | 'reject'
  | 'revise'
  | 'approve'
  | 'edit_reviewed'
  | 'schedule'
  | 'publish'
  | 'run_scheduled'
  | 'cancel_schedule'
  | 'validation_failed'
  | 'edit_live'
  | 'unpublish'
  | 'restore'

const TABLE: Partial<Record<WorkflowStatus, Partial<Record<WorkflowEvent, WorkflowStatus>>>> = {
  draft: { submit: 'in_review' },
  in_review: { reject: 'changes_requested', approve: 'approved' },
  changes_requested: { revise: 'draft' },
  approved: { edit_reviewed: 'draft', schedule: 'scheduled', publish: 'published' },
  scheduled: { run_scheduled: 'published', cancel_schedule: 'approved', validation_failed: 'approved' },
  published: { edit_live: 'draft', unpublish: 'archived' }, // edit_live: a NEW draft revision; the live one is unchanged
  archived: { restore: 'draft' },
}

/** Next status, or null when the event is not allowed from `from`. */
export const nextStatus = (from: WorkflowStatus, event: WorkflowEvent): WorkflowStatus | null =>
  TABLE[from]?.[event] ?? null

export type ApprovalKind = 'content' | 'seo' | 'legal'

/** Content always; SEO when SEO fields, slug or links to indexable pages changed; legal when the page is flagged for legal review. */
export function requiredApprovals(c: { seoChanged?: boolean; legalFlagged?: boolean }): ApprovalKind[] {
  return ['content', ...(c.seoChanged ? (['seo'] as const) : []), ...(c.legalFlagged ? (['legal'] as const) : [])]
}

/** One recorded decision, with the hashes of the revision it was made on. */
export interface ApprovalFact {
  kind: ApprovalKind
  decision: 'approved' | 'rejected'
  reviewerId: string
  approvedContentHash: string
  approvedReviewedHash: string
  /** An explicit, audited self-approval by the author (needs `workflow.override`). Without it the author never counts. */
  override?: boolean
}

/**
 * Do the recorded decisions approve `target`? An approval counts when it was made on exactly this content, or on content
 * whose reviewed fields are identical (an edit to a non-reviewed field does not invalidate approval; editing a reviewed
 * field changes `reviewedFieldsHash` and does). The author counts only through an explicit override (4-eyes otherwise). A rejection of exactly this content blocks.
 */
export function approvalStatus(
  required: readonly ApprovalKind[],
  target: { contentHash: string; reviewedFieldsHash: string; authorId: string | null },
  facts: readonly ApprovalFact[],
): { satisfied: boolean; missing: ApprovalKind[]; rejected: boolean } {
  const rejected = facts.some((f) => f.decision === 'rejected' && f.approvedContentHash === target.contentHash)
  const counts = (f: ApprovalFact) =>
    f.decision === 'approved' &&
    (f.reviewerId !== target.authorId || f.override === true) &&
    (f.approvedContentHash === target.contentHash || f.approvedReviewedHash === target.reviewedFieldsHash)
  const missing = required.filter((k) => !facts.some((f) => f.kind === k && counts(f)))
  return { satisfied: !rejected && missing.length === 0, missing, rejected }
}

/** Bookkeeping that never needs re-approval when changed. Everything else is reviewed, so a new field is reviewed by default. */
export const REVIEW_EXCLUDED_FIELDS = [
  'id',
  'internalName',
  'owner',
  'reviewer',
  'workflowStatus',
  'sourceId',
  'createdAt',
  'updatedAt',
  'createdBy',
  'updatedBy',
  'versionNo',
  '_status',
] as const

export function reviewedView(doc: Record<string, unknown>): Record<string, unknown> {
  const excluded: readonly string[] = REVIEW_EXCLUDED_FIELDS
  return Object.fromEntries(Object.entries(doc).filter(([k]) => !excluded.includes(k)))
}
