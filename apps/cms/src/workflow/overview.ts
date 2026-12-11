import type { Payload } from 'payload'
import { canWithMfa } from '../access/payload'

const STATES = ['draft', 'changes_requested', 'in_review', 'approved'] as const
type OverviewCounts = Record<(typeof STATES)[number], number>

interface RecentItem {
  collection: string
  id: string
  title: string
  status: string
  updatedAt: string
}

/**
 * The role-aware dashboard's data (ADMN-01). Everything is read through the signed-in user's own access (overrideAccess off),
 * so a user can never see a count or title they could not open. Counts are per workflow state across the page-like collections;
 * `recent` is the last documents touched, newest first.
 */
export async function dashboardOverview(
  payload: Payload,
  user: unknown,
  recentLimit = 8,
): Promise<{ counts: OverviewCounts; recent: RecentItem[] } | null> {
  if (!user || !canWithMfa(user, 'read.content')) return null
  const slugs = payload.config.collections
    .filter((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true)
    .map((c) => c.slug)
  const counts: OverviewCounts = { draft: 0, changes_requested: 0, in_review: 0, approved: 0 }
  const recent: RecentItem[] = []
  for (const slug of slugs) {
    for (const state of STATES) {
      const r = await payload.find({
        collection: slug as never,
        draft: true,
        where: { workflowStatus: { equals: state } },
        limit: 0,
        depth: 0,
        pagination: true,
        overrideAccess: false,
        user: user,
      })
      counts[state] += r.totalDocs
    }
    const latest = await payload.find({
      collection: slug as never,
      draft: true,
      sort: '-updatedAt',
      limit: recentLimit,
      depth: 0,
      overrideAccess: false,
      user: user,
    })
    for (const d of latest.docs as unknown as Record<string, unknown>[]) {
      const title = d['internalName'] ?? d['title']
      recent.push({
        collection: slug,
        id: typeof d['id'] === 'string' ? d['id'] : '',
        title: typeof title === 'string' && title !== '' ? title : '(untitled)',
        status: typeof d['workflowStatus'] === 'string' ? d['workflowStatus'] : 'draft',
        updatedAt: typeof d['updatedAt'] === 'string' ? d['updatedAt'] : '',
      })
    }
  }
  recent.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return { counts, recent: recent.slice(0, recentLimit) }
}
