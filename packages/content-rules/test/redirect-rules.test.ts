import { describe, expect, it } from 'vitest'
import { parseRedirectCsv, validateRedirects, type RedirectContext } from '../src'

const ctx = (o: Partial<RedirectContext> = {}): RedirectContext => ({
  existing: new Map(),
  routes: new Map([
    ['/services/ai', 'live'],
    ['/about', 'live'],
    ['/old-page', 'retired'],
  ]),
  ...o,
})
const run = (csv: string, c = ctx()) => {
  const p = parseRedirectCsv(csv)
  return { parsed: p, issues: [...p.issues, ...validateRedirects(p.rows, c)] }
}
const H = 'from,to,status,reason\n'
const codes = (csv: string, c?: RedirectContext) => run(csv, c).issues.map((i) => `${String(i.line)}:${i.code}`)

describe('redirect CSV (RTE-03)', () => {
  it('accepts a clean file, quoted fields, CRLF and a BOM', () => {
    const csv = `${String.fromCharCode(0xfeff)}from,to,status,reason\r\n/legacy/ai,/services/ai,301,"Moved, per SEO review"\r\n/legacy/gone,,410,Retired\r\n`
    const r = run(csv)
    expect(r.issues).toEqual([])
    expect(r.parsed.rows).toEqual([
      { line: 2, from: '/legacy/ai', to: '/services/ai', status: 301, reason: 'Moved, per SEO review' },
      { line: 3, from: '/legacy/gone', to: '', status: 410, reason: 'Retired' },
    ])
  })
  it('rejects a wrong header and a wrong column count with line numbers', () => {
    expect(codes('a,b\n')).toEqual(['1:bad_columns'])
    expect(codes(H + '/a,/about,301\n')).toEqual(['2:bad_columns'])
  })
  it('line numbers survive multi-line quoted fields', () => {
    expect(codes(H + '/a,/about,301,"two\nlines"\n/b,/nope,301,x\n')).toEqual(['4:target_not_live'])
  })
  it('rejects unsafe targets: external URLs, protocol-relative, javascript:, relative, query', () => {
    const bad = ['https://evil.test/', '//evil.test', 'javascript:alert(1)', 'about', '/about?x=1', '/About']
    for (const to of bad) expect(codes(H + `/x,${to},301,r\n`), to).toEqual(['2:bad_target'])
  })
  it('rejects unsafe sources', () => {
    for (const from of ['x', '//x', '/a b', '/a?b=1', '/a#b', '/a\\b'])
      expect(codes(H + `"${from}",/about,301,r\n`), from).toContain('2:bad_source')
  })
  it('requires a reason and a supported status; 410 has no target', () => {
    expect(codes(H + '/a,/about,301,\n')).toEqual(['2:reason_required'])
    expect(codes(H + '/a,/about,307,r\n')).toEqual(['2:bad_status'])
    expect(codes(H + '/a,/about,410,r\n')).toEqual(['2:bad_target'])
  })
  it('rejects self redirects, duplicate sources and shadowing a live page', () => {
    expect(codes(H + '/about,/about,301,r\n')).toContain('2:source_is_live_route')
    expect(codes(H + '/a,/a,301,r\n')).toEqual(['2:self_redirect'])
    expect(codes(H + '/a,/about,301,r\n/a,/services/ai,301,r\n')).toEqual(['3:duplicate_source'])
    expect(codes(H + '/services/ai,/about,301,r\n')).toContain('2:source_is_live_route')
  })
  it('a retired route path may be a redirect source; a non-live target is rejected', () => {
    expect(codes(H + '/old-page,/about,301,r\n')).toEqual([])
    expect(codes(H + '/a,/old-page,301,r\n')).toEqual(['2:target_not_live'])
  })
  it('detects chains inside the file and against existing redirects, with the right line', () => {
    expect(codes(H + '/a,/b,301,r\n/b,/about,301,r\n')).toEqual(['2:chain'])
    const c = ctx({ existing: new Map([['/legacy', '/services/ai']]) })
    expect(codes(H + '/x,/legacy,301,r\n', c)).toEqual(['2:chain'])
    expect(codes(H + '/services/ai-old,/about,301,r\n/y,/services/ai-old,301,r\n')).toContain('3:chain')
  })
  it('detects loops, including through existing redirects', () => {
    expect(codes(H + '/a,/b,301,r\n/b,/a,301,r\n')).toEqual(['2:loop', '3:loop'])
    const c = ctx({ existing: new Map([['/b', '/a']]) })
    expect(codes(H + '/a,/b,301,r\n', c)).toEqual(['2:loop'])
  })
  it('refuses to point at a gone path and flags an existing redirect that a new source would chain', () => {
    const c = ctx({ existing: new Map([['/gone', null]]) })
    expect(codes(H + '/z,/gone,301,r\n', c)).toEqual(['2:target_gone'])
    const c2 = ctx({ existing: new Map([['/legacy', '/mid']]) })
    expect(codes(H + '/mid,/about,301,r\n', c2)).toContain('2:chain')
  })
  it('caps the file size', () => {
    const rows = Array.from({ length: 5001 }, (_, i) => `/l${String(i)},/about,301,r`).join('\n')
    expect(codes(H + rows)).toEqual(['1:too_many_rows'])
  })
})
