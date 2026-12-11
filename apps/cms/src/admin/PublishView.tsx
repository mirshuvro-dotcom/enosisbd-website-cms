import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { canWithMfa } from '../access/payload'
import type { Database } from '../publish/publish'
import { publishQueue } from '../workflow/publishQueue'
import { defaultSource } from '../workflow/endpoints'
import { sqlOf } from '../workflow/service'
import { publicationRoutes } from '../publish/visibility'
import { findStaleEmbeds } from '../publish/refresh'
import { PublishPanel } from './PublishPanel'
import { PublicationControls } from './PublicationControls'
import { StalePanel } from './StalePanel'
import styles from './review.module.css'

/** /admin/publish: approved documents ready to go live, with validation and impact (ADMN-01). Publisher only. */
export async function PublishView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const allowed = req.user ? canWithMfa(req.user, 'publish') : false
  const db = (req.payload.db as unknown as { pool: Database }).pool
  const items = allowed ? await publishQueue(req, db, defaultSource()) : []
  const routes = allowed ? await publicationRoutes(sqlOf(req.payload)) : []
  let embeds: Awaited<ReturnType<typeof findStaleEmbeds>> = { stale: [], blocked: [] }
  if (allowed) {
    const conn = await db.connect()
    try {
      await conn.query('begin read only', [])
      embeds = await findStaleEmbeds((t, p) => conn.query(t, p), defaultSource())
    } finally {
      await Promise.resolve(conn.query('rollback', [])).catch(() => undefined)
      conn.release()
    }
  }
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <h1>Publish</h1>
        {!allowed ? (
          <p>Publishing needs the Publisher role with two-step sign-in enrolled.</p>
        ) : (
          <>
            <PublicationControls routes={routes} canPublishGlobals={canWithMfa(req.user, 'publish.global')} />
            {items.length > 0 ? (
              <p className={styles['note']}>
                Approved documents, checked now with the same rules as the real publish. Publishing re-checks under a
                lock; if anything blocks, nothing goes live.
              </p>
            ) : null}
            <StalePanel
              stale={embeds.stale.map((r) => ({ entityType: r.entityType, entityId: r.entityId, path: r.path }))}
              blocked={embeds.blocked.map((r) => ({
                entityType: r.entityType,
                entityId: r.entityId,
                path: r.path,
                message: r.message,
              }))}
            />
            <PublishPanel
              items={items.map((i) => ({
                entityType: i.entityType,
                id: i.id,
                revisionId: i.revision.id,
                title: i.title,
                path: i.path,
                ok: i.validation.ok,
                changeCount: i.changeCount,
                isNew: i.isNew,
                blocking: i.validation.blocking,
                warnings: i.validation.warnings,
                affectedRoutes: i.affectedRoutes,
              }))}
            />
          </>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
