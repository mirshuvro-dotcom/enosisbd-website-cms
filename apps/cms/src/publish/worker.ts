/**
 * Publishing worker (PUB-03): delivers cache-invalidation events and runs due scheduled publishes, once per tick.
 * Usage: pnpm --filter @enosis/cms worker [--once]. Run exactly as many copies as you like: both jobs use SKIP LOCKED.
 */
import { getPayload } from 'payload'
import { loadEnv } from '@enosis/config'
import { PRESETS, SECTIONS } from '@enosis/sections'
import config from '../payload.config'
import { checkAlerts, deliverDue, httpSender, outboxStats, reconcileMissing } from './outbox'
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
  if (due.length > 0) payload.logger.info({ scheduled: due.length }, 'ran due scheduled publishes')
  if (env.WEB_WEBHOOK_URL) {
    const r = await deliverDue(db, {
      send: httpSender(env.WEB_WEBHOOK_URL, env.WEBHOOK_SECRET),
      onDead: (id, error) => {
        payload.logger.error({ eventId: id, error }, 'cache invalidation dead-lettered')
      },
    })
    if (r.delivered + r.retried + r.dead.length > 0) payload.logger.info(r, 'cache invalidation tick')
  }
  const c = await db.connect()
  try {
    const q = (text: string, params?: unknown[]) => c.query(text, params)
    await reconcileMissing(q)
    for (const a of checkAlerts(await outboxStats(q))) {
      payload.logger.error(a)
    }
  } finally {
    c.release()
  }
}

const once = process.argv.includes('--once')
do {
  await tick().catch((e: unknown) => {
    payload.logger.error({ err: e }, 'worker tick failed')
  })
  if (!once) await new Promise((r) => setTimeout(r, 5_000))
} while (!once)
process.exit(0)
