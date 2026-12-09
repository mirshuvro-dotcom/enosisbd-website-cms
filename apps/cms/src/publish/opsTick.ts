import { evaluateAlerts, type Alert, type Logger, type createMetrics } from '@enosis/observability'
import { deliverDue, outboxStats, reconcileMissing, type Sender } from './outbox'
import type { Database } from './publish'

/**
 * One operations pass (OPS-01 + PUB-03): deliver cache invalidations, reconcile, refresh the doc 03 §6 metrics, evaluate the
 * alert rules and route what fired. Split from the worker loop so a drill can run it against a simulated clock.
 */
interface OpsDeps {
  db: Database
  /** Omit when no receiver is configured: events then stay queued (and lag/dead alerts still fire). */
  send?: Sender
  metrics: ReturnType<typeof createMetrics>
  log: Logger
  route: (alerts: readonly Alert[]) => Promise<Alert[]>
  now?: Date
}

const FAILURE_WINDOW_MS = 15 * 60 * 1000

export async function opsTick(d: OpsDeps): Promise<{ alerts: Alert[]; sent: Alert[] }> {
  const now = d.now ?? new Date()
  if (d.send) {
    const r = await deliverDue(d.db, {
      send: d.send,
      now,
      onDead: (id, error) => {
        d.log.error('cache invalidation dead-lettered', { eventId: id, error })
      },
    })
    if (r.retried > 0) d.metrics.inc('cache.revalidate_failures', r.retried + r.dead.length)
    else if (r.dead.length > 0) d.metrics.inc('cache.revalidate_failures', r.dead.length)
  }
  const c = await d.db.connect()
  try {
    const q = (text: string, params?: unknown[]) => c.query(text, params)
    await reconcileMissing(q)
    const stats = await outboxStats(q, now)
    const failed = (
      await q(`select count(*)::int as n from pub.publish_batch where status = 'failed' and created_at > $1`, [
        new Date(now.getTime() - FAILURE_WINDOW_MS),
      ])
    ).rows[0]
    const publishFailures = Number(failed?.['n'] ?? 0)
    d.metrics.set('outbox.lag_seconds', stats.lagSeconds)
    d.metrics.set('outbox.dead_count', stats.dead)
    const alerts = evaluateAlerts({
      outboxDead: stats.dead,
      outboxLagSeconds: stats.lagSeconds,
      publishFailures,
      http: { total: 0, serverErrors: 0 },
      snapshotStaleSeconds: null,
      uptimeOk: null,
    })
    return { alerts, sent: await d.route(alerts) }
  } finally {
    c.release()
  }
}
