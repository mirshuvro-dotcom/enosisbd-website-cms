import { diffDocuments, reviewedView, validatePublish } from '@enosis/content-rules'
import type { PayloadRequest } from 'payload'
import { canWithMfa } from '../access/payload'
import { buildImpactReport } from '../impact/references'
import type { SqlRunner } from '../routes/registry'
import type { Database, PublishSource } from '../publish/publish'
import { sqlOf, toReport, type ValidationReport } from './service'

/**
 * Publish queue (ADMN-01): every approved document the publisher may release, with the validation report the real publish would
 * produce and the live routes it touches, so the confirmation lists impact before anything goes live. The check runs in a READ
 * ONLY transaction that is always rolled back: looking never changes state. `publishBatch` validates again under its lock, so
 * this is a preview, never the gate.
 */
interface PublishQueueItem {
  entityType: string
  id: string
  title: string
  path: string | null
  isNew: boolean
  revision: { id: string; no: number; hash: string }
  changeCount: number
  validation: ValidationReport
  /** Live paths of pages that link to this one (they are rebuilt and re-cached when it changes). */
  affectedRoutes: string[]
}

export async function publishQueue(
  req: PayloadRequest,
  db: Database,
  source: PublishSource,
): Promise<PublishQueueItem[]> {
  if (!req.user || !canWithMfa(req.user, 'publish')) return []
  const q = sqlOf(req.payload)
  const slugs = req.payload.config.collections
    .filter((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true)
    .map((c) => c.slug)
  const out: PublishQueueItem[] = []
  for (const slug of slugs) {
    const docs = (
      await req.payload.find({
        collection: slug as never,
        draft: true,
        where: { workflowStatus: { equals: 'approved' } },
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
          `select id, revision_no, content_hash, content from cms.revision where entity_type=$1 and entity_id=$2 order by revision_no desc limit 1`,
          [slug, id],
        )
      ).rows[0]
      if (!rev) continue
      const live = (
        await q(
          `select r.content from pub.snapshot s join cms.revision r on r.id = s.revision_id where s.entity_type=$1 and s.entity_id=$2 and s.is_current limit 1`,
          [slug, id],
        )
      ).rows[0]
      const route = (
        await q(
          `select path from cms.route where entity_type=$1 and entity_id=$2 and state in ('reserved','live','withdrawn')`,
          [slug, id],
        )
      ).rows[0]
      const item = { entityType: slug, entityId: id, revisionId: String(rev['id']) }
      let validation: ValidationReport
      const conn = await db.connect()
      try {
        const run: SqlRunner = (text, params) => conn.query(text, params)
        await run('begin read only', [])
        const loaded = await source.load(item, run)
        validation = toReport(validatePublish(loaded.facts))
      } catch (e) {
        validation = {
          ok: false,
          blocking: [
            { rule: 'PUBLISH-BUILD', message: e instanceof Error ? e.message : 'The page could not be built.' },
          ],
          warnings: [],
        }
      } finally {
        await Promise.resolve(conn.query('rollback', [])).catch(() => undefined)
        conn.release()
      }
      const next = reviewedView(rev['content'] as Record<string, unknown>)
      const before = live ? reviewedView(live['content'] as Record<string, unknown>) : {}
      const title =
        typeof d['title'] === 'string' && d['title'] !== ''
          ? d['title']
          : typeof d['internalName'] === 'string'
            ? d['internalName']
            : id
      out.push({
        entityType: slug,
        id,
        title,
        path: typeof route?.['path'] === 'string' ? route['path'] : null,
        isNew: !live,
        revision: { id: String(rev['id']), no: Number(rev['revision_no']), hash: String(rev['content_hash']) },
        changeCount: diffDocuments(before, next).length,
        validation,
        affectedRoutes: (await buildImpactReport(req, slug, id)).routes,
      })
    }
  }
  return out
}
