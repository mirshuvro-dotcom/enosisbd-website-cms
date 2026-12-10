import type { ServerProps } from 'payload'
import { canWithMfa } from '../access/payload'
import { dashboardCounts } from '../workflow/dashboard'
import styles from './review.module.css'

/** Dashboard block above Payload's collection cards: where the editorial work is and where to go next (ADMN-01). */
export async function WorkDashboard({ payload, user }: ServerProps) {
  const counts = await dashboardCounts(payload, user)
  if (!counts) return null
  const canPublish = canWithMfa(user, 'publish')
  return (
    <section className={styles['dash']} aria-labelledby="work-heading">
      <h2 id="work-heading" className={styles['title']}>
        Editorial work
      </h2>
      <ul className={styles['dashGrid']}>
        <li className={styles['dashItem']}>
          <span className={styles['dashNumber']}>{String(counts.draft)}</span>
          <a href="/admin/drafts">in draft</a>
        </li>
        <li className={styles['dashItem']}>
          <span className={styles['dashNumber']}>{String(counts.in_review)}</span>
          <a href="/admin/review">waiting for review</a>
        </li>
        <li className={styles['dashItem']}>
          <span className={styles['dashNumber']}>{String(counts.approved)}</span>
          {canPublish ? (
            <a href="/admin/publish">approved, ready to publish</a>
          ) : (
            <span>approved, with the publisher</span>
          )}
        </li>
      </ul>
    </section>
  )
}
