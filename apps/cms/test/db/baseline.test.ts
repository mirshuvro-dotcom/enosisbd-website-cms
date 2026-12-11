import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { resolve } from 'node:path'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ROLE_KEYS } from '../../src/collections/Users'

const admin = process.env['TEST_PG_ADMIN_URI']
if (!admin)
  throw new Error(
    'TEST_PG_ADMIN_URI is required (a superuser connection URI to the `postgres` database). Example: postgresql://postgres@localhost:5432/postgres',
  )

const dbName = `enosis_dbtest_${randomBytes(4).toString('hex')}`
const withDb = (uri: string, db: string) => {
  const u = new URL(uri)
  u.pathname = `/${db}`
  return u.toString()
}
const testUri = withDb(admin, dbName)
const cwd = resolve(import.meta.dirname, '../..')

const runner = (command: string) =>
  spawnSync(process.execPath, ['--import', 'tsx', 'src/db/cli.ts', command], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      DATABASE_URI: testUri,
      PAYLOAD_SECRET: 'a'.repeat(32),
      PREVIEW_SECRET: 'b'.repeat(32),
      WEBHOOK_SECRET: 'c'.repeat(32),
      PUBLIC_SITE_URL: 'http://localhost:3000',
      S3_ENDPOINT: 'http://localhost:9100',
      S3_BUCKET: 'x',
      S3_ACCESS_KEY_ID: 'x',
      S3_SECRET_ACCESS_KEY: 'x',
      SMTP_HOST: 'localhost',
      SMTP_PORT: '1025',
    },
  })

const U1 = '00000000-0000-0000-0000-0000000000a1'
const E1 = '00000000-0000-0000-0000-0000000000d1'
let db = new pg.Client({ connectionString: testUri })
const rowsOf = async <T extends pg.QueryResultRow>(sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows

const rejects = async (sql: string, params: unknown[] = []) => {
  await expect(db.query(sql, params)).rejects.toBeInstanceOf(Error)
}
const tableCount = async () =>
  Number(
    (
      await rowsOf<{ c: string }>(
        `select count(*) c from information_schema.tables where table_schema in ('cms','pub','ops')`,
      )
    )[0]?.c,
  )

beforeAll(async () => {
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`create database ${dbName}`)
  await a.end()
})
afterAll(async () => {
  await db.end().catch(() => undefined)
  const a = new pg.Client({ connectionString: admin })
  await a.connect()
  await a.query(`drop database if exists ${dbName} with (force)`)
  await a.end()
})

describe('DB-01 baseline migration', () => {
  it('applies up on an empty database', async () => {
    const r = runner('up')
    expect(r.status, r.stdout + r.stderr).toBe(0)
    db = new pg.Client({ connectionString: testUri })
    await db.connect()
    expect(await tableCount()).toBeGreaterThan(15)
  })

  it('keeps the role vocabulary identical in Payload and in cms.role_key', async () => {
    const own = (await rowsOf<{ v: string }>(`select unnest(enum_range(null::cms.role_key))::text v`)).map((r) => r.v)
    const payloadEnum = (
      await rowsOf<{ v: string }>(`select unnest(enum_range(null::cms.enum_users_roles))::text v`)
    ).map((r) => r.v)
    // Postgres appends enum values, so compare as sets (order differs from ROLE_KEYS by design).
    expect([...own].sort()).toEqual([...ROLE_KEYS].sort())
    expect([...payloadEnum].sort()).toEqual([...ROLE_KEYS].sort())
  })

  it('enforces route and redirect integrity', async () => {
    await db.query(`insert into cms.users(id,email) values ($1,'pub@example.test')`, [U1])
    await db.query(
      `insert into cms.route(path,entity_type,entity_id,state) values ('/services/ai-readiness-assessment','service',$1,'live')`,
      [E1],
    )
    await rejects(
      `insert into cms.route(path,entity_type,entity_id) values ('/services/ai-readiness-assessment','service',gen_random_uuid())`,
    ) // collision
    await rejects(
      `insert into cms.route(path,entity_type,entity_id) values ('/Services/Upper','service',gen_random_uuid())`,
    )
    await rejects(
      `insert into cms.route(path,entity_type,entity_id) values ('/services/trailing/','service',gen_random_uuid())`,
    )
    await rejects(`insert into cms.route(path,entity_type,entity_id) values ('/services/second','service',$1)`, [E1]) // 2nd active route
    await db.query(
      `insert into cms.redirect(from_path,to_path,status_code,reason,approved_by) values ('/old','/services/ai-readiness-assessment',301,'slug change',$1)`,
      [U1],
    )
    await db.query(
      `insert into cms.redirect(from_path,status_code,reason,approved_by) values ('/gone',410,'retired',$1)`,
      [U1],
    )
    await rejects(
      `insert into cms.redirect(from_path,to_path,status_code,reason,approved_by) values ('/self','/self',301,'x',$1)`,
      [U1],
    )
    await rejects(
      `insert into cms.redirect(from_path,to_path,status_code,reason,approved_by) values ('/g2','/x',410,'x',$1)`,
      [U1],
    )
    await rejects(
      `insert into cms.redirect(from_path,to_path,status_code,reason,approved_by) values ('/nouser','/x',301,'x',gen_random_uuid())`,
    ) // FK to users
  })

  it('binds approvals to a revision and keeps one decision per reviewer and kind', async () => {
    const rev = await db.query<{ id: string }>(
      `insert into cms.revision(entity_type,entity_id,revision_no,content,content_hash,reviewed_fields_hash)
       values ('service',$1,1,'{}',repeat('a',64),repeat('b',64)) returning id`, // no author: the 4-eyes rule is tested in workflow.test.ts
      [E1],
    )
    const id = rev.rows[0]?.id
    expect(id).toBeTruthy()
    await db.query(
      `insert into cms.approval(revision_id,kind,decision,reviewer_id,content_hash) values ($1,'content','approved',$2,repeat('a',64))`,
      [id, U1],
    )
    await rejects(
      `insert into cms.approval(revision_id,kind,decision,reviewer_id,content_hash) values ($1,'content','rejected',$2,repeat('a',64))`,
      [id, U1],
    )
    await rejects(
      `insert into cms.revision(entity_type,entity_id,revision_no,content,content_hash,reviewed_fields_hash) values ('service',$1,1,'{}',repeat('a',64),repeat('b',64))`,
      [E1],
    )
  })

  it('makes the audit log append-only and the outbox idempotent', async () => {
    await db.query(`insert into ops.audit_log(action) values ('test')`)
    await rejects(`update ops.audit_log set action='x'`)
    await rejects(`delete from ops.audit_log`)
    await db.query(`insert into ops.outbox_event(topic,idempotency_key,payload) values ('crm.lead','sub-1','{}')`)
    await rejects(`insert into ops.outbox_event(topic,idempotency_key,payload) values ('crm.lead','sub-1','{}')`)
    await rejects(`insert into ops.outbox_event(topic,idempotency_key,payload) values ('not.a.topic','sub-2','{}')`)
  })

  it('allows exactly one current snapshot per path and per entity', async () => {
    await db.query(`insert into pub.publish_batch(status, reason) values ('committed', 'baseline test')`)
    const rev = (await rowsOf<{ id: string }>(`select id from cms.revision limit 1`))[0]?.id
    const batch = (await rowsOf<{ id: string }>(`select id from pub.publish_batch limit 1`))[0]?.id
    const ins = `insert into pub.snapshot(batch_id,entity_type,entity_id,revision_id,path,payload,content_hash) values ($1,'service',$2,$3,$4,'{}',repeat('a',64))`
    await db.query(ins, [batch, E1, rev, '/services/ai-readiness-assessment'])
    await rejects(ins, [batch, '00000000-0000-0000-0000-0000000000d2', rev, '/services/ai-readiness-assessment']) // same path
    await rejects(ins, [batch, E1, rev, '/services/other']) // same entity
  })

  it('isolates the public and intake roles (invariant 1)', async () => {
    await db.query('set role enosis_public_ro')
    expect((await rowsOf<{ c: number }>(`select count(*)::int c from pub.snapshot`))[0]?.c).toBe(1)
    await rejects(`select * from cms.revision`)
    await rejects(`select * from cms.users`)
    await rejects(`select * from ops.form_submission`)
    await rejects(
      `insert into pub.snapshot(batch_id,entity_type,entity_id,revision_id,payload,content_hash) values (gen_random_uuid(),'page',gen_random_uuid(),gen_random_uuid(),'{}',repeat('a',64))`,
    )
    await db.query('reset role')
    await db.query('set role enosis_intake')
    await db.query(`insert into ops.outbox_event(topic,idempotency_key,payload) values ('notify','intake-1','{}')`)
    await rejects(`select * from ops.outbox_event`) // INSERT-only: web cannot read PII/queue back
    await rejects(`select * from pub.snapshot`)
    await db.query('reset role')
  })

  it('rolls back completely (newest first) and re-applies cleanly', async () => {
    await db.end()
    const down = runner('reset')
    expect(down.status, down.stdout + down.stderr).toBe(0)
    db = new pg.Client({ connectionString: testUri })
    await db.connect()
    expect(await tableCount()).toBe(0)
    const up = runner('up')
    expect(up.status, up.stdout + up.stderr).toBe(0)
    expect(await tableCount()).toBeGreaterThan(15)
  })
})
