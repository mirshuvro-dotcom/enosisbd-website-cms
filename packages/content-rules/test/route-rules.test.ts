import { describe, expect, it } from 'vitest'
import { ROUTE_STATES, canTransition, retiredStatusValid, routePathError } from '../src/route-rules'

describe('route rules (RTE-01)', () => {
  it('accepts normalised paths, including the root', () => {
    for (const p of ['/', '/services', '/services/ai-readiness-assessment', '/a1/b-2/c'])
      expect(routePathError(p), p).toBeNull()
  })
  it('rejects uppercase, trailing slash, empty segments, query/fragment, bad characters, non-strings', () => {
    const bad: [unknown, RegExp][] = [
      ['/Services', /lowercase/],
      ['/services/', /trailing/],
      ['/a//b', /empty/],
      ['/a?x=1', /query/],
      ['/a#top', /query/],
      ['services', /starts/],
      ['/a_b', /lowercase letters/],
      ['/-a', /lowercase letters/],
      ['/a--b', /lowercase letters/],
      ['/a b', /lowercase letters/],
      ['/ä', /lowercase letters/],
      ['', /required/],
      [undefined, /required/],
      [42, /required/],
      [`/${'a'.repeat(250)}`, /at most/],
    ]
    expect(routePathError('/admin')).toMatch(/reserved/)
    expect(routePathError('/api/v1/x')).toMatch(/reserved/)
    expect(routePathError('/admin-tools')).toBeNull() // only the whole first segment is reserved
    for (const [p, re] of bad) expect(routePathError(p), String(p)).toMatch(re)
  })
  it('allows only the documented state transitions and retired is final', () => {
    const ok = [
      'reserved>live',
      'reserved>retired',
      'live>withdrawn',
      'live>retired',
      'withdrawn>live',
      'withdrawn>retired',
    ]
    for (const a of ROUTE_STATES)
      for (const b of ROUTE_STATES) expect(canTransition(a, b), `${a}>${b}`).toBe(ok.includes(`${a}>${b}`))
  })
  it('a retired route carries 404 or 410, others carry none', () => {
    expect(retiredStatusValid('retired', 410)).toBe(true)
    expect(retiredStatusValid('retired', 404)).toBe(true)
    expect(retiredStatusValid('retired', null)).toBe(false)
    expect(retiredStatusValid('retired', 301)).toBe(false)
    expect(retiredStatusValid('live', null)).toBe(true)
    expect(retiredStatusValid('live', 410)).toBe(false)
  })
})
