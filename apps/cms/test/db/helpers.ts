import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig, getPayload, type CollectionConfig, type Payload } from 'payload'
import pg from 'pg'
import sharp from 'sharp'
import { ROLE_KEYS, type Role } from '../../src/access/permissions'
import { SharedBlock } from '../../src/collections/SharedBlock'
import { Users } from '../../src/collections/Users'

const admin = process.env['TEST_PG_ADMIN_URI']
if (!admin) throw new Error('TEST_PG_ADMIN_URI is required (superuser URI to the `postgres` database)')

type AuthUser = NonNullable<Parameters<Payload['create']>[0]['user']>

/**
 * Throwaway database for collection tests: Payload `push` creates the collection tables, then the REAL baseline + audit SQL
 * adds ops.audit_log (every collection audits). One user per role, all MFA-enrolled so the RBAC matrix is what is under test.
 */
export async function startTestDb(prefix: string, extra: CollectionConfig[], constraintFiles: string[] = []) {
  const dbName = `${prefix}_${randomBytes(4).toString('hex')}`
  const withDb = (db: string) => {
    const u = new URL(admin ?? '')
    u.pathname = `/${db}`
    return u.toString()
  }
  const uri = withDb(dbName)
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`create database ${dbName}`)
  await a.end()
  const c = new pg.Client({ connectionString: uri })
  await c.connect()
  await c.query('create schema cms')
  const payload = await getPayload({
    config: buildConfig({
      secret: 'a'.repeat(32),
      db: postgresAdapter({ pool: { connectionString: uri }, schemaName: 'cms', idType: 'uuid', push: true }),
      editor: lexicalEditor(),
      sharp, // image derivatives (MED-01)
      // Every page-like collection has a `sections` field whose blocks link to shared blocks.
      collections: [
        Users,
        ...extra,
        ...(extra.some((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike) &&
        !extra.includes(SharedBlock)
          ? [SharedBlock]
          : []),
      ],
      typescript: { autoGenerate: false },
    }),
  })
  const sqlDir = resolve(import.meta.dirname, '../../src/migrations/sql')
  await c.query('create schema if not exists pub; create schema if not exists ops;')
  await c.query(readFileSync(resolve(sqlDir, 'baseline.up.sql'), 'utf8'))
  await c.query(readFileSync(resolve(sqlDir, 'audit_hardening.up.sql'), 'utf8'))
  // Collection constraint migrations (ADR-008 §3) are the real SQL files, so tests prove what production runs.
  for (const f of constraintFiles) await c.query(readFileSync(resolve(sqlDir, f), 'utf8'))
  // Roles (enum value committed in its own batch before anything uses it, as in production).
  await c.query(readFileSync(resolve(sqlDir, 'roles_enum.up.sql'), 'utf8'))
  await c.query(readFileSync(resolve(sqlDir, 'roles_override.up.sql'), 'utf8'))
  await c.query(readFileSync(resolve(sqlDir, 'self_review_reason_optional.up.sql'), 'utf8'))

  const ids = {} as Record<Role, string>
  for (const role of ROLE_KEYS) {
    const u = await payload.create({
      collection: 'users',
      data: { email: `${role}@example.test`, password: 'Passw0rd!-test', roles: [role] },
    })
    ids[role] = String(u.id)
    if (role !== 'analyst') await payload.update({ collection: 'users', id: u.id, data: { mfaEnrolled: true } })
  }

  // Payload's untyped user contains `any`; confined to this test helper.
  const userById = async (id: string): Promise<AuthUser> =>
    ({ ...(await payload.findByID({ collection: 'users', id, depth: 0 })), collection: 'users' }) as AuthUser
  /** Local API options that act as `role` with access control ON. */
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const as = async (role: Role) => ({ user: await userById(ids[role]), overrideAccess: false as const })

  return {
    payload,
    ids,
    as,
    uri,
    sql: c,
    async stop() {
      // The test database is dropped with FORCE below; an idle pooled client being terminated then is expected, not a failure.
      ;(payload.db as unknown as { pool?: pg.Pool }).pool?.on('error', () => undefined)
      c.on('error', () => undefined)
      await payload.destroy()
      await (payload.db as unknown as { pool?: pg.Pool }).pool?.end().catch(() => undefined)
      await c.end()
      const d = new pg.Client({ connectionString: admin })
      await d.connect()
      await d.query(`drop database if exists ${dbName} with (force)`)
      await d.end()
    },
  }
}
