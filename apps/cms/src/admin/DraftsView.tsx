import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { draftList } from '../workflow/drafts'
import { DraftsPanel } from './DraftsPanel'
import styles from './review.module.css'

/** /admin/drafts: documents still in draft, with a bulk "submit for review" (ADMN-01). */
export async function DraftsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const items = await draftList(req.payload, req.user)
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
        <h1>Drafts</h1>
        {items.length === 0 ? (
          <p>No drafts to send for review, or your role cannot edit content.</p>
        ) : (
          <>
            <p className={styles['note']}>
              The {items.length} most recently edited drafts you can see. Each document is checked on its own when it is
              submitted; one failing does not stop the others, and what the reviewers will see is listed per document.
            </p>
            <DraftsPanel items={items} />
          </>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
