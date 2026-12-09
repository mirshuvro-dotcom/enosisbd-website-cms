import { describe, expect, it } from 'vitest'
import {
  WORKFLOW_STATUSES,
  approvalStatus,
  nextStatus,
  requiredApprovals,
  reviewedView,
  type ApprovalFact,
  type WorkflowEvent,
} from '../src/workflow'

describe('workflow state machine (WFL-01, doc 06 §2)', () => {
  const t: [string, WorkflowEvent, string][] = [
    ['draft', 'submit', 'in_review'],
    ['in_review', 'reject', 'changes_requested'],
    ['changes_requested', 'revise', 'draft'],
    ['in_review', 'approve', 'approved'],
    ['approved', 'edit_reviewed', 'draft'],
    ['approved', 'schedule', 'scheduled'],
    ['approved', 'publish', 'published'],
    ['scheduled', 'run_scheduled', 'published'],
    ['scheduled', 'cancel_schedule', 'approved'],
    ['scheduled', 'validation_failed', 'approved'],
    ['published', 'edit_live', 'draft'],
    ['published', 'unpublish', 'archived'],
    ['archived', 'restore', 'draft'],
  ]
  it('allows exactly the documented transitions', () => {
    for (const [from, ev, to] of t) expect(nextStatus(from as never, ev), `${from} --${ev}`).toBe(to)
    const allowed = new Set(t.map(([f, e]) => `${f}:${e}`))
    const events = [...new Set(t.map(([, e]) => e))]
    for (const s of WORKFLOW_STATUSES)
      for (const e of events) if (!allowed.has(`${s}:${e}`)) expect(nextStatus(s, e), `${s} --${e}`).toBeNull()
  })
  it('cannot publish without passing through approval, and archived/draft never publish directly', () => {
    for (const s of ['draft', 'in_review', 'changes_requested', 'archived'] as const) {
      expect(nextStatus(s, 'publish')).toBeNull()
      expect(nextStatus(s, 'schedule')).toBeNull()
    }
  })
})

describe('required approvals', () => {
  it('content always; seo when seo-relevant fields change; legal when flagged', () => {
    expect(requiredApprovals({})).toEqual(['content'])
    expect(requiredApprovals({ seoChanged: true })).toEqual(['content', 'seo'])
    expect(requiredApprovals({ seoChanged: true, legalFlagged: true })).toEqual(['content', 'seo', 'legal'])
    expect(requiredApprovals({ legalFlagged: true })).toEqual(['content', 'legal'])
  })
})

describe('hash-bound approvals', () => {
  const target = { contentHash: 'c2', reviewedFieldsHash: 'r1', authorId: 'author' }
  const ok = (o: Partial<ApprovalFact> = {}): ApprovalFact => ({
    kind: 'content',
    decision: 'approved',
    reviewerId: 'rev',
    approvedContentHash: 'c2',
    approvedReviewedHash: 'r1',
    ...o,
  })
  it('counts an approval bound to the exact content hash', () => {
    expect(approvalStatus(['content'], target, [ok()])).toEqual({ satisfied: true, missing: [], rejected: false })
  })
  it('an approval of OLD content still counts only if the reviewed fields are unchanged (non-reviewed edit)', () => {
    const old = ok({ approvedContentHash: 'c1' })
    expect(approvalStatus(['content'], target, [old]).satisfied).toBe(true)
    // editing a reviewed field changes reviewedFieldsHash: the old approval no longer counts
    expect(approvalStatus(['content'], target, [{ ...old, approvedReviewedHash: 'r0' }])).toMatchObject({
      satisfied: false,
      missing: ['content'],
    })
  })
  it('the author cannot approve their own revision (4-eyes)', () => {
    expect(approvalStatus(['content'], target, [ok({ reviewerId: 'author' })]).satisfied).toBe(false)
  })
  it('needs one counting approval per required kind; a rejection of the exact content blocks', () => {
    const s = approvalStatus(['content', 'seo'], target, [ok()])
    expect(s).toMatchObject({ satisfied: false, missing: ['seo'] })
    expect(approvalStatus(['content', 'seo'], target, [ok(), ok({ kind: 'seo', reviewerId: 'seo1' })]).satisfied).toBe(
      true,
    )
    const rej = approvalStatus(['content'], target, [ok(), ok({ decision: 'rejected', reviewerId: 'r2' })])
    expect(rej).toMatchObject({ satisfied: false, rejected: true })
    // a rejection of different content does not block
    expect(
      approvalStatus(['content'], target, [
        ok(),
        ok({ decision: 'rejected', reviewerId: 'r2', approvedContentHash: 'c0', approvedReviewedHash: 'r0' }),
      ]).satisfied,
    ).toBe(true)
  })
})

describe('reviewed view', () => {
  it('drops bookkeeping fields so only reviewed content is hashed, and keeps everything else (new fields default to reviewed)', () => {
    const doc = {
      id: 'x', internalName: 'n', title: 'T', slug: 's', workflowStatus: 'draft', owner: 'u', updatedAt: 'now',
      createdAt: 'then', createdBy: 'u', updatedBy: 'u', reviewer: 'u', sourceId: 'k', newField: 1, seo: { title: 'a' },
    } // prettier-ignore
    expect(reviewedView(doc)).toEqual({ title: 'T', slug: 's', newField: 1, seo: { title: 'a' } })
  })
})
