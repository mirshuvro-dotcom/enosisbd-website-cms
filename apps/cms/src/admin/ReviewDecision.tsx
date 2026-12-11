'use client'
import { useRouter } from 'next/navigation'
import { useState, type SyntheticEvent } from 'react'
import styles from './review.module.css'

type Kind = 'content' | 'seo' | 'legal'
const LABEL: Record<Kind, string> = { content: 'content and claims', seo: 'SEO', legal: 'legal' }

/**
 * Approve/reject one kind of review for the current revision. The decision is bound to `contentHash`: if the editor changed
 * the document meanwhile the server answers 409 and this form says so (it never decides on stale content). A rejection needs a
 * comment; the server enforces both rules, this form only explains them.
 */
export function ReviewDecision(props: {
  entityType: string
  id: string
  contentHash: string
  kinds: Kind[]
  needsOverride?: boolean
}) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [kind, setKind] = useState<Kind | undefined>(props.kinds[0])

  async function decide(decision: 'approved' | 'rejected', e: SyntheticEvent<HTMLButtonElement>) {
    const form = e.currentTarget.form
    const comment = (new FormData(form ?? undefined).get('comment') as string | null)?.trim() ?? ''
    if (!kind) return
    const reason = (new FormData(form ?? undefined).get('overrideReason') as string | null)?.trim() ?? ''
    if (props.needsOverride && decision === 'approved' && reason.length < 10) {
      setError('You wrote this revision. Give a reason of at least 10 characters to approve it yourself.')
      return
    }
    if (decision === 'rejected' && comment === '') {
      setError('Say what the editor should change before rejecting.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/v1/${props.entityType}/${props.id}/decisions`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          kind,
          decision,
          contentHash: props.contentHash,
          ...(comment ? { comment } : {}),
          ...(props.needsOverride && decision === 'approved' ? { overrideReason: reason } : {}),
        }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { title?: string }
        throw new Error(data.title ?? 'The decision was not recorded.')
      }
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The decision was not recorded.')
    }
    setBusy(false)
  }

  if (props.kinds.length === 0) return <p className={styles['note']}>You have no decision to make on this revision.</p>
  return (
    <form
      className={styles['form']}
      onSubmit={(e) => {
        e.preventDefault()
      }}
    >
      {props.kinds.length > 1 ? (
        <fieldset>
          <legend>Review as</legend>
          {props.kinds.map((k) => (
            <label key={k}>
              <input
                type="radio"
                name="kind"
                checked={kind === k}
                onChange={() => {
                  setKind(k)
                }}
              />{' '}
              {LABEL[k]}
            </label>
          ))}
        </fieldset>
      ) : (
        <p className={styles['note']}>Your review: {kind ? LABEL[kind] : ''}</p>
      )}
      {props.needsOverride ? (
        <>
          <label htmlFor={`o-${props.id}`}>Reason for approving your own work (recorded and audited)</label>
          <input id={`o-${props.id}`} name="overrideReason" maxLength={1000} />
        </>
      ) : null}
      <label htmlFor={`c-${props.id}`}>Comment (required to reject)</label>
      <textarea id={`c-${props.id}`} name="comment" maxLength={2000} />
      <div className={styles['actions']}>
        <button type="button" className={styles['approve']} disabled={busy} onClick={(e) => void decide('approved', e)}>
          Approve
        </button>
        <button type="button" className={styles['reject']} disabled={busy} onClick={(e) => void decide('rejected', e)}>
          Reject
        </button>
      </div>
      <div aria-live="polite">{error ? <p className={styles['error']}>{error}</p> : null}</div>
    </form>
  )
}
