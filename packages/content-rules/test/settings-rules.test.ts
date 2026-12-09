import { describe, expect, it } from 'vitest'
import { changedAreas, changedIntegrationFlags, settingsImpact, settingsIssues } from '../src'

describe('settingsIssues', () => {
  it('accepts an empty draft and a complete valid one', () => {
    expect(settingsIssues({})).toEqual([])
    expect(
      settingsIssues({
        contacts: { email: 'hello@example.test', phone: '+1 (555) 010-0199' },
        social: [{ network: 'linkedin', url: 'https://www.linkedin.com/company/example' }],
        notices: [
          {
            message: 'Planned maintenance',
            severity: 'info',
            startsAt: '2026-01-01T00:00:00Z',
            endsAt: '2026-01-02T00:00:00Z',
          },
        ],
        logos: { light: { kind: 'png' } },
        defaultOgImage: { kind: 'jpeg', width: 1200, height: 630 },
      }),
    ).toEqual([])
  })
  it('rejects bad contacts', () => {
    expect(settingsIssues({ contacts: { email: 'nope', phone: 'abc' } })).toHaveLength(2)
  })
  it('social links: https, right host, no userinfo, unique, known network', () => {
    const bad = (url: string) => settingsIssues({ social: [{ network: 'github', url }] })
    expect(bad('http://github.com/x')).toHaveLength(1)
    expect(bad('https://github.com.evil.test/x')).toHaveLength(1)
    expect(bad('https://user:pw@github.com/x')).toHaveLength(1)
    expect(bad('javascript:alert(1)')).toHaveLength(1)
    expect(bad('https://gist.github.com/x')).toEqual([])
    expect(settingsIssues({ social: [{ network: 'myspace', url: 'https://x.com' }] })).toHaveLength(1)
    expect(
      settingsIssues({
        social: [
          { network: 'x', url: 'https://x.com/a' },
          { network: 'x', url: 'https://twitter.com/a' },
        ],
      }),
    ).toEqual(['Only one x link is allowed.'])
  })
  it('notices: text, severity, window order, count', () => {
    expect(settingsIssues({ notices: [{ message: ' ', severity: 'info' }] })).toEqual(['Notice 1 needs text.'])
    expect(settingsIssues({ notices: [{ message: 'x'.repeat(241), severity: 'info' }] })).toHaveLength(1)
    expect(settingsIssues({ notices: [{ message: 'a', severity: 'loud' }] })).toHaveLength(1)
    expect(
      settingsIssues({ notices: [{ message: 'a', severity: 'info', startsAt: '2026-02-01', endsAt: '2026-01-01' }] }),
    ).toEqual(['Notice 1 must end after it starts.'])
    expect(settingsIssues({ notices: [{ message: 'a', severity: 'info', startsAt: 'garbage' }] })).toEqual([
      'Notice 1 has an invalid date.',
    ])
    expect(settingsIssues({ notices: Array.from({ length: 6 }, () => ({ message: 'a', severity: 'info' })) })).toEqual([
      'At most 5 notices.',
    ])
  })
  it('logos must be images; default OG must be jpeg/png/webp at least 1200x630', () => {
    expect(settingsIssues({ logos: { light: { kind: 'pdf' } } })).toHaveLength(1)
    expect(settingsIssues({ defaultOgImage: { kind: 'avif', width: 2000, height: 1000 } })).toHaveLength(1)
    expect(settingsIssues({ defaultOgImage: { kind: 'png', width: 800, height: 600 } })).toHaveLength(1)
  })
})

describe('change detection and impact', () => {
  it('finds changed areas and integration flags', () => {
    expect(changedAreas({ a: 1, b: { x: 1 } }, { a: 1, b: { x: 2 }, c: 3 }, ['a', 'b', 'c'])).toEqual(['b', 'c'])
    expect(changedAreas({ b: { x: 1, y: [{ p: 1, q: 2 }] } }, { b: { y: [{ q: 2, p: 1 }], x: 1 } }, ['b'])).toEqual([])
    expect(changedIntegrationFlags({ search: true }, { search: false, chatbot: true })).toEqual(['chatbot'])
    expect(changedIntegrationFlags({ chatbot: false }, { chatbot: null })).toEqual([])
  })
  it('impact is site-wide over published routes, empty when nothing changed', () => {
    const routes = [
      { entityType: 'page', path: '/b' },
      { entityType: 'service', path: '/a' },
    ]
    expect(settingsImpact([], routes).scope).toBe('none')
    const i = settingsImpact(['contacts'], routes)
    expect(i).toMatchObject({ scope: 'site-wide', routeCount: 2, byType: { page: 1, service: 1 }, paths: ['/a', '/b'] })
    expect(settingsImpact(['contacts'], routes, 1).paths).toEqual(['/a'])
  })
})
