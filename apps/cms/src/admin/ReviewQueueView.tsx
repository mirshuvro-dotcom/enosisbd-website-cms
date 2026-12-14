import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { reviewQueue, type QueueItem } from '../workflow/queue'
import { ReviewDecision } from './ReviewDecision'
import styles from './review.module.css'

const cx = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(' ')

const KIND_LABEL = { content: 'Content', seo: 'SEO', legal: 'Legal' } as const
const when = (iso: string) => new Date(iso).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'

function Item({ item }: { item: QueueItem }) {
  const kinds = (['content', 'seo', 'legal'] as const).filter((k) => item.canDecide[k])
  const headingId = `h-${item.id}`
  return (
    <li className={styles['card']} aria-labelledby={headingId}>
      <div className={styles['head']}>
        <h2 id={headingId} className={styles['title']}>
          {item.title}
        </h2>
        <p className={styles['meta']}>
          {item.entityType.replace('_', ' ')} · {item.path ?? 'no route yet'}
        </p>
      </div>
      <p className={styles['meta']}>
        Revision {String(item.revision.no)} submitted {when(item.revision.submittedAt)}
        {item.revision.author ? ` by ${item.revision.author}` : ''}
      </p>
      <ul className={styles['chips']} aria-label="Review status">
        <li className={cx(styles['chip'], item.isNew && styles['chipWarn'])}>
          {item.isNew
            ? 'New: not live yet'
            : `${String(item.changeCount)} change${item.changeCount === 1 ? '' : 's'} vs live`}
        </li>
        {item.rejected ? <li className={cx(styles['chip'], styles['chipBad'])}>Rejected</li> : null}
        {item.missing.map((k) => (
          <li key={k} className={cx(styles['chip'], styles['chipWarn'])}>
            Needs {KIND_LABEL[k]} approval
          </li>
        ))}
        {item.missing.length === 0 && !item.rejected ? (
          <li className={cx(styles['chip'], styles['chipOk'])}>All approvals in</li>
        ) : null}
      </ul>

      {item.changes.length === 0 ? (
        <p className={styles['empty']}>No differences in reviewed fields.</p>
      ) : (
        <table className={styles['diff']}>
          <caption>{item.isNew ? 'Content submitted for first review' : 'Changes against the live version'}</caption>
          <thead>
            <tr>
              <th scope="col">Field</th>
              {item.isNew ? null : <th scope="col">Live (before)</th>}
              <th scope="col">{item.isNew ? 'Submitted' : 'Submitted (after)'}</th>
            </tr>
          </thead>
          <tbody>
            {item.changes.map((c) => (
              <tr key={c.path}>
                <th scope="row" className={styles['path']}>
                  {c.path}
                </th>
                {item.isNew ? null : (
                  <td className={styles['before']}>{c.before ?? <span className={styles['empty']}>empty</span>}</td>
                )}
                <td className={styles['after']}>{c.after ?? <span className={styles['empty']}>removed</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {item.changeCount > item.changes.length ? (
        <p className={styles['note']}>
          Showing the first {item.changes.length} of {item.changeCount} changes.
        </p>
      ) : null}

      {item.decisions.length > 0 ? (
        <ul className={styles['decisions']} aria-label="Decisions so far">
          {item.decisions.map((d) => (
            <li key={`${d.kind}-${d.reviewer}-${d.at}`}>
              {KIND_LABEL[d.kind]} {d.decision} by {d.reviewer} ({when(d.at)}){d.comment ? `: ${d.comment}` : ''}
              {d.override ? ` — self-approved by override: ${d.overrideReason ?? ''}` : ''}
            </li>
          ))}
        </ul>
      ) : null}

      <ReviewDecision
        key={`${item.revision.hash}:${kinds.join(',')}`}
        entityType={item.entityType}
        id={item.id}
        contentHash={item.revision.hash}
        kinds={[...kinds]}
        needsOverride={item.authoredByMe}
      />
    </li>
  )
}

/** /admin/review: documents waiting for review that the signed-in user may read, with diff vs live (WFL-02). Decisions go through the same API as everything else. */
export async function ReviewQueueView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const items = req.user ? await reviewQueue(req) : []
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
        <h1>Review queue</h1>
        <p className={styles['note']}>
          Documents submitted for review, oldest first. You may review your own submission (it is marked as a
          self-review in the audit log, and a note is optional), and a decision applies to the revision shown here: if
          the editor changes it, review again.
        </p>
        {items.length === 0 ? (
          <p>Nothing is waiting for review.</p>
        ) : (
          <ul className={styles['list']}>
            {items.map((i) => (
              <Item key={i.id} item={i} />
            ))}
          </ul>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
