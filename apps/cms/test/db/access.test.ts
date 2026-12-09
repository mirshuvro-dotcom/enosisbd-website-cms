import { randomBytes } from 'node:crypto'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig, getPayload, type CollectionConfig, type Payload } from 'payload'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { allow, allowField, forbidDirectPublish, PUBLISH_CONTEXT_KEY } from '../../src/access/payload'
import { CAPABILITIES, ROLE_KEYS, type Role } from '../../src/access/permissions'
import { LOCK_MILLISECONDS, MAX_LOGIN_ATTEMPTS, SESSION_IDLE_SECONDS } from '../../src/auth/policy'
import { Users } from '../../src/collections/Users'

const admin = process.env['TEST_PG_ADMIN_URI']
if (!admin) throw new Error('TEST_PG_ADMIN_URI is required (superuser URI to the `postgres` database)')
const dbName = `enosis_acltest_${randomBytes(4).toString('hex')}`
const uri = (() => {
  const u = new URL(admin)
  u.pathname = `/${dbName}`
  return u.toString()
})()

/** Test-only probe: exercises the same helpers real collections will use. */
const Probe: CollectionConfig = {
  slug: 'probes',
  versions: { drafts: true },
  access: { read: allow('read.content'), create: allow('content.edit'), update: allow('content.edit'), delete: allow('delete.referenced') },
  hooks: { beforeChange: [forbidDirectPublish] },
  fields: [
    { name: 'title', type: 'text' },
    { name: 'canonical', type: 'text', access: { create: allowField('seo.canonical.edit'), update: allowField('seo.canonical.edit') } },
  ],
}

let payload: Payload
type AuthUser = NonNullable<Parameters<Payload['create']>[0]['user']>
const ids = {} as Record<Role, string>
const userOf = async (role: Role): Promise<AuthUser> =>
  ({ ...(await payload.findByID({ collection: 'users', id: ids[role], depth: 0 })), collection: 'users' }) as AuthUser
// Payload's untyped user type contains `any` (no generated types yet); confined to this test helper.
// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
const as = async (role: Role) => ({ user: await userOf(role), overrideAccess: false as const })

beforeAll(async () => {
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`create database ${dbName}`)
  await a.end()
  const c = new pg.Client({ connectionString: uri })
  await c.connect()
  await c.query('create schema cms')
  await c.end()
  payload = await getPayload({
    config: buildConfig({
      secret: 'a'.repeat(32),
      db: postgresAdapter({ pool: { connectionString: uri }, schemaName: 'cms', idType: 'uuid', push: true }),
      editor: lexicalEditor(),
      collections: [Users, Probe],
      typescript: { autoGenerate: false },
    }),
  })
  for (const role of ROLE_KEYS) {
    const u = await payload.create({ collection: 'users', data: { email: `${role}@example.test`, password: 'Passw0rd!-test', roles: [role] } })
    ids[role] = String(u.id)
  }
})
afterAll(async () => {
  await payload.destroy()
  await (payload.db as unknown as { pool?: pg.Pool } | undefined)?.pool?.end().catch(() => undefined)
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`drop database if exists ${dbName} with (force)`)
  await a.end()
})

describe('AUTH-02 lockout and session policy', () => {
  it('locks the account after 5 failed logins, even for the correct password; policy constants match the backlog', async () => {
    expect([SESSION_IDLE_SECONDS, MAX_LOGIN_ATTEMPTS, LOCK_MILLISECONDS]).toEqual([1800, 5, 900_000])
    const email = 'analyst@example.test'
    for (let i = 0; i < MAX_LOGIN_ATTEMPTS; i++) {
      await expect(payload.login({ collection: 'users', data: { email, password: 'wrong' } })).rejects.toBeInstanceOf(Error)
    }
    await expect(payload.login({ collection: 'users', data: { email, password: 'Passw0rd!-test' } })).rejects.toMatchObject({ status: 401 })
    const row = await payload.find({ collection: 'users', where: { email: { equals: email } }, showHiddenFields: true, limit: 1 })
    expect(new Date((row.docs[0] as unknown as { lockUntil: string }).lockUntil).getTime()).toBeGreaterThan(Date.now())
  })

  it('a successful login issues a token that expires in 30 minutes', async () => {
    const r = await payload.login({ collection: 'users', data: { email: 'publisher@example.test', password: 'Passw0rd!-test' } })
    const exp = (JSON.parse(Buffer.from((r.token ?? '').split('.')[1] ?? '', 'base64url').toString()) as { exp: number; iat: number })
    expect(exp.exp - exp.iat).toBe(SESSION_IDLE_SECONDS)
  })
})

const denied = (p: Promise<unknown>) => expect(p).rejects.toMatchObject({ status: 403 })

describe('AUTH-01 server-side RBAC (Local API, overrideAccess:false)', () => {
  it('only administrators create/delete users', async () => {
    for (const role of ROLE_KEYS) {
      const attempt = payload.create({ collection: 'users', ...(await as(role)), data: { email: `n-${role}@example.test`, password: 'Passw0rd!-test', roles: ['analyst'] } })
      if (CAPABILITIES['users.manage'].includes(role as never)) await expect(attempt).resolves.toBeTruthy()
      else await denied(attempt)
    }
  })

  it('anonymous requests are denied everywhere', async () => {
    await denied(payload.find({ collection: 'probes', overrideAccess: false }))
    await denied(payload.create({ collection: 'probes', overrideAccess: false, data: { title: 'x' } }))
  })

  it('non-admins see only themselves; admin sees all', async () => {
    const own = await payload.find({ collection: 'users', ...(await as('editor')), depth: 0 })
    expect(own.docs.map((d) => String(d.id))).toEqual([ids.editor])
    expect((await payload.find({ collection: 'users', ...(await as('administrator')), depth: 0 })).totalDocs).toBeGreaterThanOrEqual(ROLE_KEYS.length)
  })

  it('no self-escalation: an editor cannot grant themselves roles (value silently dropped)', async () => {
    await payload.update({ collection: 'users', id: ids.editor, ...(await as('editor')), data: { roles: ['administrator', 'publisher'] } })
    const after = (await payload.findByID({ collection: 'users', id: ids.editor, depth: 0 })) as unknown as { roles: string[] }
    expect(after.roles).toEqual(['editor'])
  })

  it('cannot update another user', async () => {
    const r = await payload.update({ collection: 'users', id: ids.analyst, ...(await as('editor')), data: { email: 'hijack@example.test' } }).catch((e: unknown) => e)
    expect(r).toBeInstanceOf(Error)
    expect(((await payload.findByID({ collection: 'users', id: ids.analyst, depth: 0 })) as unknown as { email: string }).email).toBe('analyst@example.test')
  })

  it('content: editor creates drafts; analyst/reviewers/publisher cannot (doc 06 matrix)', async () => {
    await expect(payload.create({ collection: 'probes', ...(await as('editor')), data: { title: 'ok' }, draft: true })).resolves.toBeTruthy()
    for (const role of ROLE_KEYS.filter((r) => r !== 'editor')) {
      await denied(payload.create({ collection: 'probes', ...(await as(role)), data: { title: 'no' }, draft: true }))
    }
  })

  it('field-level: only SEO reviewer may set canonical; others are silently dropped, not persisted', async () => {
    const editorDoc = await payload.create({ collection: 'probes', ...(await as('editor')), data: { title: 't', canonical: 'https://x.test/evil' }, draft: true })
    const stored = (await payload.findByID({ collection: 'probes', id: editorDoc.id, draft: true })) as unknown as { canonical?: string | null }
    expect(stored.canonical ?? null).toBeNull()
  })

  it('delete of referenced entity is denied for every role', async () => {
    const doc = await payload.create({ collection: 'probes', ...(await as('editor')), data: { title: 'd' }, draft: true })
    for (const role of ROLE_KEYS) await denied(payload.delete({ collection: 'probes', id: doc.id, ...(await as(role)) }))
  })

  it('native publish is blocked for every role, even Publisher; the workflow flag allows it', async () => {
    for (const role of ROLE_KEYS) {
      const attempt = payload.create({ collection: 'probes', ...(await as(role)), data: { title: 'p', _status: 'published' } })
      await expect(attempt).rejects.toBeInstanceOf(Error)
    }
    const ok = await payload.create({ collection: 'probes', data: { title: 'wf', _status: 'published' }, context: { [PUBLISH_CONTEXT_KEY]: true } })
    expect((ok as unknown as { _status: string })._status).toBe('published')
  })
})
