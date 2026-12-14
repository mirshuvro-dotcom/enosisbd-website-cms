'use client'
import {
  Button,
  useDocumentInfo,
  useFormBackgroundProcessing,
  useFormFields,
  useFormModified,
  useFormProcessing,
} from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PRESETS, SECTIONS, humanize } from '@enosis/sections'
import styles from './composer.module.css'
import { NEXT_STEP, statusLabel } from './status'

interface Finding {
  rule: string
  message: string
  path?: string
}
interface Report {
  ok: boolean
  blocking: Finding[]
  warnings: Finding[]
}
interface PublishCheck {
  report: Report
  reviewedHash: string
  path: string | null
  routeState: string | null
  siteUrl: string
  canPublishNavigation: boolean
}
interface GuidedOptions {
  check: PublishCheck
  navigation: boolean
}
interface DocState {
  status: string
  revision: { id: string; no: number; hash: string; authorIsMe: boolean } | null
  approvals: { satisfied: boolean; missing: string[]; rejected: boolean } | null
  can: { submit: boolean; approve: boolean; requestChanges: boolean; publish: boolean; override: boolean }
}
type Pending = null | 'submit' | 'approve' | 'publish' | 'publishNow' | 'changes'

const panelId = (collection: unknown, id: unknown) => `publish-review-${String(collection)}-${String(id)}`

/** The guided review is anchored in the editor body, outside Payload's sticky document controls. */
export function GuidedPublishSlot() {
  const { id, collectionSlug } = useDocumentInfo()
  return <div id={panelId(collectionSlug, id)} />
}

const problemOf = async (res: Response, fallback: string): Promise<{ message: string; report?: Report }> => {
  const data = (await res.json().catch(() => ({}))) as {
    title?: string
    report?: Report
  }
  const why = (data.report?.blocking ?? []).slice(0, 3).map((b) => b.message)
  return {
    message: `${data.title ?? fallback}${why.length > 0 ? `: ${why.join(' ')}` : ''}`,
    ...(data.report ? { report: data.report } : {}),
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
  const saving = useFormBackgroundProcessing() || processing
  const formStatus = useFormFields(([fields]) => fields['workflowStatus']?.value)
  const router = useRouter()
  const [state, setState] = useState<DocState | null>(null)
  const [busy, setBusy] = useState<Pending>(null)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [report, setReport] = useState<{ blocking: Finding[]; warnings: Finding[] } | null>(null)
  const [reasonFor, setReasonFor] = useState<Pending>(null) // set to 'changes' while the request-changes comment box is open
  const [text, setText] = useState('')
  const [reviewHost, setReviewHost] = useState<HTMLElement | null>(null)
  const guided = reviewHost !== null
  const [publishedUrl, setPublishedUrl] = useState('')
  const templateKey = useFormFields(([fields]) => fields['templateKey']?.value)
  const template = PRESETS.find((preset) => preset.key === templateKey)
  const version = useFormFields(([fields]) => fields['versionNo']?.value)
  const base = `/api/admin/v1/${String(collectionSlug)}/${String(id)}`
  const status = state?.status ?? (typeof formStatus === 'string' ? formStatus : 'draft')
  const idle = id !== undefined && !modified && !saving && busy === null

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
  async function step(run: () => Promise<Response>, fallback: string): Promise<boolean> {
    const res = await run()
    if (res.ok) return true
    const problem = await problemOf(res, fallback)
    setError(problem.message)
    if (problem.report) setReport(problem.report)
    return false
  }

  async function act(kind: Exclude<Pending, null>, withText?: string, options?: GuidedOptions) {
    setBusy(kind)
    setError('')
    setNote('')
    try {
      const current = await fetch(`${base}/workflow-state`, { credentials: 'include' })
      const freshState = current.ok ? ((await current.json()) as DocState) : state
      const live = freshState?.status ?? status
      const reviewedHash = options?.check.reviewedHash
      let revisionHash = freshState?.revision?.hash
      if (kind === 'submit' || kind === 'publishNow') {
        if (live === 'draft') {
          const res = await post('submit-review', reviewedHash ? { reviewedHash } : undefined)
          if (!res.ok) {
            const problem = await problemOf(res, 'Could not submit.')
            setError(problem.message)
            if (problem.report) setReport(problem.report)
            return
          }
          setReport((await res.json()) as { blocking: Finding[]; warnings: Finding[] })
          if (options) {
            const updated = await fetch(`${base}/workflow-state`, { credentials: 'include' })
            revisionHash = updated.ok ? ((await updated.json()) as DocState).revision?.hash : undefined
          }
        }
      }
      if (kind === 'approve' || (kind === 'publishNow' && live !== 'approved')) {
        if (
          !(await step(
            () =>
              post(
                'approve-all',
                options ? { reviewedHash, contentHash: revisionHash, overrideReason: withText } : undefined,
              ),
            'Could not approve.',
          ))
        )
          return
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
            reason: withText || 'Published from the document screen',
            ...(reviewedHash ? { reviewedHash } : {}),
            items: [{ entityType: String(collectionSlug), entityId: String(id), revisionId: fresh.revision.id }],
          }),
        })
        if (!res.ok) {
          const problem = await problemOf(res, 'Publishing failed.')
          setError(problem.message)
          if (problem.report) setReport(problem.report)
          return
        }
        if (options?.check.path) setPublishedUrl(new URL(options.check.path, options.check.siteUrl).href)
        setNote('Published. The live page now shows this version.')
        setReviewHost(null)
        setReport(null)
        if (options?.navigation) {
          const nav = await fetch('/api/admin/v1/navigation/publish', {
            method: 'POST',
            credentials: 'include',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ reason: withText }),
          }).catch(() => null)
          if (nav?.ok) setNote('Page and navigation published.')
          else setError('The page is live. Navigation could not be published. Retry from Ready to publish.')
        }
      } else if (kind === 'approve') setNote('Approved.')
      setReasonFor(null)
      setText('')
      router.refresh()
      await load()
    } catch {
      setError('The CMS could not confirm the result. Check the workflow status before retrying.')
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
  const canPublishNow = Boolean(c?.override) && (c?.submit || c?.approve || c?.publish)

  return (
    <span className={styles['controls']}>
      <span className="enosis-status" data-status={status}>
        {statusLabel(status)}
      </span>
      {primary && !canPublishNow ? (
        <Button buttonStyle="primary" size="medium" disabled={!idle} onClick={() => void act(primary.kind)}>
          {busy === primary.kind ? 'Working…' : primary.label}
        </Button>
      ) : null}
      {modified || saving ? (
        <span role="status" className={styles['hint']}>
          {saving ? 'Saving draft…' : 'Unsaved changes. Use Save Draft to try again.'}
        </span>
      ) : null}
      {canPublishNow ? (
        <Button
          buttonStyle="primary"
          size="medium"
          disabled={!idle}
          onClick={() => {
            setError('')
            setReport(null)
            const target = document.getElementById(panelId(collectionSlug, id))
            if (!target) {
              setError('The publish panel could not open. Reload the saved editor and try again.')
              return
            }
            setReviewHost(guided ? null : target)
          }}
        >
          {guided ? 'Close review' : 'Review and publish'}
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
          {template && typeof version === 'number' && !modified && !saving ? (
            <AddTemplateSections key={version} base={base} version={version} />
          ) : null}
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
      {reviewHost && canPublishNow
        ? createPortal(
            <GuidedPublish
              key={base}
              base={base}
              idle={idle}
              version={version}
              saving={busy === 'publishNow'}
              templateLabel={template?.label}
              publishError={error}
              publishReport={report}
              onValidate={() => {
                setError('')
                setReport(null)
              }}
              onClose={() => {
                setReviewHost(null)
              }}
              onPublish={(reason, options) => void act('publishNow', reason, options)}
            />,
            reviewHost,
          )
        : null}
      {!canPublishNow ? <span className={styles['hint']}>{NEXT_STEP[status] ?? ''}</span> : null}
      {reasonFor === 'changes' ? (
        <span className={styles['reason']} role="group" aria-label="Request changes">
          <label htmlFor="wf-reason">What should the editor change?</label>
          <input
            id="wf-reason"
            value={text}
            maxLength={2000}
            onChange={(e) => {
              setText(e.target.value)
            }}
          />
          <Button
            buttonStyle="primary"
            size="small"
            disabled={busy !== null || text.trim().length < 1}
            onClick={() => void act(reasonFor, text.trim())}
          >
            Send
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
      {error && !guided ? (
        <span role="alert" className={styles['chipBad']}>
          {error}
        </span>
      ) : null}
      {note ? (
        <span role="status" className={styles['hint']}>
          {note}
          {publishedUrl ? (
            <>
              {' '}
              <a href={publishedUrl}>Open published page</a>
            </>
          ) : null}
        </span>
      ) : null}
      {report && !guided ? (
        <span role="status" className={styles['hint']}>
          Submitted. {report.blocking.length} blocking finding{report.blocking.length === 1 ? '' : 's'} (reviewers see
          them), {report.warnings.length} warning{report.warnings.length === 1 ? '' : 's'}.
        </span>
      ) : null}
    </span>
  )
}

function FindingList({ label, findings }: { label: string; findings: Finding[] }) {
  return (
    <ul className={styles['findings']} aria-label={label}>
      {findings.map((finding, index) => (
        <li key={`${finding.rule}:${String(index)}`}>
          {finding.rule === 'PUB-TPL-001'
            ? finding.message.replace(/\b[a-z]+(?:_[a-z]+)+\b/g, (type) => SECTIONS.get(type)?.label ?? humanize(type))
            : finding.message}
        </li>
      ))}
    </ul>
  )
}

function AddTemplateSections({ base, version }: { base: string; version: number }) {
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  async function add() {
    setPending(true)
    try {
      const response = await fetch(`${base}/template-reset`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ addMissing: true, versionNo: version }),
      })
      if (!response.ok) throw new Error((await problemOf(response, 'Could not add sections.')).message)
      if (((await response.json()) as { applied: boolean }).applied) window.location.reload()
      else setMessage('All template sections are already present.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not add template sections.')
    } finally {
      setPending(false)
    }
  }
  return (
    <>
      <button type="button" className={styles['btn']} disabled={pending} onClick={() => void add()}>
        Add missing template sections
      </button>
      {message ? (
        <span role="status" className={styles['hint']}>
          {message}
        </span>
      ) : null}
    </>
  )
}

function GuidedPublish({
  base,
  idle,
  version,
  saving,
  templateLabel,
  publishError,
  publishReport,
  onValidate,
  onClose,
  onPublish,
}: {
  base: string
  idle: boolean
  version: unknown
  saving: boolean
  templateLabel?: string | undefined
  publishError: string
  publishReport: { blocking: Finding[]; warnings: Finding[] } | null
  onValidate: () => void
  onClose: () => void
  onPublish: (reason: string, options: GuidedOptions) => void
}) {
  const fieldId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])
  const [result, setResult] = useState<{ check: PublishCheck; version: unknown } | null>(null)
  const [path, setPath] = useState('')
  const [reason, setReason] = useState('')
  const [navigation, setNavigation] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const check = result?.version === version ? result?.check : undefined
  const canReserve = !check?.path || check.routeState === 'reserved'
  const blockers = publishReport?.blocking ?? check?.report.blocking ?? []
  const sectionBlockers = blockers.filter((finding) => finding.rule === 'PUB-TPL-001')
  const otherBlockers = blockers.filter((finding) => finding.rule !== 'PUB-TPL-001')
  const canPublish =
    idle &&
    !pending &&
    blockers.length === 0 &&
    check?.report.ok &&
    check.path &&
    check.path === path.trim() &&
    reason.trim()

  async function validate(reserve = false) {
    onValidate()
    setPending(true)
    setError('')
    setResult(null)
    try {
      if (reserve) {
        const res = await fetch(`${base}/path`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ path: path.trim(), reason: 'Reserved from the page editor' }),
        })
        if (!res.ok) throw new Error((await problemOf(res, 'Could not reserve the public path.')).message)
      }
      const res = await fetch(`${base}/publish-check`, { credentials: 'include', cache: 'no-store' })
      if (!res.ok) throw new Error((await problemOf(res, 'Could not validate the draft.')).message)
      const data = (await res.json()) as PublishCheck
      setResult({ check: data, version })
      if (data.path) setPath(data.path)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not validate the draft.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className={styles['guided']} aria-labelledby={`${fieldId}-title`}>
      <header className={styles['guidedHeader']}>
        <div>
          <h2 id={`${fieldId}-title`} tabIndex={-1} ref={headingRef}>
            Review and publish
          </h2>
          {templateLabel ? <p className={styles['hint']}>{templateLabel}</p> : null}
        </div>
        <button type="button" className={styles['btn']} disabled={saving} onClick={onClose}>
          Close
        </button>
      </header>
      <ol className={styles['publishSteps']}>
        <li>
          <strong>Public address</strong>
          <label htmlFor={`${fieldId}-path`}>Public path</label>
          <span className={styles['publishRow']}>
            <input
              className={styles['input']}
              id={`${fieldId}-path`}
              value={path}
              placeholder="/your-page"
              maxLength={200}
              readOnly={!canReserve}
              onChange={(e) => {
                setPath(e.target.value)
              }}
            />
            {canReserve ? (
              <button
                type="button"
                className={styles['btn']}
                disabled={!idle || pending || !check || !path.trim() || path.trim() === check.path}
                onClick={() => void validate(true)}
              >
                Reserve path
              </button>
            ) : null}
          </span>
        </li>
        <li>
          <strong>Publishing checks</strong>
          <button type="button" className={styles['btn']} disabled={!idle || pending} onClick={() => void validate()}>
            {pending ? 'Checking…' : 'Validate saved draft'}
          </button>
          <span role="status" className={styles['hint']}>
            {!idle && !saving
              ? 'Save the draft to check your latest changes.'
              : check?.report.ok && blockers.length === 0
                ? 'Ready to publish'
                : blockers.length
                  ? `${String(blockers.length)} ${blockers.length === 1 ? 'issue blocks' : 'issues block'} publishing`
                  : 'Check the saved content, SEO, links and route.'}
          </span>
          {otherBlockers.length ? <FindingList label="Validation blockers" findings={otherBlockers} /> : null}
          {sectionBlockers.length ? (
            <details className={styles['sectionIssues']}>
              <summary>Page sections need attention ({sectionBlockers.length})</summary>
              <p className={styles['hint']}>
                Use Page sections to complete and enable the template sections. More → Add missing template sections
                adds any absent rows.
              </p>
              <FindingList label="Template findings" findings={sectionBlockers} />
            </details>
          ) : null}
          {check?.report.warnings.length ? (
            <FindingList label="Validation warnings" findings={check.report.warnings} />
          ) : null}
        </li>
        <li>
          <strong>Publish</strong>
          <label htmlFor={`${fieldId}-reason`}>Reason for the audit log</label>
          <input
            className={styles['input']}
            id={`${fieldId}-reason`}
            value={reason}
            maxLength={500}
            onChange={(e) => {
              setReason(e.target.value)
            }}
          />
          {check?.canPublishNavigation ? (
            <label className={styles['publishRow']}>
              <input
                type="checkbox"
                checked={navigation}
                onChange={(e) => {
                  setNavigation(e.target.checked)
                }}
              />{' '}
              Publish all saved navigation changes after this page is live
            </label>
          ) : null}
          <Button
            buttonStyle="primary"
            size="small"
            disabled={!canPublish}
            onClick={() => {
              if (check) onPublish(reason.trim(), { check, navigation })
            }}
          >
            {saving ? 'Publishing…' : 'Publish page'}
          </Button>
          {!canPublish && !saving ? (
            <p className={styles['hint']}>
              {blockers.length
                ? 'Resolve the publishing checks above before publishing.'
                : !check?.report.ok || !check.path || check.path !== path.trim()
                  ? 'Validate the saved draft and confirm its public path.'
                  : !reason.trim()
                    ? 'Enter an audit reason to enable publishing.'
                    : 'Save your changes before publishing.'}
            </p>
          ) : null}
        </li>
      </ol>
      {error || publishError ? (
        <span role="alert" className={styles['chipBad']}>
          {error || publishError}
        </span>
      ) : null}
    </section>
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
