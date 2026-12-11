import type { ApprovalKind } from '@enosis/content-rules'
import type { PayloadRequest } from 'payload'
import { canWithMfa } from '../access/payload'
import { revisionApproval } from './revisions'
import { HttpError, sqlOf } from './service'

/**
 * Everything the document screen needs to show one status, the next step and only the actions this user may take (ADMN-01).
 * Computed server-side from the same capability checks the action endpoints re-apply, so the UI mirrors but never decides.
 */
interface DocumentWorkflowState {
  status: string
  revision: { id: string; no: number; hash: string; authorIsMe: boolean } | null
  approvals: { satisfied: boolean; missing: ApprovalKind[]; rejected: boolean } | null
  can: {
    submit: boolean
    approve: boolean
    requestChanges: boolean
    publish: boolean
    /** May approve own work through the audited override. */
    override: boolean
  }
}

export async function documentWorkflowState(
  req: PayloadRequest,
  entityType: string,
  id: string,
): Promise<DocumentWorkflowState> {
  const me = (req.user as { id?: unknown } | null)?.id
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
  const rawStatus = (doc as Record<string, unknown>)['workflowStatus']
  const status = typeof rawStatus === 'string' ? rawStatus : 'draft'
  const q = sqlOf(req.payload)
  const rev = (
    await q(
      `select id, revision_no, content_hash, created_by from cms.revision where entity_type=$1 and entity_id=$2 order by revision_no desc limit 1`,
      [entityType, id],
    )
  ).rows[0]
  const reviewer = canWithMfa(req.user, 'review.content') || canWithMfa(req.user, 'review.seo')
  const inReview = status === 'in_review' && rev !== undefined
  return {
    status,
    revision: rev
      ? {
          id: String(rev['id']),
          no: Number(rev['revision_no']),
          hash: String(rev['content_hash']).trim(),
          authorIsMe: typeof me === 'string' && String(rev['created_by']) === me,
        }
      : null,
    approvals:
      inReview || status === 'approved' ? await revisionApproval(q, String(rev?.['id']), { seoChanged: true }) : null,
    can: {
      submit: canWithMfa(req.user, 'review.submit') && status === 'draft',
      approve: reviewer && inReview,
      requestChanges: reviewer && inReview,
      publish: canWithMfa(req.user, 'publish') && status === 'approved',
      override: canWithMfa(req.user, 'workflow.override'),
    },
  }
}
