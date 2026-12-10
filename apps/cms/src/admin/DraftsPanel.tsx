'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { DraftItem } from '../workflow/drafts'
import styles from './review.module.css'

type Outcome = { id: string; title: string; ok: boolean; text: string }

/** Pick drafts and submit them for review in one go. Each goes through the same endpoint as the single button; nothing is skipped silently. */
export function DraftsPanel({ items }: { items: DraftItem[] }) {
  const router = useRouter()
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<Outcome[]>([])
  const chosen = items.filter((i) => picked[i.id])

  async function submit() {
    setBusy(true)
    const next: Outcome[] = []
    for (const i of chosen) {
      try {
        const res = await fetch(`/api/admin/v1/${i.entityType}/${i.id}/submit-review`, {
          method: 'POST',
          credentials: 'include',
        })
        const data = (await res.json().catch(() => ({}))) as {
          title?: string
          blocking?: unknown[]
          warnings?: unknown[]
        }
        next.push(
          res.ok
            ? {
                id: i.id,
                title: i.title,
                ok: true,
                text: `Submitted. Reviewers will see ${String(data.blocking?.length ?? 0)} blocking finding(s) and ${String(data.warnings?.length ?? 0)} warning(s).`,
              }
            : { id: i.id, title: i.title, ok: false, text: `${data.title ?? 'Not submitted'}.` },
        )
      } catch {
        next.push({ id: i.id, title: i.title, ok: false, text: 'Could not reach the server.' })
      }
      setResults([...next])
    }
    setPicked({})
    setBusy(false)
    router.refresh()
  }

  return (
    <>
      <ul className={styles['list']}>
        {items.map((i) => (
          <li key={i.id} className={styles['card']}>
            <label className={styles['pick']}>
              <input
                type="checkbox"
                checked={picked[i.id] === true}
                disabled={busy}
                onChange={(e) => {
                  setPicked({ ...picked, [i.id]: e.target.checked })
                }}
              />
              {i.title}
            </label>
            <p className={styles['meta']}>
              {i.entityType.replace('_', ' ')} · edited {i.updatedAt.slice(0, 16).replace('T', ' ')} UTC ·{' '}
              <a href={`/admin/collections/${i.entityType}/${i.id}`}>open</a>
            </p>
          </li>
        ))}
      </ul>
      <button type="button" disabled={chosen.length === 0 || busy} onClick={() => void submit()}>
        {busy ? 'Submitting…' : `Submit ${String(chosen.length)} for review`}
      </button>
      <div role="status">
        {results.length > 0 ? (
          <ul>
            {results.map((r) => (
              <li key={r.id} className={r.ok ? styles['success'] : styles['blocking']}>
                {r.title}: {r.text}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  )
}
