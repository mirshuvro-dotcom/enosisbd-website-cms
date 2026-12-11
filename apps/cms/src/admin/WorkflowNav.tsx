import Link from 'next/link'
import type { ServerProps } from 'payload'
import { canWithMfa } from '../access/payload'
import styles from './review.module.css'

/**
 * Sidebar "Workflow" group: only the screens this user can act in (permissions, not role names). One entry per task:
 * Drafts (edit and submit), Review queue, Ready to publish, Publish history.
 */
export function WorkflowNav({ user }: ServerProps) {
  const links = [
    canWithMfa(user, 'content.edit') && { href: '/admin/drafts', label: 'My drafts' },
    (canWithMfa(user, 'review.content') || canWithMfa(user, 'review.seo')) && {
      href: '/admin/review',
      label: 'Review queue',
    },
    canWithMfa(user, 'publish') && { href: '/admin/publish', label: 'Ready to publish' },
    canWithMfa(user, 'publish') && { href: '/admin/history', label: 'Publish history' },
  ].filter((l): l is { href: string; label: string } => l !== false)
  if (links.length === 0) return null
  return (
    <div className={styles['navLink']}>
      <p className={styles['navHeading']}>Workflow</p>
      {links.map((l) => (
        <Link key={l.href} href={l.href}>
          {l.label}
        </Link>
      ))}
    </div>
  )
}
