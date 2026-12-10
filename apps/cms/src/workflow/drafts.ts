import type { Payload } from 'payload'
import { canWithMfa } from '../access/payload'

/** A document an editor can still work on or send for review. */
export interface DraftItem {
  entityType: string
  id: string
  title: string
  updatedAt: string
}

const LIMIT = 100

/**
 * Drafts list (ADMN-01 bulk draft operations): documents in `draft` across every page-like collection, newest edit first, as the
 * signed-in user may read them (access control ON). Empty without the content-edit capability, because the only thing this list
 * is for is sending drafts for review.
 */
export async function draftList(payload: Payload, user: unknown): Promise<DraftItem[]> {
  if (!user || !canWithMfa(user, 'content.edit')) return []
  const slugs = payload.config.collections
    .filter((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true)
    .map((c) => c.slug)
  const out: DraftItem[] = []
  for (const slug of slugs) {
    const r = await payload.find({
      collection: slug as never,
      draft: true,
      where: { workflowStatus: { equals: 'draft' } },
      sort: '-updatedAt',
      limit: LIMIT,
      depth: 0,
      overrideAccess: false,
      user: user,
    })
    for (const d of r.docs as unknown as Record<string, unknown>[])
      out.push({
        entityType: slug,
        id: String(d['id']),
        title: String(d['title'] ?? d['internalName'] ?? d['id']),
        updatedAt: new Date(d['updatedAt'] as string).toISOString(),
      })
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, LIMIT)
}
