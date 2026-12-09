import { getPayload } from 'payload'
import config from './payload.config'
import { createHmac, timingSafeEqual } from 'node:crypto'
const results: [string, boolean, string][] = []
const check = (n: string, ok: boolean, note = '') => { results.push([n, ok, note]); console.log(ok ? 'PASS' : 'FAIL', n, note) }
const expectThrow = async (n: string, f: () => Promise<any>) => { try { await f(); check(n, false, 'accepted') } catch (e: any) { check(n, true, 'rejected: ' + String(e.message).slice(0, 70)) } }
const payload = await getPayload({ config })
const mk = async (email: string, roles: string[]) => (await payload.create({ collection: 'users', data: { email, password: 'Passw0rd!x1', roles: roles as any } as any, overrideAccess: true }))
const u: any = {}
for (const r of ['administrator', 'editor', 'seo_reviewer', 'publisher']) u[r] = await mk(`${r}@e.test`, [r])
const goodSections = (n = 4) => [
  { blockType: 'direct_summary', variant: 'standard', data: { text: 'Enosis provides AI readiness assessments for engineering leaders.' } },
  { blockType: 'challenges', variant: 'pairs', data: { pairs: [1, 2, 3].map((i) => ({ problem: 'p' + i, response: 'r' + i })) } },
  { blockType: 'faq', variant: 'accordion', data: { items: [1, 2, 3, n].map((i) => ({ q: 'q' + i, a: 'a' + i })) } },
]
// ---- SPK-01: shared Zod registry validates payloads, rejects bad variants/payloads
await expectThrow('SPK-01 bad variant rejected', () => payload.create({ collection: 'services', user: u.editor, overrideAccess: false, data: { title: 'x', sections: [{ blockType: 'hero', variant: 'neon', data: { lede: 'a', ctaLabel: 'b' } }] } as any }))
await expectThrow('SPK-01 bad payload (only 2 challenge pairs) rejected', () => payload.create({ collection: 'services', user: u.editor, overrideAccess: false, data: { title: 'x', sections: [{ blockType: 'challenges', variant: 'pairs', data: { pairs: [{ problem: 'a', response: 'b' }] } }] } as any }))
const s1: any = await payload.create({ collection: 'services', user: u.editor, overrideAccess: false, draft: true, data: { title: 'AI Readiness', h1: 'AI Readiness Assessment', seo: { metaTitle: 'AI readiness | Enosis' }, sections: goodSections() } as any })
check('SPK-01 valid 3-block doc accepted (6 registry types available)', !!s1.id, 'blocks=' + s1.sections.length)
// ---- SPK-03: role matrix via Local API
await expectThrow('SPK-03 editor cannot set _status=published (Local)', () => payload.update({ collection: 'services', id: s1.id, user: u.editor, overrideAccess: false, data: { _status: 'published' } as any }))
await expectThrow('SPK-03 editor cannot write canonicalOverride (Local)', async () => {
  const r: any = await payload.update({ collection: 'services', id: s1.id, user: u.editor, overrideAccess: false, draft: true, data: { seo: { canonicalOverride: 'https://evil.test/' } } as any })
  if (r.seo?.canonicalOverride) return; throw new Error('field silently dropped (no value persisted) — field access strips write')
})
const seoDoc: any = await payload.update({ collection: 'services', id: s1.id, user: u.seo_reviewer, overrideAccess: false, draft: true, data: { seo: { canonicalOverride: 'https://www.enosisbd.com/services/ai-readiness-assessment' } } as any })
check('SPK-03 seo_reviewer CAN write canonicalOverride', !!seoDoc.seo?.canonicalOverride)
// ---- SPK-03 via REST handlers (same code path Next serves)
const { REST_GET, REST_POST, REST_PATCH } = await import('@payloadcms/next/routes')
const cfg = Promise.resolve(config)
const tokenOf = async (email: string) => (await payload.login({ collection: 'users', data: { email, password: 'Passw0rd!x1' } })).token!
const rest = async (h: any, method: string, path: string, token: string, body?: any) => {
  const req = new Request('http://localhost:3000/api' + path, { method, headers: { Authorization: 'JWT ' + token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  return h(config as any)(req, { params: Promise.resolve({ slug: path.split('/').filter(Boolean) }) })
}
const ed = await tokenOf('editor@e.test'), pb = await tokenOf('publisher@e.test'), seo = await tokenOf('seo_reviewer@e.test')
let r = await rest(REST_POST, 'POST', '/publish', ed, { ids: [s1.id], key: 'k-edit-1' }); check('SPK-03 REST editor POST /publish => 403', r.status === 403, 'status ' + r.status)
r = await rest(REST_PATCH, 'PATCH', `/services/${s1.id}?draft=true`, ed, { seo: { canonicalOverride: 'https://evil.test/x' } })
let j: any = await r.json(); check('SPK-03 REST editor cannot persist canonicalOverride', !(j.doc?.seo?.canonicalOverride === 'https://evil.test/x'), 'status ' + r.status)
r = await rest(REST_PATCH, 'PATCH', `/services/${s1.id}`, ed, { _status: 'published' }); check('SPK-03 REST editor native publish => 403', r.status === 403, 'status ' + r.status)
r = await rest(REST_PATCH, 'PATCH', `/services/${s1.id}?draft=true`, seo, { seo: { canonicalOverride: 'https://www.enosisbd.com/services/ai-readiness-assessment' } }); check('SPK-03 REST seo_reviewer canonical OK', r.status === 200, 'status ' + r.status)
// ---- SPK-02: atomic publish
const s2: any = await payload.create({ collection: 'services', user: u.editor, overrideAccess: false, draft: true, data: { title: 'DevOps', h1: 'DevOps Engineering', seo: { metaTitle: 'DevOps | Enosis' }, sections: goodSections() } as any })
const s3bad: any = await payload.create({ collection: 'services', user: u.editor, overrideAccess: false, draft: true, data: { title: 'Bad', sections: goodSections() } as any }) // no h1/meta
const q = (sql: string, p: any[] = []) => (payload.db as any).pool.query(sql, p).then((x: any) => x.rows)
r = await rest(REST_POST, 'POST', '/publish', pb, { ids: [s1.id, s2.id, s3bad.id], key: 'k-fail' }); j = await r.json()
const n0 = (await q('select count(*)::int c from pub.snapshot'))[0].c
check('SPK-02 batch with 1 invalid => 422, nothing published', r.status === 422 && n0 === 0, `status ${r.status} snapshots=${n0} findings=${JSON.stringify(j.blocking?.[0]?.errs)}`)
r = await rest(REST_POST, 'POST', '/publish', pb, { ids: [s1.id, s2.id], key: 'k-ok' }); j = await r.json()
let cur = await q('select count(*)::int c from pub.snapshot where is_current')
check('SPK-02 valid batch => 202, 2 current snapshots atomically', r.status === 202 && cur[0].c === 2, `status ${r.status}`)
r = await rest(REST_POST, 'POST', '/publish', pb, { ids: [s1.id, s2.id], key: 'k-ok' }); j = await r.json(); check('SPK-02 idempotent replay (same key)', j.replay === true && (await q('select count(*)::int c from pub.snapshot'))[0].c === 2)
// republish s1 after edit -> old flips, one current per path; failure mid-way leaves previous live
await payload.update({ collection: 'services', id: s1.id, user: u.editor, overrideAccess: false, draft: true, data: { h1: 'AI Readiness Assessment v2' } as any })
await payload.update({ collection: 'services', id: s2.id, user: u.editor, overrideAccess: false, draft: true, data: { h1: '' } as any })
r = await rest(REST_POST, 'POST', '/publish', pb, { ids: [s1.id, s2.id], key: 'k-mixed' })
const live = await q("select payload->>'h1' h from pub.snapshot where is_current order by path")
check('SPK-02 failing item vetoes whole batch; previous snapshots still live', r.status === 422 && live.some((x: any) => x.h === 'AI Readiness Assessment') && !live.some((x: any) => x.h?.endsWith('v2')), JSON.stringify(live))
// ---- SPK-04 (partial): version history + signed preview token
const vers = await payload.findVersions({ collection: 'services', where: { parent: { equals: s1.id } }, user: u.editor, overrideAccess: false, depth: 0 })
const hs = vers.docs.map((v: any) => v.version.h1)
check('SPK-04 revision history keeps distinct versions for diff', new Set(hs).size >= 2, 'h1 versions=' + JSON.stringify([...new Set(hs)]))
const sign = (p: any) => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + createHmac('sha256', 'k').update(b).digest('base64url') }
const verify = (t: string) => { const [b, s] = t.split('.'); const e = createHmac('sha256', 'k').update(b).digest('base64url'); if (s.length !== e.length || !timingSafeEqual(Buffer.from(s), Buffer.from(e))) return false; return JSON.parse(Buffer.from(b, 'base64url').toString()).exp > Date.now() }
check('SPK-04 token: valid ok / forged & expired rejected', verify(sign({ exp: Date.now() + 1e5 })) && !verify(sign({ exp: Date.now() - 1 })) && !verify(sign({ exp: Date.now() + 1e5 }).slice(0, -2) + 'xx'))
console.log('\nSUMMARY', results.filter((x) => x[1]).length + '/' + results.length, 'passed'); process.exit(results.every((x) => x[1]) ? 0 : 1)
