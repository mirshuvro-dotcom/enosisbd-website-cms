import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  activateRedirects,
  dryRunRedirects,
  proposeRedirects,
  rejectRedirects,
  RedirectError,
} from '../../src/routes/redirects'
import { reserveRoute, resolvePath, transitionRoute, type SqlRunner } from '../../src/routes/registry'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let pool: pg.Pool
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb(
    'enosis_rte03',
    [],
    ['wfl01_revisions.up.sql', 'rte01_route_rules.up.sql', 'pub02_publish.up.sql', 'rte03_redirect_draft.up.sql'],
  )
  pool = new pg.Pool({ connectionString: t.uri })
  q = (text, params) => pool.query(text, params) as never
  for (const p of ['/services/ai', '/about']) {
    const r = await reserveRoute(q, { path: p, entityType: 'page', entityId: randomUUID() })
    await transitionRoute(q, r.id, 'live')
  }
})
afterAll(async () => {
  await pool.end()
  await t.stop()
})

const seo = () => ({ id: t.ids.seo_reviewer, roles: ['seo_reviewer'] })
const pubr = () => ({ id: t.ids.publisher, roles: ['publisher'] })
const H = 'from,to,status,reason\n'
let n = 0
const file = (rows: string[]) => H + rows.join('\n') + '\n'
const uniq = () => `/legacy/${String(++n)}`

describe('RTE-03 redirect manager', () => {
  it('dry-run reports line-numbered issues and writes nothing', async () => {
    const r = await dryRunRedirects(
      q,
      seo(),
      file([`${uniq()},/about,301,ok`, '/a,https://evil.test,301,x', '/b,/nope,301,x']),
    )
    expect(r.ok).toBe(false)
    expect(r.issues.map((i) => `${String(i.line)}:${i.code}`)).toEqual(['3:bad_target', '4:target_not_live'])
    expect((await q('select 1 from cms.redirect_draft')).rows).toHaveLength(0)
  })

  it('analyst and editor cannot even dry-run', async () => {
    await expect(
      dryRunRedirects(q, { id: t.ids.editor, roles: ['editor'] }, file(['/x,/about,301,r'])),
    ).rejects.toMatchObject({ code: 'forbidden' })
  })

  it('propose (SEO reviewer) then activate (a different publisher): old → 301 → new', async () => {
    const from = uniq()
    const { ids } = await proposeRedirects(pool, seo(), file([`${from},/services/ai,301,Legacy URL`]))
    expect(await resolvePath(q, from)).toEqual({ kind: 'unknown' }) // not live until activated
    const res = await activateRedirects(pool, pubr(), ids)
    expect(res.activated).toBe(1)
    expect(await resolvePath(q, from)).toEqual({ kind: 'redirect', to: '/services/ai', status: 301 })
    const row = (await q('select approved_by from cms.redirect where from_path=$1', [from])).rows[0]
    expect(row?.['approved_by']).toBe(t.ids.publisher)
    const ev = (await q(`select payload from ops.outbox_event where idempotency_key=$1`, [`redirect:${ids[0] ?? ''}`]))
      .rows[0]
    expect((ev?.['payload'] as { tags: string[] }).tags).toContain(`page:${from}`)
  })

  it('a 410 row activates as gone', async () => {
    const from = uniq()
    const { ids } = await proposeRedirects(pool, seo(), file([`${from},,410,Retired page`]))
    await activateRedirects(pool, pubr(), ids)
    expect(await resolvePath(q, from)).toEqual({ kind: 'retired', status: 410 })
  })

  it('an invalid file saves nothing (all or nothing)', async () => {
    await expect(proposeRedirects(pool, seo(), file([`${uniq()},/about,301,ok`, '/c,/c,301,x']))).rejects.toMatchObject(
      { code: 'invalid' },
    )
    const before = (await q('select count(*)::int as c from cms.redirect_draft')).rows[0]?.['c']
    await expect(proposeRedirects(pool, seo(), file(['/c,/c,301,x']))).rejects.toBeInstanceOf(RedirectError)
    expect((await q('select count(*)::int as c from cms.redirect_draft')).rows[0]?.['c']).toBe(before)
  })

  it('only the SEO reviewer proposes; only the publisher activates; nobody activates their own', async () => {
    const f = file([`${uniq()},/about,301,r`])
    await expect(proposeRedirects(pool, pubr(), f)).rejects.toMatchObject({ code: 'forbidden' })
    const { ids } = await proposeRedirects(pool, seo(), f)
    await expect(activateRedirects(pool, seo(), ids)).rejects.toMatchObject({ code: 'forbidden' })
    // a user holding BOTH roles still cannot activate what they proposed
    const both = { id: t.ids.seo_reviewer, roles: ['seo_reviewer', 'publisher'] }
    await expect(activateRedirects(pool, both, ids)).rejects.toMatchObject({ code: 'four_eyes' })
    expect((await q('select state from cms.redirect_draft where id=$1', [ids[0]])).rows[0]?.['state']).toBe('pending')
  })

  it('the database also enforces four-eyes on a decided proposal', async () => {
    const { ids } = await proposeRedirects(pool, seo(), file([`${uniq()},/about,301,r`]))
    await expect(
      q(`update cms.redirect_draft set state='activated', decided_by=created_by, decided_at=now() where id=$1`, [
        ids[0],
      ]),
    ).rejects.toThrow(/four_eyes/)
  })

  it('activation re-validates: a proposal that became a chain is refused with its line', async () => {
    const mid = uniq()
    const a = await proposeRedirects(pool, seo(), file([`${mid},/about,301,r`]))
    const src = uniq()
    const b = await proposeRedirects(pool, seo(), file([`${src},/about,301,r`]))
    await activateRedirects(pool, pubr(), a.ids)
    // Make the second proposal's target the first one's source by inserting a redirect that now chains.
    await q(`update cms.redirect_draft set to_path=$2 where id=$1`, [b.ids[0], mid])
    await expect(activateRedirects(pool, pubr(), b.ids)).rejects.toMatchObject({
      code: 'invalid',
      issues: [{ line: 1, code: 'chain' }],
    })
    expect((await q('select 1 from cms.redirect where from_path=$1', [src])).rows).toHaveLength(0)
  })

  it('a pending proposal cannot be proposed twice, and pending proposals are part of the chain check', async () => {
    const from = uniq()
    await proposeRedirects(pool, seo(), file([`${from},/about,301,r`]))
    const dup = await dryRunRedirects(q, seo(), file([`${from},/services/ai,301,r`]))
    expect(dup.issues[0]?.code).toBe('duplicate_source')
    const chain = await dryRunRedirects(q, seo(), file([`${uniq()},${from},301,r`]))
    expect(chain.issues.map((i) => i.code)).toContain('chain')
  })

  it('reject keeps the proposal on record; the proposer cannot reject their own', async () => {
    const { ids } = await proposeRedirects(pool, seo(), file([`${uniq()},/about,301,r`]))
    await expect(rejectRedirects(pool, { id: t.ids.seo_reviewer, roles: ['publisher'] }, ids)).rejects.toMatchObject({
      code: 'not_found',
    })
    expect(await rejectRedirects(pool, pubr(), ids)).toEqual({ rejected: 1 })
    expect((await q('select state from cms.redirect_draft where id=$1', [ids[0]])).rows[0]?.['state']).toBe('rejected')
    await expect(activateRedirects(pool, pubr(), ids)).rejects.toMatchObject({ code: 'not_found' })
  })

  it('a redirect may not shadow a live page', async () => {
    const r = await dryRunRedirects(q, seo(), file(['/about,/services/ai,301,r']))
    expect(r.issues.map((i) => i.code)).toContain('source_is_live_route')
  })
})
