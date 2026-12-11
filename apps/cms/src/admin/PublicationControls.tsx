'use client'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import { z } from 'zod'
import type { publicationRoutes } from '../publish/visibility'
import styles from './review.module.css'

type Route = Awaited<ReturnType<typeof publicationRoutes>>[number]
const problem = z.object({ title: z.string() })

export function PublicationControls({ routes, canPublishGlobals }: { routes: Route[]; canPublishGlobals: boolean }) {
  const router = useRouter()
  const reasonId = useId()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const disabled = busy || !reason.trim()
  if (!routes.length && !canPublishGlobals) return null

  async function apply(endpoint: string, label: string, data: Record<string, string> = {}) {
    if (!window.confirm(`${label}?`)) return
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(`/api/admin/v1/${endpoint}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, reason: reason.trim() }),
      })
      if (!response.ok) {
        setMessage(
          problem.safeParse(await response.json().catch(() => null)).data?.title ?? 'Publication change failed.',
        )
        return
      }
      setReason('')
      setMessage('Publication updated.')
      router.refresh()
    } catch {
      setMessage('Could not reach the CMS. Reload to check the publication state.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={styles['panel']} aria-labelledby={`${reasonId}-heading`}>
      <h2 id={`${reasonId}-heading`}>Public site controls</h2>
      <label htmlFor={reasonId}>Reason (kept in the audit log)</label>
      <input
        id={reasonId}
        className={styles['panelInput']}
        value={reason}
        maxLength={500}
        onChange={(event) => {
          setReason(event.target.value)
        }}
      />
      {canPublishGlobals && (
        <p>
          <button
            type="button"
            disabled={disabled}
            onClick={() => void apply('navigation/publish', 'Publish header and footer navigation')}
          >
            Publish navigation
          </button>{' '}
          <button
            type="button"
            disabled={disabled}
            onClick={() => void apply('site-settings/publish', 'Publish site settings')}
          >
            Publish site settings
          </button>
        </p>
      )}
      {routes.length > 0 && (
        <ul>
          {routes.map(({ path, entityType, entityId, revisionId, snapshotId, live }) => {
            const action = live ? 'withdraw' : 'restore'
            const label = live ? 'Withdraw' : 'Restore last publication'
            return (
              <li key={path}>
                <code>{path}</code> {live ? 'Live' : 'Withdrawn'}{' '}
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`${label} for ${path}`}
                  onClick={() =>
                    void apply(`${entityType}/${entityId}/publication`, `${label} for ${path}`, {
                      action,
                      revisionId,
                      snapshotId,
                    })
                  }
                >
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <p role="status">{message}</p>
    </section>
  )
}
