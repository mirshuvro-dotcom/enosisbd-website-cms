import Link from 'next/link'
import styles from './review.module.css'

/** Left-rail links to Publishing ▸ Review queue and Publish (doc 06 §3). */
export function ReviewNavLink() {
  return (
    <div className={styles['navLink']}>
      <Link href="/admin/drafts">Drafts</Link>
      <Link href="/admin/review">Review queue</Link>
      <Link href="/admin/publish">Publish</Link>
      <Link href="/admin/history">Publish history</Link>
    </div>
  )
}
