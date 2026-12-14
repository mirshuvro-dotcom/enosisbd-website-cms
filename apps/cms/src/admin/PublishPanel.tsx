'use client'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import styles from './review.module.css'

export interface PanelItem {
  entityType: string
  id: string
  revisionId: string
  title: string
  path: string | null
  ok: boolean
  changeCount: number
  isNew: boolean
  blocking: { rule: string; message: string; path?: string }[]
  warnings: { rule: string; message: string; path?: string }[]
  affectedRoutes: string[]
}

/** First path of a new document, typed by the publisher (route patterns await the FND-03 lock, so none is derived). */
function PathSetter({ entityType, id }: { entityType: string; id: string }) {
  const router = useRouter()
  const inputId = useId()
  const [path, setPath] = useState('')
  const [error, setError] = useState('')
  async function save() {
    setError('')
    const res = await fetch(`/api/admin/v1/${entityType}/${id}/path`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path: path.trim(), reason: 'Initial path set on the publish screen' }),
    })
    if (res.ok) router.refresh()
    else setError(((await res.json().catch(() => ({}))) as { title?: string }).title ?? 'The path was not accepted.')
  }
  return (
    <div>
      <label htmlFor={inputId}>Public path (starts with /, lowercase, e.g. /company/about)</label>
      <input
        id={inputId}
        className={styles['panelInput']}
        value={path}
        onChange={(e) => {
          setPath(e.target.value)
        }}
      />
      <button type="button" disabled={path.trim() === ''} onClick={() => void save()}>
        Set path
      </button>
      {error ? <p className={styles['blocking']}>{error}</p> : null}
    </div>
  )
}

/**
 * Publish dialog (ADMN-01): choose approved documents, read the impact, give a reason, confirm. The server validates again under
 * its lock and answers 422 with the whole report if anything blocks, so this panel only helps; it never decides. A document with
 * blocking findings cannot be selected. One document can be scheduled instead of published now.
 */
export function PublishPanel({ items }: { items: PanelItem[] }) {
  const router = useRouter()
  const reasonId = useId()
  const whenId = useId()
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [reason, setReason] = useState('')
  const [when, setWhen] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const chosen = items.filter((i) => picked[i.id])
  const routes = [...new Set(chosen.flatMap((i) => [...(i.path ? [i.path] : []), ...i.affectedRoutes]))]
  const scheduling = when !== ''
  const ready = chosen.length > 0 && reason.trim() !== '' && confirmed && !busy && (!scheduling || chosen.length === 1)

  async function go() {
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch('/api/admin/v1/publish', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json', 'idempotency-key': crypto.randomUUID() },
        body: JSON.stringify({
          reason: reason.trim(),
          ...(scheduling ? { scheduledFor: new Date(when).toISOString() } : {}),
          items: chosen.map((i) => ({ entityType: i.entityType, entityId: i.id, revisionId: i.revisionId })),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { title?: string; status?: string; batchId?: string }
      if (res.ok) {
        setMessage({
          ok: true,
          text: scheduling
            ? 'Scheduled. It goes live at the chosen time (shown in your local time, stored in UTC).'
            : `Published as batch ${data.batchId ?? ''}. Caches are being refreshed.`,
        })
        setPicked({})
        setReason('')
        setWhen('')
        setConfirmed(false)
        router.refresh()
      } else {
        setMessage({ ok: false, text: `${data.title ?? 'Publishing failed'}. Nothing was published.` })
      }
    } catch {
      setMessage({ ok: false, text: 'Could not reach the server. Nothing was published.' })
    } finally {
      setBusy(false)
    }
  }

  // Stay mounted when the last item has just gone live, so the outcome message is not lost with the list.
  if (items.length === 0)
    return (
      <>
        <p>Nothing approved is waiting to be published.</p>
        {message ? (
          <p role="status" className={message.ok ? styles['success'] : styles['blocking']}>
            {message.text}
          </p>
        ) : null}
      </>
    )

  return (
    <>
      <ul className={styles['list']}>
        {items.map((i) => (
          <li key={i.id} className={styles['card']}>
            <label className={styles['pick']}>
              <input
                type="checkbox"
                checked={picked[i.id] === true}
                disabled={!i.ok}
                onChange={(e) => {
                  setPicked({ ...picked, [i.id]: e.target.checked })
                }}
              />
              {i.title}
            </label>
            <p className={styles['meta']}>
              {i.entityType.replace('_', ' ')} · {i.path ?? 'no route yet'} ·{' '}
              {i.isNew
                ? 'new, not live yet'
                : `${String(i.changeCount)} change${i.changeCount === 1 ? '' : 's'} vs live`}
            </p>
            {i.path === null ? <PathSetter entityType={i.entityType} id={i.id} /> : null}
            {i.blocking.length > 0 ? (
              <ul className={styles['findings']} aria-label="Blocking findings">
                {i.blocking.map((f, index) => (
                  <li key={`${f.rule}:${f.path ?? ''}:${String(index)}`} className={styles['blocking']}>
                    Blocks publishing: {f.message}
                  </li>
                ))}
              </ul>
            ) : null}
            {i.warnings.length > 0 ? (
              <ul className={styles['findings']} aria-label="Warnings">
                {i.warnings.map((f, index) => (
                  <li key={`${f.rule}:${f.path ?? ''}:${String(index)}`} className={styles['warning']}>
                    Warning: {f.message}
                  </li>
                ))}
              </ul>
            ) : null}
            {i.affectedRoutes.length > 0 ? (
              <p className={styles['note']}>
                Pages that link here and will be refreshed: {i.affectedRoutes.join(', ')}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <section className={styles['panel']} aria-label="Publish selected">
        <h2 className={styles['title']}>Publish {String(chosen.length)} selected</h2>
        {chosen.length > 0 ? (
          <p className={styles['note']}>
            This changes the live site at:{' '}
            {routes.length > 0 ? routes.join(', ') : 'no existing page (new routes only)'}.
          </p>
        ) : (
          <p className={styles['note']}>Select at least one document that has no blocking findings.</p>
        )}
        <label htmlFor={reasonId}>Reason (recorded in the audit log)</label>
        <textarea
          id={reasonId}
          className={styles['panelInput']}
          rows={2}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
          }}
        />
        <label htmlFor={whenId}>Or schedule one document (optional)</label>
        <input
          id={whenId}
          className={styles['panelInput']}
          type="datetime-local"
          value={when}
          onChange={(e) => {
            setWhen(e.target.value)
          }}
        />
        {scheduling && chosen.length > 1 ? (
          <p className={styles['blocking']}>A schedule takes exactly one document.</p>
        ) : null}
        <label className={styles['pick']}>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => {
              setConfirmed(e.target.checked)
            }}
          />
          I have read the impact above
        </label>
        <button type="button" disabled={!ready} onClick={() => void go()}>
          {scheduling ? 'Schedule' : 'Publish now'}
        </button>
        {message ? (
          <p role="status" className={message.ok ? styles['success'] : styles['blocking']}>
            {message.text}
          </p>
        ) : null}
      </section>
    </>
  )
}
