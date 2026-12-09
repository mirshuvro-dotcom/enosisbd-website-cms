import { randomUUID } from 'node:crypto'

/**
 * Observability baseline (OPS-01, doc 03 §6). Dependency-free and vendor-neutral: structured JSON logs with request ids and
 * PII/secret redaction, a metrics registry (Prometheus text format), pure alert rules and routing. A Sentry-class error
 * reporter is a third-party service and needs approval (AGENTS.md "ask first"), so errors go through the `ErrorReporter`
 * port, whose default writes a structured log line that an alert can match.
 */

// ── request ids ──────────────────────────────────────────────────────────────────────────────────────────────────────
const REQUEST_ID = /^[A-Za-z0-9._-]{8,64}$/

/** Accept the edge's id only when it is a harmless token (no log injection via headers); otherwise mint one. */
export function requestIdOf(headers: { get(name: string): string | null }): string {
  const given = headers.get('x-request-id')
  return given && REQUEST_ID.test(given) ? given : randomUUID()
}

// ── redaction ────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Keys whose values are never logged (AGENTS.md: no PII/secrets in logs). Matched case-insensitively, anywhere in the key. */
const SENSITIVE =
  /pass(word|wd)?|secret|token|authorization|cookie|api[-_]?key|email|phone|mobile|ssn|ip(_?hash)?$|payload_encrypted|credential|totp|mfa/i
const MAX_DEPTH = 6

export function redact(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) return '[depth]'
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1))
  if (value instanceof Error) return { name: value.name, message: value.message }
  if (typeof value === 'object' && value !== null)
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, SENSITIVE.test(k) ? '[redacted]' : redact(v, depth + 1)]),
    )
  return value
}

// ── logging ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export type LogLevel = 'debug' | 'info' | 'warn' | 'error'
const ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 }

export interface Logger {
  debug(msg: string, fields?: Record<string, unknown>): void
  info(msg: string, fields?: Record<string, unknown>): void
  warn(msg: string, fields?: Record<string, unknown>): void
  error(msg: string, fields?: Record<string, unknown>): void
  /** A logger whose lines all carry these fields (typically `requestId`). */
  child(fields: Record<string, unknown>): Logger
}

export function createLogger(opts: {
  service: string
  level?: LogLevel
  write?: (line: string) => void
  now?: () => Date
  bound?: Record<string, unknown>
}): Logger {
  const min = ORDER[opts.level ?? 'info']
  const write = opts.write ?? ((l) => process.stdout.write(`${l}\n`))
  const now = opts.now ?? (() => new Date())
  const emit = (level: LogLevel, msg: string, fields: Record<string, unknown> = {}) => {
    if (ORDER[level] < min) return
    // Fixed keys win over caller fields so a log line can never be spoofed into another service/level.
    write(
      JSON.stringify({
        ...(redact({ ...opts.bound, ...fields }) as Record<string, unknown>),
        time: now().toISOString(),
        level,
        service: opts.service,
        msg: msg.slice(0, 2000),
      }),
    )
  }
  return {
    debug: (m, f) => {
      emit('debug', m, f)
    },
    info: (m, f) => {
      emit('info', m, f)
    },
    warn: (m, f) => {
      emit('warn', m, f)
    },
    error: (m, f) => {
      emit('error', m, f)
    },
    child: (fields) => createLogger({ ...opts, bound: { ...opts.bound, ...fields } }),
  }
}

/** The error-reporting port. Swap in a vendor adapter once one is approved. */
export interface ErrorReporter {
  capture(error: unknown, context?: Record<string, unknown>): void
}
export const logErrorReporter = (log: Logger): ErrorReporter => ({
  capture(error, context) {
    log.error('unhandled error', {
      ...context,
      error: error instanceof Error ? error : String(error),
      kind: 'exception',
    })
  },
})

// ── metrics ──────────────────────────────────────────────────────────────────────────────────────────────────────────
/** The metric list of doc 03 §6. Unknown names are rejected so dashboards and alerts cannot silently drift. */
export const METRICS = {
  'publish.duration': 'gauge',
  'publish.failed': 'counter',
  'outbox.lag_seconds': 'gauge',
  'outbox.dead_count': 'gauge',
  'crm.accepted_vs_delivered': 'gauge',
  'web.snapshot_stale_seconds': 'gauge',
  'cache.revalidate_failures': 'counter',
} as const
export type MetricName = keyof typeof METRICS

export function createMetrics() {
  const values = new Map<MetricName, number>()
  return {
    inc(name: MetricName, by = 1) {
      if (METRICS[name] !== 'counter') throw new Error(`${name} is not a counter`)
      values.set(name, (values.get(name) ?? 0) + by)
    },
    set(name: MetricName, value: number) {
      if (METRICS[name] !== 'gauge') throw new Error(`${name} is not a gauge`)
      values.set(name, value)
    },
    get: (name: MetricName) => values.get(name) ?? 0,
    /** Prometheus text exposition (`.` becomes `_`). Metrics never set are omitted rather than reported as 0. */
    render(): string {
      return (
        [...values]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([n, v]) => {
            const id = `enosis_${n.replaceAll('.', '_')}`
            return `# TYPE ${id} ${METRICS[n]}\n${id} ${String(v)}`
          })
          .join('\n') + '\n'
      )
    },
  }
}

// ── alerts ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface AlertSample {
  outboxDead: number
  outboxLagSeconds: number
  /** Publish batches that failed in the evaluation window. */
  publishFailures: number
  /** HTTP responses in the window, by class. 404 and 410 are expected outcomes and are excluded from the error rate. */
  http: { total: number; serverErrors: number }
  snapshotStaleSeconds: number | null
  /** Result of the latest uptime probe; null = no probe configured. */
  uptimeOk: boolean | null
}

export interface Alert {
  rule: string
  severity: 'critical' | 'high' | 'warn'
  message: string
}

/**
 * Pure alert rules (doc 03 §6). Thresholds are PROPOSED defaults for the owner to confirm: dead-letter > 0 and outbox lag
 * > 5 min come from the doc; the others are conservative starting points.
 */
export const ALERT_THRESHOLDS = {
  outboxLagSeconds: 300,
  serverErrorRate: 0.02,
  minRequestsForRate: 50,
  snapshotStaleSeconds: 900,
} as const

export function evaluateAlerts(s: AlertSample): Alert[] {
  const out: Alert[] = []
  if (s.outboxDead > 0)
    out.push({
      rule: 'outbox.dead',
      severity: 'critical',
      message: `${String(s.outboxDead)} outbox event(s) dead-lettered`,
    })
  if (s.outboxLagSeconds > ALERT_THRESHOLDS.outboxLagSeconds)
    out.push({
      rule: 'outbox.lag',
      severity: 'high',
      message: `outbox lag ${String(s.outboxLagSeconds)}s exceeds ${String(ALERT_THRESHOLDS.outboxLagSeconds)}s`,
    })
  if (s.publishFailures > 0)
    out.push({
      rule: 'publish.failed',
      severity: 'high',
      message: `${String(s.publishFailures)} publish batch(es) failed`,
    })
  if (
    s.http.total >= ALERT_THRESHOLDS.minRequestsForRate &&
    s.http.serverErrors / s.http.total > ALERT_THRESHOLDS.serverErrorRate
  )
    out.push({
      rule: 'http.5xx',
      severity: 'high',
      message: `5xx rate ${String(Math.round((s.http.serverErrors / s.http.total) * 1000) / 10)}% over ${String(s.http.total)} requests`,
    })
  if (s.snapshotStaleSeconds !== null && s.snapshotStaleSeconds > ALERT_THRESHOLDS.snapshotStaleSeconds)
    out.push({
      rule: 'web.stale',
      severity: 'warn',
      message: `public site snapshot is ${String(s.snapshotStaleSeconds)}s stale`,
    })
  if (s.uptimeOk === false) out.push({ rule: 'uptime', severity: 'critical', message: 'uptime probe failing' })
  return out
}

export type AlertSink = (alerts: Alert[]) => Promise<void> | void

/**
 * Deliver alerts to every sink; one failing sink never stops the others. Repeats of an alert are suppressed for
 * `dedupeSeconds` per rule so a flapping check does not page repeatedly. Returns what was sent.
 */
export function createAlertRouter(
  sinks: readonly AlertSink[],
  opts: { dedupeSeconds?: number; now?: () => Date; onSinkError?: (e: unknown) => void } = {},
) {
  const lastSent = new Map<string, number>()
  const window = (opts.dedupeSeconds ?? 900) * 1000
  const now = opts.now ?? (() => new Date())
  return async (alerts: readonly Alert[]): Promise<Alert[]> => {
    const t = now().getTime()
    const fresh = alerts.filter((a) => t - (lastSent.get(a.rule) ?? -Infinity) >= window)
    if (fresh.length === 0) return []
    for (const a of fresh) lastSent.set(a.rule, t)
    await Promise.all(
      sinks.map(async (s) => {
        try {
          await s(fresh)
        } catch (e) {
          opts.onSinkError?.(e)
        }
      }),
    )
    return fresh
  }
}

/** Sink that writes one error-level structured log line per alert (always available; a log-based alert can match `kind: "alert"`). */
export const logSink =
  (log: Logger): AlertSink =>
  (alerts) => {
    for (const a of alerts) log.error(a.message, { kind: 'alert', rule: a.rule, severity: a.severity })
  }

/** Sink that POSTs alerts as JSON to a webhook (chat/pager gateway). 5 s timeout; a failure throws so the router reports it. */
export const webhookSink =
  (url: string, fetchImpl: typeof fetch = fetch): AlertSink =>
  async (alerts) => {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ alerts }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) throw new Error(`alert webhook answered ${String(res.status)}`)
  }
