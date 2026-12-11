import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig, createLocalReq, getAccessResults, getPayload, type CollectionConfig, type Payload } from 'payload'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { auditHooks } from '../../src/audit/hooks'
import { allow, allowField, forbidDirectPublish, PUBLISH_CONTEXT_KEY } from '../../src/access/payload'
import { CAPABILITIES, ROLE_KEYS, type Role } from '../../src/access/permissions'
import { LOCK_MILLISECONDS, MAX_LOGIN_ATTEMPTS, SESSION_IDLE_SECONDS } from '../../src/auth/policy'
import { base32Decode, hotp } from '../../src/auth/totp'
import { confirm, enrol, reset } from '../../src/auth/endpoints'
import { bootstrapAdmin } from '../../src/auth/bootstrap'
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
  access: {
    read: allow('read.content'),
    create: allow('content.edit'),
    update: allow('content.edit'),
    delete: allow('delete.referenced'),
  },
  hooks: { beforeChange: [forbidDirectPublish], ...auditHooks },
  fields: [
    { name: 'title', type: 'text' },
    {
      name: 'canonical',
      type: 'text',
      access: { create: allowField('seo.canonical.edit'), update: allowField('seo.canonical.edit') },
    },
  ],
}

let payload: Payload
type AuthUser = NonNullable<Parameters<Payload['create']>[0]['user']>
const ids = {} as Record<Role, string>
const userById = async (id: string): Promise<AuthUser> =>
  ({ ...(await payload.findByID({ collection: 'users', id, depth: 0 })), collection: 'users' }) as AuthUser
const userOf = (role: Role) => userById(ids[role])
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
  // `push` made the Payload tables; the audit table/enums/triggers come from the real SQL (every collection audits).
  const sqlDir = resolve(import.meta.dirname, '../../src/migrations/sql')
  const c2 = new pg.Client({ connectionString: uri })
  await c2.connect()
  await c2.query('create schema if not exists pub; create schema if not exists ops;')
  await c2.query(readFileSync(resolve(sqlDir, 'baseline.up.sql'), 'utf8'))
  await c2.query(readFileSync(resolve(sqlDir, 'audit_hardening.up.sql'), 'utf8'))
  await c2.query(readFileSync(resolve(sqlDir, 'roles_enum.up.sql'), 'utf8'))
  await c2.query(readFileSync(resolve(sqlDir, 'roles_override.up.sql'), 'utf8'))
  await c2.end()
  for (const role of ROLE_KEYS) {
    const u = await payload.create({
      collection: 'users',
      data: { email: `${role}@example.test`, password: 'Passw0rd!-test', roles: [role] },
    })
    ids[role] = String(u.id)
    if (role !== 'analyst') await payload.update({ collection: 'users', id: u.id, data: { mfaEnrolled: true } })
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
      await expect(payload.login({ collection: 'users', data: { email, password: 'wrong' } })).rejects.toBeInstanceOf(
        Error,
      )
    }
    await expect(
      payload.login({ collection: 'users', data: { email, password: 'Passw0rd!-test' } }),
    ).rejects.toMatchObject({ status: 401 })
    const row = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      showHiddenFields: true,
      limit: 1,
    })
    expect(new Date((row.docs[0] as unknown as { lockUntil: string }).lockUntil).getTime()).toBeGreaterThan(Date.now())
  })

  it('a successful login issues a token that expires in 30 minutes', async () => {
    await payload.create({
      collection: 'users',
      data: { email: 'token@example.test', password: 'Passw0rd!-test', roles: ['analyst'] },
    })
    const r = await payload.login({
      collection: 'users',
      data: { email: 'token@example.test', password: 'Passw0rd!-test' },
    })
    const exp = JSON.parse(Buffer.from((r.token ?? '').split('.')[1] ?? '', 'base64url').toString()) as {
      exp: number
      iat: number
    }
    expect(exp.exp - exp.iat).toBe(SESSION_IDLE_SECONDS)
  })
})

const denied = (p: Promise<unknown>) => expect(p).rejects.toMatchObject({ status: 403 })

describe('AUTH-01 server-side RBAC (Local API, overrideAccess:false)', () => {
  it('only administrators create/delete users', async () => {
    for (const role of ROLE_KEYS) {
      const attempt = payload.create({
        collection: 'users',
        ...(await as(role)),
        data: { email: `n-${role}@example.test`, password: 'Passw0rd!-test', roles: ['analyst'] },
      })
      if (CAPABILITIES['users.manage'].includes(role as never)) await expect(attempt).resolves.toBeTruthy()
      else await denied(attempt)
    }
  })

  it('Administrator (content/publishing authority) cannot manage users or grant roles; only Super Admin can', async () => {
    await denied(
      payload.create({
        collection: 'users',
        ...(await as('administrator')),
        data: { email: 'n-admin-made@example.test', password: 'Passw0rd!-test', roles: ['superadmin'] },
      }),
    )
    await payload.update({
      collection: 'users',
      id: ids.administrator,
      ...(await as('administrator')),
      data: { roles: ['superadmin'] },
    })
    const after = (await payload.findByID({ collection: 'users', id: ids.administrator, depth: 0 })) as unknown as {
      roles: string[]
    }
    expect(after.roles).toEqual(['administrator'])
  })

  it('anonymous requests are denied everywhere', async () => {
    await denied(payload.find({ collection: 'probes', overrideAccess: false }))
    await denied(payload.create({ collection: 'probes', overrideAccess: false, data: { title: 'x' } }))
  })

  it('non-admins see only themselves; admin sees all', async () => {
    const own = await payload.find({ collection: 'users', ...(await as('editor')), depth: 0 })
    expect(own.docs.map((d) => String(d.id))).toEqual([ids.editor])
    expect(
      (await payload.find({ collection: 'users', ...(await as('superadmin')), depth: 0 })).totalDocs,
    ).toBeGreaterThanOrEqual(ROLE_KEYS.length)
  })

  it('no self-escalation: an editor cannot grant themselves roles (value silently dropped)', async () => {
    await payload.update({
      collection: 'users',
      id: ids.editor,
      ...(await as('editor')),
      data: { roles: ['administrator', 'publisher'] },
    })
    const after = (await payload.findByID({ collection: 'users', id: ids.editor, depth: 0 })) as unknown as {
      roles: string[]
    }
    expect(after.roles).toEqual(['editor'])
  })

  it('cannot update another user', async () => {
    const r = await payload
      .update({ collection: 'users', id: ids.analyst, ...(await as('editor')), data: { email: 'hijack@example.test' } })
      .catch((e: unknown) => e)
    expect(r).toBeInstanceOf(Error)
    expect(
      ((await payload.findByID({ collection: 'users', id: ids.analyst, depth: 0 })) as unknown as { email: string })
        .email,
    ).toBe('analyst@example.test')
  })

  it('content: editor, Administrator and Super Admin create drafts; analyst/reviewers/publisher cannot (doc 06 matrix)', async () => {
    const mayEdit = ['editor', 'administrator', 'superadmin']
    for (const role of mayEdit)
      await expect(
        payload.create({ collection: 'probes', ...(await as(role as never)), data: { title: 'ok' }, draft: true }),
      ).resolves.toBeTruthy()
    for (const role of ROLE_KEYS.filter((r) => !mayEdit.includes(r))) {
      await denied(payload.create({ collection: 'probes', ...(await as(role)), data: { title: 'no' }, draft: true }))
    }
  })

  it('reports denied field permissions without auditing the schema scan, and audits a denied write', async () => {
    const editor = await as('editor')
    const db = new pg.Client({ connectionString: uri })
    await db.connect()
    try {
      const count = async () => {
        const result = await db.query<{ count: number }>(
          `select count(*)::int as count from ops.audit_log
           where actor_id = $1 and action = 'access.denied' and "after"->>'capability' = 'seo.canonical.edit'`,
          [ids.editor],
        )
        return result.rows[0]?.count
      }
      const before = await count()
      const req = await createLocalReq(editor, payload)
      const permissions = await getAccessResults({ req })
      expect(permissions).toHaveProperty('collections.probes.create', true)
      expect(permissions).not.toHaveProperty('collections.probes.fields.canonical.create')
      expect(await count()).toBe(before)

      const draft = await payload.create({
        collection: 'probes',
        ...editor,
        data: { title: 'Permission scan regression', canonical: 'https://example.test/unauthorized' },
        draft: true,
      })
      expect(draft['canonical']).toBeFalsy()
      expect(await count()).toBeGreaterThan(before ?? 0)
    } finally {
      await db.end()
    }
  })

  it('field-level: only SEO reviewer may set canonical; others are silently dropped, not persisted', async () => {
    const editorDoc = await payload.create({
      collection: 'probes',
      ...(await as('editor')),
      data: { title: 't', canonical: 'https://x.test/evil' },
      draft: true,
    })
    const stored = (await payload.findByID({ collection: 'probes', id: editorDoc.id, draft: true })) as unknown as {
      canonical?: string | null
    }
    expect(stored.canonical ?? null).toBeNull()
  })

  it('delete of referenced entity is denied for every role', async () => {
    const doc = await payload.create({
      collection: 'probes',
      ...(await as('editor')),
      data: { title: 'd' },
      draft: true,
    })
    for (const role of ROLE_KEYS)
      await denied(payload.delete({ collection: 'probes', id: doc.id, ...(await as(role)) }))
  })

  it('native publish is blocked for every role, even Publisher; the workflow flag allows it', async () => {
    for (const role of ROLE_KEYS) {
      const attempt = payload.create({
        collection: 'probes',
        ...(await as(role)),
        data: { title: 'p', _status: 'published' },
      })
      await expect(attempt).rejects.toBeInstanceOf(Error)
    }
    const ok = await payload.create({
      collection: 'probes',
      data: { title: 'wf', _status: 'published' },
      context: { [PUBLISH_CONTEXT_KEY]: true },
    })
    expect((ok as unknown as { _status: string })._status).toBe('published')
  })
})

describe('AUTH-02 MFA enrolment and login enforcement', () => {
  const pw = 'Passw0rd!-test'
  const mk = async (email: string, roles: Role[]) =>
    payload.create({ collection: 'users', data: { email, password: pw, roles } })
  const step = () => Math.floor(Date.now() / 1000 / 30)
  const call = async (endpoint: typeof enrol, user: unknown, body: object = {}, routeParams: object = {}) => {
    const req = Object.assign(
      new Request('http://localhost/api/users/mfa', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      { user, payload, routeParams },
    )
    return endpoint.handler(req as never) as Promise<Response>
  }
  const login = (email: string, totp?: string) =>
    payload.login({ collection: 'users', data: { email, password: pw, ...(totp ? { totp } : {}) } })
  const stored = async (id: string) =>
    (await payload.findByID({ collection: 'users', id, depth: 0, showHiddenFields: true })) as unknown as Record<
      string,
      unknown
    >

  let secret: Buffer = Buffer.alloc(0)
  let editorId = ''
  const E = 'mfa-editor@example.test'

  it('an unenrolled editor can sign in with a password but is powerless (no capabilities) until enrolled', async () => {
    const u = await mk(E, ['editor'])
    editorId = String(u.id)
    const session = await login(E)
    expect(session.token).toBeTruthy()
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's untyped user contains `any`; test-only
    const user = await userById(editorId)
    await denied(
      payload.create({ collection: 'probes', user, overrideAccess: false, data: { title: 'x' }, draft: true }),
    )
  })

  it('enrol returns a secret; a wrong confirmation code is refused and changes nothing', async () => {
    const user = await payload.findByID({ collection: 'users', id: editorId, depth: 0 })
    const res = await call(enrol, user)
    expect(res.status).toBe(200)
    const body = (await res.json()) as { secret: string; otpauthUri: string }
    secret = base32Decode(body.secret)
    expect(body.otpauthUri).toContain('otpauth://totp/')
    const bad = await call(confirm, user, { code: '000000' === hotp(secret, step()) ? '111111' : '000000' })
    expect(bad.status).toBe(400)
    expect((await stored(editorId))['mfaEnrolled']).toBe(false)
    expect(await call(enrol, null).then((r) => r.status)).toBe(401)
  })

  it('the sealed secret is never stored in clear and is never readable through the API', async () => {
    const row = await stored(editorId)
    expect(String(row['mfaPendingSecret'])).not.toContain(body32())
    const api = (await payload.findByID({
      collection: 'users',
      id: editorId,
      depth: 0,
      overrideAccess: false,
      user: await userOf('superadmin'),
    })) as unknown as Record<string, unknown>
    for (const k of ['mfaSecret', 'mfaPendingSecret', 'mfaLastCounter', 'mfaFailedAttempts', 'mfaLockUntil'])
      expect(api[k], k).toBeUndefined()
  })
  const body32 = () => Buffer.from(secret).toString('base64url')

  it('confirm with a valid code enrols; the editor now has the editor capabilities', async () => {
    const user = await payload.findByID({ collection: 'users', id: editorId, depth: 0 })
    const ok = await call(confirm, user, { code: hotp(secret, step()) })
    expect(ok.status).toBe(200)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's untyped user contains `any`; test-only
    const fresh = await userById(editorId)
    await expect(
      payload.create({ collection: 'probes', user: fresh, overrideAccess: false, data: { title: 'x' }, draft: true }),
    ).resolves.toBeTruthy()
  })

  it('login now requires the code: none, wrong, and the already-used code are all refused with the generic error', async () => {
    await expect(login(E)).rejects.toMatchObject({
      status: 401,
      message: 'The email or password provided is incorrect.',
    })
    await expect(login(E, '123456')).rejects.toMatchObject({ status: 401 })
    await expect(login(E, hotp(secret, step()))).rejects.toMatchObject({ status: 401 }) // replay of the enrolment code
  })

  it('a fresh code logs in once; replaying it is refused (also under parallel attempts)', async () => {
    const code = hotp(secret, step() + 1)
    const results = await Promise.allSettled([login(E, code), login(E, code), login(E, code)])
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
  })

  it('5 wrong codes lock the second factor for 15 minutes even if the next code is right', async () => {
    for (let i = 0; i < MAX_LOGIN_ATTEMPTS; i++) await expect(login(E, '000001')).rejects.toBeInstanceOf(Error)
    await expect(login(E, hotp(secret, step() + 1))).rejects.toMatchObject({ status: 401 })
    const lock = new Date(String((await stored(editorId))['mfaLockUntil'])).getTime()
    expect(lock - Date.now()).toBeGreaterThan(14 * 60_000)
  })

  it('password reset by email is disabled (it would mint a session around the gate)', async () => {
    await expect(
      payload.forgotPassword({ collection: 'users', data: { email: E }, disableEmail: true }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.resetPassword({
        collection: 'users',
        data: { token: 'x', password: 'N3w-Passw0rd!' },
        overrideAccess: true,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('MFA state cannot be set through the API, not even by an administrator', async () => {
    const t = await mk('mfa-target@example.test', ['editor'])
    await payload.update({ collection: 'users', id: t.id, ...(await as('superadmin')), data: { mfaEnrolled: true } })
    expect((await stored(String(t.id)))['mfaEnrolled']).toBe(false)
  })

  it("only an enrolled administrator can reset another user's MFA; the target must then re-enrol", async () => {
    const target = await payload.findByID({ collection: 'users', id: editorId, depth: 0 })
    const editorUser = await payload.findByID({ collection: 'users', id: ids.editor, depth: 0 })
    expect((await call(reset, editorUser, {}, { id: editorId })).status).toBe(403)
    expect((await stored(editorId))['mfaEnrolled']).toBe(true)
    const adminUser = await payload.findByID({ collection: 'users', id: ids.superadmin, depth: 0 })
    expect((await call(reset, adminUser, {}, { id: String(target.id) })).status).toBe(200)
    const row = await stored(editorId)
    expect([row['mfaEnrolled'], row['mfaSecret'], row['mfaLockUntil']]).toEqual([false, null, null])
  })
})

describe('AUTH-02 session invalidation on MFA reset', () => {
  it("an MFA reset ends the target user's existing sessions immediately", async () => {
    const email = 'sess-target@example.test'
    const t = await payload.create({
      collection: 'users',
      data: { email, password: 'Passw0rd!-test', roles: ['analyst'] },
    })
    const { token } = await payload.login({ collection: 'users', data: { email, password: 'Passw0rd!-test' } })
    const headers = new Headers({ authorization: `JWT ${token ?? ''}` })
    expect((await payload.auth({ headers })).user?.email).toBe(email)
    const req = Object.assign(
      new Request('http://localhost/x', {
        method: 'POST',
        body: '{}',
        headers: { 'content-type': 'application/json' },
      }),
      {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Payload's untyped user contains `any`; test-only
        user: await userOf('superadmin'),
        payload,
        routeParams: { id: String(t.id) },
      },
    )
    expect((await (reset.handler(req as never) as Promise<Response>)).status).toBe(200)
    expect((await payload.auth({ headers })).user).toBeNull()
  })
})

describe('AUTH-02 first-administrator bootstrap (runs last: removes existing administrators)', () => {
  it('refuses while an administrator exists (cannot be reused for escalation)', async () => {
    await expect(
      bootstrapAdmin(payload, { email: 'second@example.test', password: 'Long-enough-pass-1' }),
    ).rejects.toThrow(/already exists/)
  })

  it('on a system with no administrator: rejects short passwords, creates one un-enrolled admin, then locks itself', async () => {
    await payload.delete({
      collection: 'users',
      where: { or: [{ roles: { contains: 'administrator' } }, { roles: { contains: 'superadmin' } }] },
    })
    await expect(bootstrapAdmin(payload, { email: 'first@example.test', password: 'short' })).rejects.toThrow(
      /12 characters/,
    )
    const { id } = await bootstrapAdmin(payload, { email: 'first@example.test', password: 'Long-enough-pass-1' })
    const row = (await payload.findByID({ collection: 'users', id, depth: 0 })) as unknown as {
      roles: string[]
      mfaEnrolled: boolean
    }
    expect(row.roles).toEqual(['superadmin'])
    expect(row.mfaEnrolled).toBe(false) // powerless until MFA enrolment
    await expect(
      bootstrapAdmin(payload, { email: 'again@example.test', password: 'Long-enough-pass-1' }),
    ).rejects.toThrow(/already exists/)
  })
})
