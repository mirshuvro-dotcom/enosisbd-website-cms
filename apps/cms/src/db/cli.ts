/**
 * Migration runner (DB-01). Wraps the same Local API methods `payload migrate*` calls, because the stock CLI stalls
 * under tsx in some environments (Lexical loader hook). Usage: pnpm db <up|down|reset|status|create <name>|create-admin>
 */
import { getPayload } from 'payload'
import { loadEnv } from '@enosis/config'
import { bootstrapAdmin } from '../auth/bootstrap'
import config from '../payload.config'

const [command, name] = process.argv.slice(2)
const payload = await getPayload({ config })
try {
  switch (command) {
    case 'up':
      await payload.db.migrate()
      break
    case 'down':
      await payload.db.migrateDown()
      break
    case 'reset': {
      // NOT payload.db.migrateReset(): in 3.95.0 it reverses an already newest-first list and rolls back OLDEST first,
      // which breaks any `down` that depends on an earlier table. migrateDown() orders correctly (newest first).
      const latest = await payload.find({ collection: 'payload-migrations', limit: 1, sort: '-batch', where: { batch: { not_equals: -1 } } })
      const batches = Number(latest.docs[0]?.batch ?? 0)
      for (let i = 0; i < batches; i++) await payload.db.migrateDown()
      break
    }
    case 'status':
      await payload.db.migrateStatus()
      break
    case 'create':
      if (!name) throw new Error('usage: pnpm db create <migration_name>')
      await payload.db.createMigration({ migrationName: name, payload, forceAcceptWarning: true })
      break
    case 'create-admin': {
      const env = loadEnv(process.env)
      if (!env.ADMIN_BOOTSTRAP_EMAIL || !env.ADMIN_BOOTSTRAP_PASSWORD) {
        throw new Error('Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD (12+ chars) for this one command, then remove them.')
      }
      const { id } = await bootstrapAdmin(payload, { email: env.ADMIN_BOOTSTRAP_EMAIL, password: env.ADMIN_BOOTSTRAP_PASSWORD })
      console.log(`Created administrator ${id}. Sign in and enrol MFA (mandatory); then remove the ADMIN_BOOTSTRAP_* variables.`)
      break
    }
    default:
      throw new Error('usage: pnpm db <up|down|reset|status|create <name>|create-admin>')
  }
} finally {
  await payload.destroy()
}
process.exit(0)
