'use client'
import { Button, useDocumentInfo, useFormFields, useFormModified, useFormProcessing } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import styles from './composer.module.css'
import { NEXT_STEP, statusLabel } from './status'

interface Finding {
  rule: string
  message: string
}
interface DocState {
  status: string
  revision: { id: string; no: number; hash: string; authorIsMe: boolean } | null
  approvals: { satisfied: boolean; missing: string[]; rejected: boolean } | null
  can: { submit: boolean; approve: boolean; requestChanges: boolean; publish: boolean; override: boolean }
}
type Pending = null | 'submit' | 'approve' | 'publish' | 'publishNow' | 'changes'

const problemOf = async (res: Response, fallback: string): Promise<{ message: string; overrideRequired: boolean }> => {
  const data = (await res.json().catch(() => ({}))) as {
    title?: string
    overrideRequired?: boolean
    report?: { blocking?: { message: string }[] }
  }
  const why = (data.report?.blocking ?? []).slice(0, 3).map((b) => b.message)
  return {
    message: `${data.title ?? fallback}${why.length > 0 ? `: ${why.join(' ')}` : ''}`,
    overrideRequired: data.overrideRequired === true,
  }
}

/**
 * The one place a document's workflow is driven from (replaces Payload's own Publish button, which is forbidden server-side).
 * It shows the status, the next step in plain words, and ONLY the actions this user may take right now (the server decides:
 * GET workflow-state). Administrators and Super Admins review and publish from here without switching accounts; approving
 * their own work asks for a reason, which is stored on the approval and audited. Disabled while the form has unsaved changes
 * (autosave runs every 2 s) so the reviewed revision is exactly what is on screen.
 */
export function SubmitForReviewButton() {
  const { id, collectionSlug } = useDocumentInfo()
  const modified = useFormModified()
  const processing = useFormProcessing()
  const formStatus = useFormFields(([fields]) => fields['workflowStatus']?.value)
  const router = useRouter()
  const [state, setState] = useState<DocState | null>(null)
  const [busy, setBusy] = useState<Pending>(null)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [report, setReport] = useState<{ blocking: Finding[]; warnings: Finding[] } | null>(null)
  const [reasonFor, setReasonFor] = useState<Pending>(null) // which action is waiting for an override reason / change comment
  const [text, setText] = useState('')
  const base = `/api/admin/v1/${String(collectionSlug)}/${String(id)}`
  const status = state?.status ?? (typeof formStatus === 'string' ? formStatus : 'draft')
  const idle = id !== undefined && !modified && !processing && busy === null

  const load = useCallback(async () => {
    if (id === undefined) return
    const res = await fetch(`${base}/workflow-state`, { credentials: 'include' })
    if (res.ok) setState((await res.json()) as DocState)
  }, [base, id])
  useEffect(() => {
    void load()
  }, [load, formStatus, modified])

  const post = (path: string, body?: unknown, headers: Record<string, string> = {}) =>
    fetch(`${base}/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body ?? {}),
    })

  /** Runs one step; returns false (and says why) when it failed so a chained action stops there. */
  async function step(kind: Pending, run: () => Promise<Response>, fallback: string): Promise<boolean> {
    const res = await run()
    if (res.ok) return true
    const p = await problemOf(res, fallback)
    if (p.overrideRequired) {
      setReasonFor(kind)
      setError('You wrote this revision. Approving your own work needs a reason (it is recorded and audited).')
    } else setError(p.message)
    return false
  }

  async function act(kind: Exclude<Pending, null>, withText?: string) {
    setBusy(kind)
    setError('')
    setNote('')
    try {
      const overrideReason = withText && kind !== 'changes' ? { overrideReason: withText } : {}
      const current = await fetch(`${base}/workflow-state`, { credentials: 'include' })
      const live = current.ok ? ((await current.json()) as DocState).status : status
      if (kind === 'submit' || kind === 'publishNow') {
        if (live === 'draft') {
          const res = await post('submit-review')
          if (!res.ok) {
            setError((await problemOf(res, 'Could not submit.')).message)
            return
          }
          setReport((await res.json()) as { blocking: Finding[]; warnings: Finding[] })
        }
      }
      if (kind === 'approve' || kind === 'publishNow') {
        if (!(await step(kind, () => post('approve-all', overrideReason), 'Could not approve.'))) return
      }
      if (kind === 'changes') {
        const res = await post('decisions', {
          kind: state?.can.approve ? 'content' : 'seo',
          decision: 'rejected',
          contentHash: state?.revision?.hash,
          comment: withText,
        })
        if (!res.ok) {
          setError((await problemOf(res, 'Could not request changes.')).message)
          return
        }
        setNote('Changes requested. The editor sees your comment.')
      }
      if (kind === 'publish' || kind === 'publishNow') {
        const fresh = (await (await fetch(`${base}/workflow-state`, { credentials: 'include' })).json()) as DocState
        if (!fresh.revision || fresh.status !== 'approved') {
          setError('This page is not approved yet.')
          return
        }
        const res = await fetch('/api/admin/v1/publish', {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json', 'idempotency-key': crypto.randomUUID() },
          body: JSON.stringify({
            reason: withText && kind === 'publish' ? withText : 'Published from the document screen',
            items: [{ entityType: String(collectionSlug), entityId: String(id), revisionId: fresh.revision.id }],
          }),
        })
        if (!res.ok) {
          setError(`${(await problemOf(res, 'Publishing failed')).message} Nothing was published.`)
          return
        }
        setNote('Published. The live page now shows this version.')
      } else if (kind === 'approve') setNote('Approved.')
      setReasonFor(null)
      setText('')
      router.refresh()
      await load()
    } finally {
      setBusy(null)
      void load() // always show the real state, also after a failed step
    }
  }

  const c = state?.can
  const primary: { label: string; kind: Exclude<Pending, null> } | null = c?.submit
    ? { label: 'Submit for review', kind: 'submit' }
    : c?.approve
      ? { label: 'Approve', kind: 'approve' }
      : c?.publish
        ? { label: 'Publish', kind: 'publish' }
        : null
  const canPublishNow = Boolean(c?.override) && (c?.submit || c?.approve)
  const needsReason = reasonFor === 'approve' || reasonFor === 'publishNow'

  return (
    <span className={styles['controls']}>
      <span className="enosis-status" data-status={status}>
        {statusLabel(status)}
      </span>
      {primary ? (
        <Button buttonStyle="primary" size="medium" disabled={!idle} onClick={() => void act(primary.kind)}>
          {busy === primary.kind ? 'Working…' : modified ? 'Saving…' : primary.label}
        </Button>
      ) : null}
      {canPublishNow ? (
        <Button
          buttonStyle="secondary"
          size="medium"
          disabled={!idle}
          onClick={() => void act('publishNow', text || undefined)}
        >
          {busy === 'publishNow' ? 'Publishing…' : 'Approve and publish'}
        </Button>
      ) : null}
      <details className={styles['more']}>
        <summary className={styles['moreSummary']}>More</summary>
        <div className={styles['moreMenu']}>
          {process.env.NODE_ENV === 'development' && id !== undefined && !modified && !processing ? (
            <a
              className={styles['btn']}
              href={`/api/admin/v1/site-preview/${encodeURIComponent(`${String(collectionSlug)}--${String(id)}`)}`}
              target="_blank"
              rel="noopener"
            >
              Preview website
            </a>
          ) : null}
          <PreviewLinkButton />
          {status === 'draft' ? <TemplateResetButton /> : null}
          {c?.requestChanges ? (
            <button
              type="button"
              className={styles['btn']}
              disabled={!idle}
              onClick={() => {
                setReasonFor('changes')
                setError('')
              }}
            >
              Request changes
            </button>
          ) : null}
        </div>
      </details>
      <span className={styles['hint']}>{NEXT_STEP[status] ?? ''}</span>
      {needsReason || reasonFor === 'changes' ? (
        <span
          className={styles['reason']}
          role="group"
          aria-label={reasonFor === 'changes' ? 'Request changes' : 'Override reason'}
        >
          <label htmlFor="wf-reason">
            {reasonFor === 'changes'
              ? 'What should the editor change?'
              : 'Reason for approving your own work (10+ characters)'}
          </label>
          <input
            id="wf-reason"
            value={text}
            maxLength={reasonFor === 'changes' ? 2000 : 1000}
            onChange={(e) => {
              setText(e.target.value)
            }}
          />
          <Button
            buttonStyle="primary"
            size="small"
            disabled={busy !== null || text.trim().length < (reasonFor === 'changes' ? 1 : 10)}
            onClick={() => void act(reasonFor, text.trim())}
          >
            {reasonFor === 'changes' ? 'Send' : 'Confirm override'}
          </Button>
          <Button
            buttonStyle="secondary"
            size="small"
            onClick={() => {
              setReasonFor(null)
              setText('')
              setError('')
            }}
          >
            Cancel
          </Button>
        </span>
      ) : null}
      {error ? (
        <span role="alert" className={styles['chipBad']}>
          {error}
        </span>
      ) : null}
      {note ? (
        <span role="status" className={styles['hint']}>
          {note}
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

interface ResetPlan {
  versionNo: number
  willChange: boolean
  diff: {
    added: string[]
    removed: { id: string; type: string; reason: string }[]
    moved: { id: string; type: string }[]
    enabled: { id: string; type: string }[]
  }
}

const REASON: Record<string, string> = {
  forbidden: 'not allowed in this template',
  'not-in-template': 'not part of this template',
  'too-many': 'more than the template allows',
}

/** Shows what resetting to the template would do (removals lose their content), and applies it only after confirmation (SCT-03). */
function TemplateResetButton() {
  const { id, collectionSlug } = useDocumentInfo()
  const modified = useFormModified()
  const [plan, setPlan] = useState<ResetPlan | null>(null)
  const [msg, setMsg] = useState('')
  const url = `/api/admin/v1/${String(collectionSlug)}/${String(id)}/template-reset`
  const post = (body: unknown) =>
    fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })

  async function show() {
    setMsg('')
    const res = await post({})
    if (!res.ok) {
      setPlan(null)
      setMsg(((await res.json().catch(() => ({}))) as { title?: string }).title ?? 'Could not read the template.')
      return
    }
    setPlan((await res.json()) as ResetPlan)
  }
  async function apply() {
    if (!plan) return
    const res = await post({ confirm: true, versionNo: plan.versionNo })
    if (!res.ok) {
      setMsg(((await res.json().catch(() => ({}))) as { title?: string }).title ?? 'Could not reset.')
      return
    }
    window.location.reload() // the form must load the reset sections
  }

  return (
    <span className={styles['controls']}>
      <button
        type="button"
        className={styles['btn']}
        disabled={id === undefined || modified}
        onClick={() => void show()}
      >
        Reset to template
      </button>
      {msg ? (
        <span role="alert" className={styles['chipBad']}>
          {msg}
        </span>
      ) : null}
      {plan ? (
        <span role="group" aria-label="Reset to template" className={styles['hint']}>
          {plan.willChange || plan.diff.added.length > 0 ? null : 'The page already follows its template. '}
          {plan.diff.removed.length > 0
            ? `Removes (their content is lost): ${plan.diff.removed.map((r) => `${r.type} (${REASON[r.reason] ?? r.reason})`).join(', ')}. `
            : null}
          {plan.diff.moved.length > 0 ? `Moves: ${plan.diff.moved.map((m) => m.type).join(', ')}. ` : null}
          {plan.diff.enabled.length > 0 ? `Switches on: ${plan.diff.enabled.map((m) => m.type).join(', ')}. ` : null}
          {plan.diff.added.length > 0 ? `Still to add yourself: ${plan.diff.added.join(', ')}. ` : null}
          {plan.willChange ? (
            <button type="button" className={styles['btn']} onClick={() => void apply()}>
              Apply reset
            </button>
          ) : null}{' '}
          <button
            type="button"
            className={styles['btn']}
            onClick={() => {
              setPlan(null)
            }}
          >
            Cancel
          </button>
        </span>
      ) : null}
    </span>
  )
}
