/**
 * Migration runner (DB-01). Wraps the same Local API methods `payload migrate*` calls, because the stock CLI stalls
 * under tsx in some environments (Lexical loader hook). Usage: pnpm db <up|down|reset|status|create <name>|create-admin>
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { generateImportMap, getPayload } from 'payload'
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
      const latest = await payload.find({
        collection: 'payload-migrations',
        limit: 1,
        sort: '-batch',
        where: { batch: { not_equals: -1 } },
      })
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
      {
        // Payload emits `import { MigrateUpArgs, MigrateDownArgs, sql }` (types as values); that breaks under vitest/esbuild. Make them type imports.
        const dir = fileURLToPath(new URL('../migrations/', import.meta.url))
        const newest = readdirSync(dir)
          .filter((f) => /^\d{8}_\d{6}_.+\.ts$/.test(f))
          .sort()
          .at(-1)
        if (newest) {
          const file = dir + newest
          writeFileSync(
            file,
            readFileSync(file, 'utf8').replace(
              /import \{ MigrateUpArgs, MigrateDownArgs, sql \}/,
              'import { type MigrateUpArgs, type MigrateDownArgs, sql }',
            ),
          )
        }
      }
      break
    case 'importmap':
      // Regenerates src/app/(payload)/admin/importMap.js (custom admin components). The stock `payload generate:importmap` stalls here like the other CLI commands.
      await generateImportMap(payload.config, { log: true, force: true })
      break
    case 'create-admin': {
      const env = loadEnv(process.env)
      if (!env.ADMIN_BOOTSTRAP_EMAIL || !env.ADMIN_BOOTSTRAP_PASSWORD) {
        throw new Error(
          'Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD (12+ chars) for this one command, then remove them.',
        )
      }
      const { id } = await bootstrapAdmin(payload, {
        email: env.ADMIN_BOOTSTRAP_EMAIL,
        password: env.ADMIN_BOOTSTRAP_PASSWORD,
      })
      console.log(
        `Created administrator ${id}. Sign in and enrol MFA (mandatory); then remove the ADMIN_BOOTSTRAP_* variables.`,
      )
      break
    }
    default:
      throw new Error('usage: pnpm db <up|down|reset|status|create <name>|create-admin>')
  }
} finally {
  await payload.destroy()
}
process.exit(0)
