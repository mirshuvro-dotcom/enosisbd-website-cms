'use client'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import type { HistoryBatch } from '../workflow/publishHistory'
import styles from './review.module.css'

function RollbackForm({ batch }: { batch: HistoryBatch }) {
  const router = useRouter()
  const reasonId = useId()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const ready = reason.trim().length >= 10 && confirmed && !busy

  async function go() {
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/admin/v1/publish/${batch.id}/rollback`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json', 'idempotency-key': crypto.randomUUID() },
        body: JSON.stringify({ reason: reason.trim() }),
      })
      if (res.ok) {
        router.refresh()
      } else {
        const data = (await res.json().catch(() => ({}))) as { title?: string }
        setMessage({ ok: false, text: `${data.title ?? 'The rollback failed'}. Nothing was changed.` })
      }
    } catch {
      setMessage({ ok: false, text: 'Could not reach the server. Nothing was changed.' })
    } finally {
      setBusy(false)
    }
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true)
        }}
      >
        Roll back batch {batch.seq}…
      </button>
    )
  return (
    <div>
      <label htmlFor={reasonId}>Why is batch {batch.seq} being rolled back? (10 characters or more)</label>
      <textarea
        id={reasonId}
        className={styles['panelInput']}
        value={reason}
        onChange={(e) => {
          setReason(e.target.value)
        }}
      />
      <label className={styles['pick']}>
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => {
            setConfirmed(e.target.checked)
          }}
        />
        <span>
          I understand the {batch.items.length} page{batch.items.length === 1 ? '' : 's'} listed above go back to the
          version that was live before this batch (or are withdrawn if there was none).
        </span>
      </label>
      <button type="button" disabled={!ready} onClick={() => void go()}>
        {busy ? 'Rolling back…' : 'Roll back'}
      </button>{' '}
      <button
        type="button"
        onClick={() => {
          setOpen(false)
        }}
      >
        Cancel
      </button>
      {message ? (
        <p role="alert" className={styles['blocking']}>
          {message.text}
        </p>
      ) : null}
    </div>
  )
}

/** Batch list with a guarded rollback per batch (ADMN-01). The server re-checks everything; this only helps. */
export function HistoryPanel({ batches }: { batches: HistoryBatch[] }) {
  return (
    <ul className={styles['list']}>
      {batches.map((b) => (
        <li key={b.id} className={styles['card']}>
          <h2>
            Batch {b.seq}: {b.kind === 'rollback' ? `rollback of batch ${String(b.rollbackOfSeq ?? '?')}` : 'publish'}
          </h2>
          <p>
            {b.at ? new Date(b.at).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : 'no time recorded'}
            {b.by ? `, by ${b.by}` : ''}
            {b.status === 'rolled_back' ? ', rolled back' : ''}
          </p>
          {b.reason ? <p>Reason: {b.reason}</p> : null}
          <ul>
            {b.items.map((i, n) => (
              <li key={n}>
                {i.entityType} {i.path ?? '(no public path)'}
              </li>
            ))}
          </ul>
          {b.rollbackBlocked ? <p className={styles['note']}>{b.rollbackBlocked}</p> : <RollbackForm batch={b} />}
        </li>
      ))}
    </ul>
  )
}
