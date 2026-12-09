/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any -- test inspects redacted structures */
import { describe, expect, it } from 'vitest'
import {
  createAlertRouter,
  createLogger,
  createMetrics,
  evaluateAlerts,
  logErrorReporter,
  logSink,
  redact,
  requestIdOf,
  webhookSink,
  type Alert,
  type AlertSample,
} from '../src'

const healthy: AlertSample = {
  outboxDead: 0,
  outboxLagSeconds: 0,
  publishFailures: 0,
  http: { total: 1000, serverErrors: 0 },
  snapshotStaleSeconds: 0,
  uptimeOk: true,
}
const lines = () => {
  const out: Record<string, unknown>[] = []
  return { out, write: (l: string) => out.push(JSON.parse(l) as Record<string, unknown>) }
}

describe('request ids', () => {
  const h = (v: string | null) => ({ get: () => v })
  it('keeps a clean edge id and mints one otherwise (no log injection)', () => {
    expect(requestIdOf(h('abc-12345_X.9'))).toBe('abc-12345_X.9')
    for (const bad of [null, '', 'short', 'x'.repeat(65), 'has space 123', 'line\nbreak12345', '<script>12345'])
      expect(requestIdOf(h(bad))).toMatch(/^[0-9a-f-]{36}$/)
  })
})

describe('structured logs and redaction', () => {
  it('writes JSON lines with fixed keys that callers cannot spoof, plus bound request id', () => {
    const l = lines()
    const log = createLogger({ service: 'cms', write: l.write, now: () => new Date('2026-06-01T00:00:00Z') }).child({
      requestId: 'r1',
    })
    log.info('published', { batchSeq: 7, level: 'debug', service: 'evil' })
    expect(l.out[0]).toEqual({
      batchSeq: 7,
      requestId: 'r1',
      time: '2026-06-01T00:00:00.000Z',
      level: 'info',
      service: 'cms',
      msg: 'published',
    })
  })
  it('honours the level threshold', () => {
    const l = lines()
    const log = createLogger({ service: 'cms', level: 'warn', write: l.write })
    log.debug('d')
    log.info('i')
    log.warn('w')
    expect(l.out.map((x) => x['msg'])).toEqual(['w'])
  })
  it('redacts PII and secrets at any depth, in arrays, and serialises errors without stacks', () => {
    const r = redact({
      email: 'a@b.c',
      nested: { Password: 'x', ok: 1, list: [{ api_key: 'k', authorization: 'Bearer z', name: 'n' }] },
      previewToken: 't',
      e: new Error('boom'),
      ip_hash: 'h',
    }) as Record<string, any>
    expect(r['email']).toBe('[redacted]')
    expect(r['nested'].Password).toBe('[redacted]')
    expect(r['nested'].ok).toBe(1)
    expect(r['nested'].list[0]).toEqual({ api_key: '[redacted]', authorization: '[redacted]', name: 'n' })
    expect(r['previewToken']).toBe('[redacted]')
    expect(r['ip_hash']).toBe('[redacted]')
    expect(r['e']).toEqual({ name: 'Error', message: 'boom' })
  })
  it('the default error reporter logs a matchable exception line', () => {
    const l = lines()
    logErrorReporter(createLogger({ service: 'cms', write: l.write })).capture(new Error('db down'), {
      requestId: 'r9',
    })
    expect(l.out[0]).toMatchObject({
      level: 'error',
      kind: 'exception',
      requestId: 'r9',
      error: { message: 'db down' },
    })
  })
})

describe('metrics', () => {
  it('enforces the doc 03 §6 names and kinds, and renders Prometheus text', () => {
    const m = createMetrics()
    m.inc('publish.failed')
    m.inc('publish.failed', 2)
    m.set('outbox.lag_seconds', 12)
    expect(m.get('publish.failed')).toBe(3)
    expect(() => {
      m.set('publish.failed', 1)
    }).toThrow()
    expect(() => {
      m.inc('outbox.lag_seconds')
    }).toThrow()
    expect(() => {
      m.inc('nope' as never)
    }).toThrow()
    expect(m.render()).toBe(
      '# TYPE enosis_outbox_lag_seconds gauge\nenosis_outbox_lag_seconds 12\n# TYPE enosis_publish_failed counter\nenosis_publish_failed 3\n',
    )
  })
})

describe('alert rules', () => {
  it('a healthy sample raises nothing', () => {
    expect(evaluateAlerts(healthy)).toEqual([])
  })
  it('raises each rule from the doc', () => {
    const rules = (o: Partial<AlertSample>) => evaluateAlerts({ ...healthy, ...o }).map((a) => a.rule)
    expect(rules({ outboxDead: 1 })).toEqual(['outbox.dead'])
    expect(rules({ outboxLagSeconds: 301 })).toEqual(['outbox.lag'])
    expect(rules({ outboxLagSeconds: 300 })).toEqual([])
    expect(rules({ publishFailures: 1 })).toEqual(['publish.failed'])
    expect(rules({ snapshotStaleSeconds: 901 })).toEqual(['web.stale'])
    expect(rules({ uptimeOk: false })).toEqual(['uptime'])
    expect(rules({ uptimeOk: null, snapshotStaleSeconds: null })).toEqual([])
  })
  it('5xx rate needs volume, and 404/410 are not counted as errors by construction', () => {
    const rules = (total: number, serverErrors: number) =>
      evaluateAlerts({ ...healthy, http: { total, serverErrors } }).map((a) => a.rule)
    expect(rules(10, 10)).toEqual([]) // too few requests to judge
    expect(rules(100, 3)).toEqual(['http.5xx'])
    expect(rules(100, 2)).toEqual([])
  })
})

describe('alert routing', () => {
  const alert: Alert = { rule: 'outbox.dead', severity: 'critical', message: 'm' }
  it('delivers to every sink, isolates a failing sink, and dedupes repeats within the window', async () => {
    let t = new Date('2026-06-01T10:00:00Z')
    const got: Alert[][] = []
    const errors: unknown[] = []
    const route = createAlertRouter(
      [
        () => {
          throw new Error('pager down')
        },
        (a) => {
          got.push(a)
        },
      ],
      { dedupeSeconds: 600, now: () => t, onSinkError: (e) => errors.push(e) },
    )
    expect(await route([alert])).toEqual([alert])
    expect(got).toHaveLength(1)
    expect(errors).toHaveLength(1)
    t = new Date(t.getTime() + 599_000)
    expect(await route([alert])).toEqual([])
    t = new Date(t.getTime() + 2_000)
    expect(await route([alert])).toEqual([alert])
    expect(got).toHaveLength(2)
  })
  it('the log sink writes one matchable line per alert; the webhook sink posts JSON and fails loudly', async () => {
    const l = lines()
    await logSink(createLogger({ service: 'cms', write: l.write }))([alert])
    expect(l.out[0]).toMatchObject({ level: 'error', kind: 'alert', rule: 'outbox.dead', severity: 'critical' })
    let body = ''
    const ok = ((_u: string, init: RequestInit) => {
      body = init.body as string
      return Promise.resolve(new Response(null, { status: 204 }))
    }) as unknown as typeof fetch
    await webhookSink('https://hooks.test/x', ok)([alert])
    expect(JSON.parse(body)).toEqual({ alerts: [alert] })
    const bad = (() => Promise.resolve(new Response(null, { status: 500 }))) as unknown as typeof fetch
    await expect(webhookSink('https://hooks.test/x', bad)([alert])).rejects.toThrow('500')
  })
})
