import type { Payload } from 'payload'
import { canWithMfa } from '../access/payload'

/** The workflow states the dashboard counts, in the order an editor thinks of them. */
const DASHBOARD_STATES = ['draft', 'in_review', 'approved'] as const
type DashboardCounts = Record<(typeof DASHBOARD_STATES)[number], number>

/**
 * Dashboard counts (ADMN-01): documents per workflow state across every page-like collection, as the signed-in user may read
 * them (access control ON, drafts included, because the workflow status lives on the draft). `null` when the user cannot read content.
 */
export async function dashboardCounts(payload: Payload, user: unknown): Promise<DashboardCounts | null> {
  if (!user || !canWithMfa(user, 'read.content')) return null
  const slugs = payload.config.collections
    .filter((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true)
    .map((c) => c.slug)
  const out: DashboardCounts = { draft: 0, in_review: 0, approved: 0 }
  for (const slug of slugs)
    for (const state of DASHBOARD_STATES) {
      const r = await payload.find({
        collection: slug as never,
        draft: true,
        where: { workflowStatus: { equals: state } },
        limit: 1,
        depth: 0,
        pagination: true,
        overrideAccess: false,
        user: user,
      })
      out[state] += r.totalDocs
    }
  return out
}
