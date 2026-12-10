'use client'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import styles from './review.module.css'

export interface StaleRow {
  entityType: string
  entityId: string
  path: string | null
  message?: string
}

/**
 * Live pages whose copied content (testimonial, team, proof, offers, image details, contact details) no longer matches its source.
 * Refreshing republishes the same approved revisions with the new copies in one audited batch. Pages that cannot be rebuilt are
 * listed and left as they are.
 */
export function StalePanel({ stale, blocked }: { stale: StaleRow[]; blocked: StaleRow[] }) {
  const router = useRouter()
  const reasonId = useId()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  if (stale.length === 0 && blocked.length === 0) return null
  async function refresh() {
    setBusy(true)
    setMsg('')
    try {
      const res = await fetch('/api/admin/v1/refresh-embeds', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ reason: reason.trim() }),
      })
      if (!res.ok) {
        setMsg(((await res.json().catch(() => ({}))) as { title?: string }).title ?? 'The refresh failed.')
        return
      }
      const r = (await res.json()) as { refreshed: unknown[] }
      setMsg(`Refreshed ${String(r.refreshed.length)} page${r.refreshed.length === 1 ? '' : 's'}.`)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }
  const name = (r: StaleRow) => r.path ?? `${r.entityType}/${r.entityId}`
  return (
    <section aria-labelledby={`${reasonId}-h`} className={styles['panel']}>
      <h2 id={`${reasonId}-h`}>Live pages with out-of-date copied content</h2>
      {stale.length > 0 ? (
        <>
          <ul>
            {stale.map((r) => (
              <li key={`${r.entityType}/${r.entityId}`}>{name(r)}</li>
            ))}
          </ul>
          <label htmlFor={reasonId}>Reason (kept in the audit log)</label>
          <input
            id={reasonId}
            className={styles['panelInput']}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
            }}
          />
          <button type="button" disabled={busy || reason.trim() === ''} onClick={() => void refresh()}>
            {busy ? 'Refreshing…' : 'Refresh these pages'}
          </button>
        </>
      ) : null}
      {blocked.length > 0 ? (
        <>
          <p>These pages cannot be rebuilt now and stay as they are. Fix the source or the page.</p>
          <ul>
            {blocked.map((r) => (
              <li key={`${r.entityType}/${r.entityId}`}>
                {name(r)}: {r.message}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  )
}
