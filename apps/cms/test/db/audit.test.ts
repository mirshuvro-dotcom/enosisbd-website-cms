import { createHash, randomBytes } from 'node:crypto'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { AuthenticationError, buildConfig, getPayload, type Payload } from 'payload'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { emailHash, LOGIN_EMAIL_HASH_KEY } from '../../src/audit/auth-hooks'
import { openSecret, sealSecret, generateSecret } from '../../src/auth/totp'
import { collections } from '../../src/collections'
import { migrations } from '../../src/migrations'

const admin = process.env['TEST_PG_ADMIN_URI']
if (!admin) throw new Error('TEST_PG_ADMIN_URI is required (superuser URI to the `postgres` database)')
const dbName = `enosis_audtest_${randomBytes(4).toString('hex')}`
const uri = (() => {
  const u = new URL(admin)
  u.pathname = `/${dbName}`
  return u.toString()
})()

let payload: Payload
let db: pg.Client
const pw = 'Passw0rd!-test'
const ids: Record<string, string> = {}

interface Row {
  id: string
  actor_id: string | null
  actor_roles: string[]
  action: string
  entity_type: string | null
  entity_id: string | null
  reason: string | null
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  request_id: string | null
}
const rows = async (where = 'true', params: unknown[] = []) =>
  (
    await db.query<Row>(
      `select id, actor_id, actor_roles::text[] as actor_roles, action, entity_type, entity_id, reason, before, after, request_id from ops.audit_log where ${where} order by id`,
      params,
    )
  ).rows
const userOf = async (key: string) =>
  ({ ...(await payload.findByID({ collection: 'users', id: ids[key] ?? '', depth: 0 })), collection: 'users' }) as never

beforeAll(async () => {
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`create database ${dbName}`)
  await a.end()
  db = new pg.Client({ connectionString: uri })
  await db.connect()
  payload = await getPayload({
    config: buildConfig({
      secret: 'a'.repeat(32),
      db: postgresAdapter({
        pool: { connectionString: uri },
        schemaName: 'cms',
        idType: 'uuid',
        push: false,
        prodMigrations: migrations,
      }),
      editor: lexicalEditor(),
      collections,
      typescript: { autoGenerate: false },
    }),
  })
  await payload.db.migrate() // the REAL migrations, not push: exercises the audit table, triggers and indexes
  for (const [key, role] of [
    ['admin', 'superadmin'],
    ['editor', 'editor'],
  ] as const) {
    const u = await payload.create({
      collection: 'users',
      data: { email: `${key}@example.test`, password: pw, roles: [role] },
    })
    ids[key] = String(u.id)
    await payload.update({ collection: 'users', id: u.id, data: { mfaEnrolled: true } })
  }
})
afterAll(async () => {
  await payload.destroy()
  await (payload.db as unknown as { pool?: pg.Pool }).pool?.end().catch(() => undefined)
  await db.end()
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`drop database if exists ${dbName} with (force)`)
  await a.end()
})

describe('AUD-01 append-only', () => {
  it('rejects UPDATE, DELETE and TRUNCATE on ops.audit_log', async () => {
    expect((await rows()).length).toBeGreaterThan(0)
    await expect(db.query(`update ops.audit_log set action = 'x'`)).rejects.toThrow(/append-only/)
    await expect(db.query(`delete from ops.audit_log`)).rejects.toThrow(/append-only/)
    await expect(db.query(`truncate ops.audit_log`)).rejects.toThrow(/append-only/)
  })
})

describe('AUD-01 mutations', () => {
  it('create/update/delete write rows with actor, roles, entity, request id, and only changed fields', async () => {
    const t = await payload.create({
      collection: 'users',
      user: await userOf('admin'),
      overrideAccess: false,
      req: { headers: new Headers({ 'x-request-id': 'req-abcdef123' }) },
      data: { email: 'target@example.test', password: pw, roles: ['analyst'] },
    })
    const [created] = await rows(`action = 'users.create' and entity_id = $1`, [t.id])
    expect(created).toMatchObject({
      actor_id: ids['admin'],
      actor_roles: ['superadmin'],
      entity_type: null,
      before: null,
      request_id: 'req-abcdef123',
    })

    await payload.update({
      collection: 'users',
      id: t.id,
      user: await userOf('admin'),
      overrideAccess: false,
      data: { roles: ['editor'] },
      context: { auditReason: 'role change for rota' },
    })
    const [updated] = await rows(`action = 'users.update' and entity_id = $1`, [t.id])
    expect(updated?.before).toEqual({ roles: ['analyst'] })
    expect(updated?.after).toEqual({ roles: ['editor'] })
    expect(updated?.reason).toBe('role change for rota')
    expect(updated?.request_id).toMatch(/^[0-9a-f-]{36}$/)

    await payload.delete({ collection: 'users', id: t.id, user: await userOf('admin'), overrideAccess: false })
    const [deleted] = await rows(`action = 'users.delete' and entity_id = $1`, [t.id])
    expect(deleted).toMatchObject({ after: null, actor_id: ids['admin'] })
  })

  it('audit row and mutation are atomic: a rolled-back mutation leaves no audit row', async () => {
    const txId = await payload.db.beginTransaction()
    await payload.create({
      collection: 'users',
      req: { transactionID: txId } as never,
      data: { email: 'ghost@example.test', password: pw, roles: ['analyst'] },
    })
    await payload.db.rollbackTransaction(txId ?? '')
    expect(
      (await payload.find({ collection: 'users', where: { email: { equals: 'ghost@example.test' } } })).totalDocs,
    ).toBe(0)
    expect((await rows(`after->>'email' = 'ghost@example.test'`)).length).toBe(0)
  })

  it('never stores credentials: no password, hash, salt, session or secret value appears in any row', async () => {
    const stored = (
      await db.query<{ hash: string; salt: string }>(`select hash, salt from cms.users where id = $1`, [ids['admin']])
    ).rows[0]
    const all = JSON.stringify(await rows())
    for (const secret of [pw, stored?.hash ?? 'x', stored?.salt ?? 'x']) expect(all).not.toContain(secret)
    expect(all).toContain('[redacted]')
  })
})

describe('AUD-01 denials and authentication events', () => {
  it('an authenticated denial is audited with the capability; an anonymous one is not (no unauthenticated write amplification)', async () => {
    const before = (await rows(`action = 'access.denied'`)).length
    await expect(
      payload.create({
        collection: 'users',
        user: await userOf('editor'),
        overrideAccess: false,
        data: { email: 'x@example.test', password: pw, roles: ['analyst'] },
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.create({
        collection: 'users',
        overrideAccess: false,
        data: { email: 'y@example.test', password: pw, roles: ['analyst'] },
      }),
    ).rejects.toBeInstanceOf(Error)
    const after = await rows(`action = 'access.denied'`)
    expect(after.length).toBe(before + 1)
    expect(after.at(-1)).toMatchObject({
      actor_id: ids['editor'],
      actor_roles: ['editor'],
      after: { capability: 'users.manage', kind: 'collection' },
    })
  })

  it('successful login, wrong password (hash of the identity only), and a failed second factor are all recorded', async () => {
    await payload
      .login({ collection: 'users', data: { email: 'editor@example.test'.replace('editor', 'admin'), password: pw } })
      .catch(() => undefined)
    // admin is "enrolled" without a secret in this fixture, so that login is refused by the gate; use an unenrolled analyst for the success path
    await payload.create({
      collection: 'users',
      data: { email: 'plain@example.test', password: pw, roles: ['analyst'] },
    })
    await payload.login({ collection: 'users', data: { email: 'plain@example.test', password: pw } })
    expect((await rows(`action = 'auth.login'`)).length).toBeGreaterThanOrEqual(1)

    // Payload runs `afterError` only on its REST/GraphQL error path, never for Local API calls, so exercise the hook the way that path does.
    const t = ((k: string) => k) as never
    const req = Object.assign(new Request('http://localhost/api/users/login', { method: 'POST' }), {
      payload,
      t,
      context: { [LOGIN_EMAIL_HASH_KEY]: emailHash('plain@example.test') },
    })
    const usersCollection = collections.find((c) => c.slug === 'users')
    const afterError = usersCollection?.hooks?.afterError?.[0]
    await afterError?.({
      error: new AuthenticationError(t),
      req,
      context: req.context,
      collection: usersCollection,
    } as never)
    const failed = await rows(`action = 'auth.login_failed'`)
    expect(failed.at(-1)?.after).toEqual({ emailHash: emailHash('plain@example.test') })
    expect(failed.at(-1)?.actor_id).toBeNull()
    expect(JSON.stringify(failed)).not.toContain('plain@example.test')

    const secret = generateSecret()
    expect(openSecret(sealSecret(secret, payload.secret), payload.secret).equals(secret)).toBe(true)
    await payload.update({
      collection: 'users',
      id: ids['editor'] ?? '',
      data: { mfaSecret: sealSecret(secret, payload.secret) },
    })
    await expect(
      payload.login({
        collection: 'users',
        data: { email: 'editor@example.test', password: pw, totp: '000000' } as never,
      }),
    ).rejects.toMatchObject({ status: 401 })
    expect((await rows(`action = 'auth.mfa_failed' and actor_id = $1`, [ids['editor']])).length).toBe(1)
  })

  it('every row has a request id and a known actor shape', async () => {
    for (const r of await rows()) {
      expect(r.request_id, r.action).toBeTruthy()
      expect(Array.isArray(r.actor_roles)).toBe(true)
    }
    expect(createHash('sha256').update('x').digest('hex')).toHaveLength(64)
  })
})
