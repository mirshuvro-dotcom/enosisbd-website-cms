import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import { loadEnv } from '@enosis/config'
import { Users } from './collections/Users'
import { migrations } from './migrations'

// The only place the environment is read (AGENTS.md). Fails fast naming any invalid variable.
const env = loadEnv(process.env)

export default buildConfig({
  secret: env.PAYLOAD_SECRET,
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URI },
    schemaName: 'cms', // editorial tables live in the cms schema (db/reference-schema.sql)
    idType: 'uuid',
    push: false, // schema changes ONLY via reviewed migrations (AGENTS.md: forward-only)
    migrationDir: fileURLToPath(new URL('./migrations', import.meta.url)), // where `pnpm db create` writes
    prodMigrations: migrations, // explicit list: what `pnpm db up` applies
  }),
  editor: lexicalEditor(),
  collections: [Users],
  typescript: { autoGenerate: false },
})
