'use client'
import { useDocumentInfo, useFormFields, useFormModified, useFormProcessing } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import styles from './composer.module.css'

const LABEL: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In review',
  approved: 'Approved, waiting for the publisher',
  published: 'Published',
}

interface Finding {
  rule: string
  message: string
}

/**
 * Replaces Payload's own Publish button on page-like documents (direct publishing is forbidden server-side): an editor submits the
 * saved draft for review and sees the validation report the reviewers will see. Publishing happens on /admin/publish.
 * Disabled while the form has unsaved changes (autosave runs every 2 s) so the reviewed revision is exactly what is on screen.
 */
export function SubmitForReviewButton() {
  const { id, collectionSlug } = useDocumentInfo()
  const modified = useFormModified()
  const processing = useFormProcessing()
  const status = useFormFields(([fields]) => fields['workflowStatus']?.value)
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [report, setReport] = useState<{ blocking: Finding[]; warnings: Finding[] } | null>(null)
  const [error, setError] = useState('')
  const state = typeof status === 'string' ? status : 'draft'
  const canSubmit = state === 'draft' && id !== undefined && !modified && !processing && !busy

  async function submit() {
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/v1/${String(collectionSlug)}/${String(id)}/submit-review`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!res.ok) {
        setError(((await res.json().catch(() => ({}))) as { title?: string }).title ?? 'Could not submit.')
        return
      }
      setReport((await res.json()) as { blocking: Finding[]; warnings: Finding[] })
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className={styles['controls']}>
      <span className={styles['chip']}>{LABEL[state] ?? state}</span>
      <PreviewLinkButton />
      {state === 'draft' ? (
        <button type="button" className={styles['btn']} disabled={!canSubmit} onClick={() => void submit()}>
          {busy ? 'Submitting…' : modified ? 'Saving…' : 'Submit for review'}
        </button>
      ) : null}
      {error ? (
        <span role="alert" className={styles['chipBad']}>
          {error}
        </span>
      ) : null}
      {report ? (
        <span role="status" className={styles['hint']}>
          Submitted. {report.blocking.length} blocking finding{report.blocking.length === 1 ? '' : 's'} (reviewers see
          them), {report.warnings.length} warning{report.warnings.length === 1 ? '' : 's'}.
        </span>
      ) : null}
    </span>
  )
}

/** Preview of the saved draft through a signed link that expires in 30 minutes (PVW-01). Writes nothing. */
function PreviewLinkButton() {
  const { id, collectionSlug } = useDocumentInfo()
  const modified = useFormModified()
  const [error, setError] = useState('')
  async function open() {
    setError('')
    const res = await fetch(`/api/admin/v1/${String(collectionSlug)}/${String(id)}/preview-token`, {
      method: 'POST',
      credentials: 'include',
    })
    if (!res.ok) {
      setError('Could not create a preview link.')
      return
    }
    const { token } = (await res.json()) as { token: string }
    window.open(`/api/public/v1/preview/${encodeURIComponent(token)}`, '_blank', 'noopener')
  }
  return (
    <span className={styles['controls']}>
      <button
        type="button"
        className={styles['btn']}
        disabled={id === undefined || modified}
        onClick={() => void open()}
      >
        Preview
      </button>
      {error ? (
        <span role="alert" className={styles['chipBad']}>
          {error}
        </span>
      ) : null}
    </span>
  )
}
