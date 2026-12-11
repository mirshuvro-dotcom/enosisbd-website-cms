import { diffDocuments, reviewedView, type ApprovalKind } from '@enosis/content-rules'
import type { PayloadRequest } from 'payload'
import { canWithMfa } from '../access/payload'
import { revisionApproval } from './revisions'
import { sqlOf } from './service'

/**
 * Review queue (WFL-02): every document in review that the signed-in user may read, with what changed against the LIVE
 * revision (the reviewed view only, so bookkeeping fields never show), the decisions so far on the current revision, what is
 * still missing, and which decisions THIS user can make (capability, not the author, not already decided: server-computed, the
 * UI only mirrors it; `recordDecision` enforces the same rules again).
 */
const KIND_CAPABILITY = { content: 'review.content', seo: 'review.seo', legal: 'review.content' } as const
const MAX_CHANGES = 60
const MAX_VALUE = 240

export interface QueueChange {
  path: string
  before: string | null
  after: string | null
}
export interface QueueItem {
  entityType: string
  id: string
  title: string
  path: string | null
  isNew: boolean
  revision: { id: string; no: number; hash: string; submittedAt: string; author: string | null }
  changes: QueueChange[]
  changeCount: number
  decisions: {
    kind: ApprovalKind
    decision: 'approved' | 'rejected'
    reviewer: string
    comment: string | null
    at: string
    /** The author approved their own work through the audited override. */
    override: boolean
    overrideReason: string | null
  }[]
  missing: ApprovalKind[]
  rejected: boolean
  canDecide: Record<ApprovalKind, boolean>
  /** The signed-in user wrote this revision: deciding it is an override and needs a reason. */
  authoredByMe: boolean
}

const show = (v: unknown): string | null => {
  if (v === undefined || v === null) return null
  const s = typeof v === 'string' ? v : JSON.stringify(v)
  return s.length > MAX_VALUE ? `${s.slice(0, MAX_VALUE)}…` : s
}
/** Leaves of a nested value, so a new section or SEO block lists as readable fields rather than one JSON blob. */
function leaves(path: string, v: unknown): { path: string; value: unknown }[] {
  if (Array.isArray(v)) return v.flatMap((x, i) => leaves(`${path}.${String(i)}`, x))
  if (typeof v === 'object' && v !== null)
    return Object.entries(v).flatMap(([k, x]) => leaves(path ? `${path}.${k}` : k, x))
  return [{ path, value: v }]
}
/** Nothing worth a reviewer's attention: absent, null, blank, false or empty. */
const blank = (v: unknown) => v === undefined || v === null || v === '' || v === false
/** Payload block ids and the like are bookkeeping, not content. */
const noise = (path: string) => /(^|\.)(id|blockName)$/.test(path)
function readable(
  changes: { path: string; before: unknown; after: unknown }[],
): { path: string; before: unknown; after: unknown }[] {
  const out: { path: string; before: unknown; after: unknown }[] = []
  for (const c of changes) {
    const bObj = typeof c.before === 'object' && c.before !== null
    const aObj = typeof c.after === 'object' && c.after !== null
    if (aObj && !bObj)
      for (const l of leaves(c.path, c.after)) out.push({ path: l.path, before: c.before, after: l.value })
    else if (bObj && !aObj)
      for (const l of leaves(c.path, c.before)) out.push({ path: l.path, before: l.value, after: c.after })
    else out.push(c)
  }
  return out.filter((c) => !noise(c.path) && !(blank(c.before) && blank(c.after)))
}
const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v))

export async function reviewQueue(req: PayloadRequest): Promise<QueueItem[]> {
  const user = req.user as { id?: unknown; roles?: unknown } | null
  if (!user || !canWithMfa(req.user, 'read.content')) return []
  const me = String(user.id)
  const q = sqlOf(req.payload)
  const slugs = req.payload.config.collections
    .filter((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true)
    .map((c) => c.slug)
  const out: QueueItem[] = []
  for (const slug of slugs) {
    const docs = (
      await req.payload.find({
        collection: slug as never,
        draft: true,
        where: { workflowStatus: { equals: 'in_review' } },
        limit: 100,
        depth: 0,
        overrideAccess: false,
        user: req.user,
      })
    ).docs as unknown as Record<string, unknown>[]
    for (const d of docs) {
      const id = String(d['id'])
      const rev = (
        await q(
          `select id, revision_no, content_hash, created_by, created_at, content from cms.revision
            where entity_type=$1 and entity_id=$2 order by revision_no desc limit 1`,
          [slug, id],
        )
      ).rows[0]
      if (!rev) continue
      const live = (
        await q(
          `select r.content, s.path from pub.snapshot s join cms.revision r on r.id = s.revision_id
            where s.entity_type=$1 and s.entity_id=$2 and s.is_current limit 1`,
          [slug, id],
        )
      ).rows[0]
      const route = (
        await q(
          `select path from cms.route where entity_type=$1 and entity_id=$2 and state in ('reserved','live','withdrawn')`,
          [slug, id],
        )
      ).rows[0]
      const next = reviewedView(rev['content'] as Record<string, unknown>)
      const all = readable(diffDocuments(live ? reviewedView(live['content'] as Record<string, unknown>) : {}, next))
      const decisions = (
        await q(
          `select a.kind, a.decision, a.comment, a.decided_at, a.reviewer_id, a.override, a.override_reason, u.email
             from cms.approval a left join cms.users u on u.id = a.reviewer_id
            where a.revision_id = $1 order by a.decided_at`,
          [rev['id']],
        )
      ).rows
      const status = await revisionApproval(q, String(rev['id']), { seoChanged: true })
      const author = typeof rev['created_by'] === 'string' ? rev['created_by'] : null
      const authorEmail = author
        ? (((await q(`select email from cms.users where id=$1`, [author])).rows[0]?.['email'] as string | undefined) ??
          null)
        : null
      const decided = (kind: ApprovalKind) =>
        decisions.some((x) => x['kind'] === kind && String(x['reviewer_id']) === me)
      const canDecide = Object.fromEntries(
        (Object.keys(KIND_CAPABILITY) as ApprovalKind[]).map((k) => [
          k,
          canWithMfa(req.user, KIND_CAPABILITY[k]) &&
            (author !== me || canWithMfa(req.user, 'workflow.override')) &&
            !decided(k) &&
            status.missing.includes(k) &&
            !status.rejected,
        ]),
      ) as Record<ApprovalKind, boolean>
      out.push({
        entityType: slug,
        id,
        title:
          typeof d['title'] === 'string' && d['title'] !== ''
            ? d['title']
            : typeof d['internalName'] === 'string'
              ? d['internalName']
              : id,
        path: (route?.['path'] as string | undefined) ?? null,
        isNew: !live,
        revision: {
          id: String(rev['id']),
          no: Number(rev['revision_no']),
          hash: String(rev['content_hash']).trim(),
          submittedAt: iso(rev['created_at']),
          author: authorEmail,
        },
        changes: all.slice(0, MAX_CHANGES).map((c) => ({ path: c.path, before: show(c.before), after: show(c.after) })),
        changeCount: all.length,
        decisions: decisions.map((x) => ({
          kind: x['kind'] as ApprovalKind,
          decision: x['decision'] as 'approved' | 'rejected',
          reviewer: typeof x['email'] === 'string' ? x['email'] : 'unknown',
          comment: typeof x['comment'] === 'string' ? x['comment'] : null,
          at: iso(x['decided_at']),
          override: x['override'] === true,
          overrideReason: typeof x['override_reason'] === 'string' ? x['override_reason'] : null,
        })),
        missing: status.missing,
        rejected: status.rejected,
        canDecide,
        authoredByMe: author === me,
      })
    }
  }
  return out.sort((a, b) => a.revision.submittedAt.localeCompare(b.revision.submittedAt))
}
