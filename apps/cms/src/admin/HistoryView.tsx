import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { canWithMfa } from '../access/payload'
import { publishHistory } from '../workflow/publishHistory'
import { HistoryPanel } from './HistoryPanel'
import styles from './review.module.css'

/** /admin/history: what went live, when, by whom and why, with rollback (ADMN-01). Publisher only. */
export async function HistoryView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const allowed = req.user ? canWithMfa(req.user, 'publish') : false
  const batches = allowed ? await publishHistory(req) : []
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
        <h1>Publish history</h1>
        {!allowed ? (
          <p>The publish history needs the Publisher role with two-step sign-in enrolled.</p>
        ) : batches.length === 0 ? (
          <p>Nothing has been published yet.</p>
        ) : (
          <>
            <p className={styles['note']}>
              The latest {batches.length} batches, newest first. A rollback puts back the version that was live before a
              batch, as a new batch of its own; nothing is deleted. It is refused if anything in the batch was published
              again since.
            </p>
            <HistoryPanel batches={batches} />
          </>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
