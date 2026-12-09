import Link from 'next/link'
import styles from './review.module.css'

/** Left-rail link to the review queue (doc 06 §3: Publishing ▸ Review queue). */
export function ReviewNavLink() {
  return (
    <div className={styles['navLink']}>
      <Link href="/admin/review">Review queue</Link>
    </div>
  )
}
