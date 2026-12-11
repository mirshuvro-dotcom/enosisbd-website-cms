import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import Link from 'next/link'
import { canWithMfa } from '../access/payload'
import { dashboardOverview } from '../workflow/overview'
import { MfaBanner } from './MfaBanner'
import { statusLabel } from './status'
import styles from './dashboard.module.css'

/** Content types an editor starts new work from, in the order they are used. */
const CREATE: { slug: string; label: string }[] = [
  { slug: 'page', label: 'Page' },
  { slug: 'service', label: 'Service' },
  { slug: 'industry', label: 'Industry' },
  { slug: 'case_study', label: 'Case study' },
  { slug: 'article', label: 'Insight article' },
]
const SHORTCUTS: { href: string; label: string; cap: Parameters<typeof canWithMfa>[1] }[] = [
  { href: '/admin/collections/nav_item', label: 'Navigation menus', cap: 'nav.edit' },
  { href: '/admin/collections/media', label: 'Media library', cap: 'content.edit' },
  { href: '/admin/collections/shared_block', label: 'Reusable sections', cap: 'content.edit' },
  { href: '/admin/collections/site_settings', label: 'Site settings', cap: 'content.edit' },
  { href: '/admin/collections/users', label: 'Users and roles', cap: 'users.manage' },
]

const when = (iso: string) =>
  iso ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)) : ''

/**
 * The home screen: what needs THIS user's attention first (by what their permissions let them do), recent work, and a short list
 * of places to start. It replaces Payload's card grid, which only repeated the sidebar.
 */
export async function Dashboard({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult
  const user = req.user
  const overview = await dashboardOverview(req.payload, user)
  const c = overview?.counts
  const attention: { n: number; text: string; href: string; cta: string }[] = []
  if (c) {
    if (canWithMfa(user, 'review.content') || canWithMfa(user, 'review.seo'))
      attention.push({
        n: c.in_review,
        text: 'waiting for your review',
        href: '/admin/review',
        cta: 'Open review queue',
      })
    if (canWithMfa(user, 'publish'))
      attention.push({ n: c.approved, text: 'approved and ready to publish', href: '/admin/publish', cta: 'Publish' })
    if (canWithMfa(user, 'content.edit')) {
      attention.push({
        n: c.changes_requested,
        text: 'need changes from you',
        href: '/admin/drafts',
        cta: 'Review feedback',
      })
      attention.push({ n: c.draft, text: 'drafts in progress', href: '/admin/drafts', cta: 'Open drafts' })
    }
  }
  const name = (user as { email?: string } | null)?.email?.split('@')[0] ?? ''
  return (
    <Gutter>
      <div className={styles['page']}>
        <MfaBanner user={user ?? undefined} payload={req.payload} i18n={req.i18n} />
        <header className={styles['head']}>
          <h1>Welcome back{name ? `, ${name}` : ''}</h1>
          <p className={styles['sub']}>Here is what needs you today.</p>
        </header>

        <section aria-labelledby="attention">
          <h2 id="attention" className={styles['h2']}>
            Needs your attention
          </h2>
          {attention.length === 0 ? (
            <p className={styles['empty']}>Nothing is waiting for you. Pick something to start from the right.</p>
          ) : (
            <ul className={styles['cards']}>
              {attention.map((a) => (
                <li key={a.text} className={styles['card']} data-zero={a.n === 0}>
                  <span className={styles['num']}>{String(a.n)}</span>
                  <span className={styles['cardText']}>{a.text}</span>
                  <Link href={a.href} className={styles['cardLink']}>
                    {a.cta}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className={styles['cols']}>
          <section aria-labelledby="recent">
            <h2 id="recent" className={styles['h2']}>
              Recent activity
            </h2>
            {overview && overview.recent.length > 0 ? (
              <ul className={styles['recent']}>
                {overview.recent.map((r) => (
                  <li key={`${r.collection}-${r.id}`}>
                    <Link href={`/admin/collections/${r.collection}/${r.id}`}>{r.title}</Link>
                    <span className="enosis-status" data-status={r.status}>
                      {statusLabel(r.status)}
                    </span>
                    <span className={styles['when']}>{when(r.updatedAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles['empty']}>No content has been edited yet.</p>
            )}
          </section>

          <aside aria-labelledby="start">
            <h2 id="start" className={styles['h2']}>
              Start something
            </h2>
            {canWithMfa(user, 'content.edit') ? (
              <ul className={styles['links']}>
                {CREATE.map((x) => (
                  <li key={x.slug}>
                    <Link href={`/admin/collections/${x.slug}/create`}>New {x.label.toLowerCase()}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles['empty']}>Your role cannot create content.</p>
            )}
            <h2 className={styles['h2']}>Manage</h2>
            <ul className={styles['links']}>
              {SHORTCUTS.filter((s) => canWithMfa(user, s.cap)).map((s) => (
                <li key={s.href}>
                  <Link href={s.href}>{s.label}</Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </Gutter>
  )
}
