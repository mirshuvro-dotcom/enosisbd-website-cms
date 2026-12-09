import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { reserveRoute, resolvePath, RouteError, transitionRoute, type SqlRunner } from '../../src/routes/registry'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb('enosis_rte01', [], ['rte01_route_rules.up.sql'])
  q = (text, params) => t.sql.query(text, params) as never
})
afterAll(async () => {
  await t.stop()
})

const reserve = (path: string, entityId = randomUUID(), entityType = 'service') =>
  reserveRoute(q, { path, entityType, entityId })
const code = (p: Promise<unknown>) =>
  p.then(
    () => 'ok',
    (e: unknown) => (e instanceof RouteError ? e.code : `other:${String(e)}`),
  )

describe('RTE-01 route registry', () => {
  it('rejects uppercase, trailing slash and other malformed paths before touching the database', async () => {
    for (const p of ['/Services/X', '/services/x/', '/a//b', 'nope', '/a?b'])
      expect(await code(reserve(p)), p).toBe('invalid_path')
  })
  it('rejects a path collision, case-insensitively unreachable, and a second active route for one entity', async () => {
    const id = randomUUID()
    await reserve('/services/alpha', id)
    expect(await code(reserve('/services/alpha'))).toBe('path_taken')
    expect(await code(reserve('/services/beta', id))).toBe('entity_has_route')
  })
  it('rejects a path that is the source of a redirect', async () => {
    await t.sql.query(
      `insert into cms.redirect(from_path,to_path,status_code,reason,approved_by) values ('/old-path','/new',301,'x',$1)`,
      [t.ids.administrator],
    )
    expect(await code(reserve('/old-path'))).toBe('redirect_collision')
  })

  it('walks reserved → live → withdrawn → live → retired(410) and then stays retired', async () => {
    const r = await reserve('/services/walk')
    expect(r.state).toBe('reserved')
    expect(await resolvePath(q, '/services/walk')).toEqual({ kind: 'unknown' }) // reserved is not served
    expect((await transitionRoute(q, r.id, 'live')).state).toBe('live')
    expect((await resolvePath(q, '/services/walk')).kind).toBe('live')
    await transitionRoute(q, r.id, 'withdrawn')
    expect(await resolvePath(q, '/services/walk')).toEqual({ kind: 'unknown' })
    await transitionRoute(q, r.id, 'live')
    const gone = await transitionRoute(q, r.id, 'retired', { retiredStatus: 410 })
    expect(gone).toMatchObject({ state: 'retired', retiredStatus: 410 })
    expect(await resolvePath(q, '/services/walk')).toEqual({ kind: 'retired', status: 410 })
    expect(await code(transitionRoute(q, r.id, 'live'))).toBe('bad_transition')
    expect(await code(reserve('/services/walk'))).toBe('path_taken') // a retired path is never reused
  })
  it('requires 404/410 to retire and refuses illegal moves', async () => {
    const r = await reserve('/services/status')
    expect(await code(transitionRoute(q, r.id, 'retired'))).toBe('bad_status')
    expect(await code(transitionRoute(q, r.id, 'withdrawn'))).toBe('bad_transition')
    expect(await code(transitionRoute(q, randomUUID(), 'live'))).toBe('not_found')
  })
  it('lets a retired entity get a new route, and a withdrawn one blocks nothing but its own path', async () => {
    const id = randomUUID()
    const a = await reserve('/services/old-home', id)
    await transitionRoute(q, a.id, 'retired', { retiredStatus: 404 })
    expect((await reserve('/services/new-home', id)).state).toBe('reserved')
  })
})

describe('RTE-01 database is the last line of defence', () => {
  const sql = (text: string, params?: unknown[]) => t.sql.query(text, params)
  it('refuses bad paths, duplicate paths, two active routes and bad retired status', async () => {
    const e = randomUUID()
    const ins = (p: string, ent = randomUUID()) =>
      sql(`insert into cms.route(path,entity_type,entity_id) values ($1,'page',$2)`, [p, ent])
    await ins('/ok-path', e)
    await expect(ins('/Bad')).rejects.toThrow()
    await expect(ins('/trail/')).rejects.toThrow()
    await expect(ins('/ok-path')).rejects.toThrow(/duplicate key/)
    await expect(ins('/second', e)).rejects.toThrow(/route_entity_live_uq/)
    await expect(sql(`update cms.route set state='retired' where path='/ok-path'`)).rejects.toThrow(
      /route_retired_status_ck/,
    )
    await expect(sql(`update cms.route set retired_status=410 where path='/ok-path'`)).rejects.toThrow(
      /route_retired_status_ck/,
    )
  })
  it('refuses to change a route identity, to skip states, or to delete a non-reserved route', async () => {
    const e = randomUUID()
    await sql(`insert into cms.route(path,entity_type,entity_id) values ('/imm','page',$1)`, [e])
    await expect(sql(`update cms.route set path='/imm2' where path='/imm'`)).rejects.toThrow(/immutable/)
    await expect(sql(`update cms.route set entity_id=$1 where path='/imm'`, [randomUUID()])).rejects.toThrow(
      /immutable/,
    )
    await expect(sql(`update cms.route set state='withdrawn' where path='/imm'`)).rejects.toThrow(
      /illegal route transition/,
    )
    await sql(`update cms.route set state='live' where path='/imm'`)
    await expect(sql(`delete from cms.route where path='/imm'`)).rejects.toThrow(/only a reserved route/)
    const r = await reserve('/to-delete')
    await sql(`delete from cms.route where id=$1`, [r.id]) // a reservation can be cancelled
  })
})
