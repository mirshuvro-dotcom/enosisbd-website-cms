/**
 * Publishing worker (PUB-03): delivers cache-invalidation events and runs due scheduled publishes, once per tick.
 * Usage: pnpm --filter @enosis/cms worker [--once]. Run exactly as many copies as you like: both jobs use SKIP LOCKED.
 */
import { getPayload } from 'payload'
import { loadEnv } from '@enosis/config'
import { PRESETS, SECTIONS } from '@enosis/sections'
import config from '../payload.config'
import { createAlertRouter, createLogger, createMetrics, logSink, webhookSink } from '@enosis/observability'
import { httpSender } from './outbox'
import { opsTick } from './opsTick'
import { pageSource } from './pageSource'
import type { Database } from './publish'
import { runDueSchedules } from './schedule'

const env = loadEnv(process.env)
const payload = await getPayload({ config })
const db = (payload.db as unknown as { pool: Database }).pool
const source = pageSource({
  registry: SECTIONS,
  siteUrl: env.PUBLIC_SITE_URL,
  now: () => new Date(),
  presetFor: (key) => PRESETS.find((p) => p.key === key),
})

const log = createLogger({ service: 'cms-worker' })
const metrics = createMetrics()
const route = createAlertRouter(
  [logSink(log), ...(env.ALERT_WEBHOOK_URL ? [webhookSink(env.ALERT_WEBHOOK_URL)] : [])],
  {
    onSinkError: (e) => {
      log.error('alert sink failed', { error: e instanceof Error ? e : String(e) })
    },
  },
)

async function tick(): Promise<void> {
  const now = new Date()
  const due = await runDueSchedules(db, source, {
    now,
    loadActor: async (id) => {
      const u = await payload.findByID({ collection: 'users', id, depth: 0, overrideAccess: true }).catch(() => null)
      const roles = (u as { roles?: unknown } | null)?.roles
      return u ? { id, roles: Array.isArray(roles) ? roles.map(String) : [] } : null
    },
  })
  if (due.length > 0) log.info('ran due scheduled publishes', { count: due.length })
  const r = await opsTick({
    db,
    metrics,
    log,
    route,
    now,
    ...(env.WEB_WEBHOOK_URL ? { send: httpSender(env.WEB_WEBHOOK_URL, env.WEBHOOK_SECRET) } : {}),
  })
  if (r.sent.length > 0) log.warn('alerts raised', { rules: r.sent.map((a) => a.rule) })
}

const once = process.argv.includes('--once')
do {
  await tick().catch((e: unknown) => {
    log.error('worker tick failed', { error: e instanceof Error ? e : String(e) })
  })
  if (!once) await new Promise((r) => setTimeout(r, 5_000))
} while (!once)
process.exit(0)
