import { describe, expect, it } from 'vitest'
import {
  duplicateSiblingTargets,
  isSafeExternalUrl,
  navItemIssues,
  parentCycle,
  tooDeep,
  type NavItemLike,
} from '../src/nav-rules'

const item = (o: Partial<NavItemLike> = {}): NavItemLike => ({
  location: 'header',
  label: 'Services',
  targetType: 'internal',
  targetKey: 'service:1',
  ...o,
})

describe('external URLs', () => {
  it('allows https, mailto and tel only', () => {
    for (const u of [
      'https://example.com',
      'https://example.com/a?b=1#c',
      'mailto:hello@example.com',
      'tel:+8801700000000',
    ])
      expect(isSafeExternalUrl(u), u).toBe(true)
    for (const u of [
      'javascript:alert(1)',
      'data:text/html,x',
      'http://example.com',
      '//example.com',
      'https://user:pw@example.com',
      'https://exa mple.com',
      'https://',
      'mailto:',
      'tel:abc',
      'HTTPS://example.com',
      ' https://example.com',
      'https://example.com\n',
      '',
      null,
      42,
    ])
      expect(isSafeExternalUrl(u), String(u)).toBe(false)
  })
})

describe('nav item shape', () => {
  it('accepts a valid group, internal and external item', () => {
    expect(navItemIssues(item({ targetType: 'group', targetKey: null }))).toEqual([])
    expect(navItemIssues(item())).toEqual([])
    expect(
      navItemIssues(item({ targetType: 'external', targetKey: null, externalUrl: 'https://example.com' })),
    ).toEqual([])
  })
  it('rejects bad labels, mixed targets, unsafe URLs, auto lists on non-groups and inverted windows', () => {
    expect(navItemIssues(item({ label: '' }))[0]).toMatch(/Label/)
    expect(navItemIssues(item({ label: 'x'.repeat(41) }))[0]).toMatch(/Label/)
    expect(navItemIssues(item({ targetType: 'group' })).join()).toMatch(/group has no link/)
    expect(navItemIssues(item({ targetKey: null })).join()).toMatch(/Choose the page/)
    expect(navItemIssues(item({ externalUrl: 'https://x.com' })).join()).toMatch(/no URL/)
    expect(
      navItemIssues(item({ targetType: 'external', targetKey: null, externalUrl: 'javascript:alert(1)' })).join(),
    ).toMatch(/https:/)
    expect(navItemIssues(item({ autoSource: 'industries' })).join()).toMatch(/Only a group/)
    expect(navItemIssues(item({ targetType: 'group', targetKey: null, autoSource: 'industries' }))).toEqual([])
    expect(
      navItemIssues(item({ visibleFrom: '2026-02-01T00:00:00Z', visibleUntil: '2026-01-01T00:00:00Z' })).join(),
    ).toMatch(/after/)
  })
})

describe('tree rules', () => {
  it('detects self-parents and longer cycles, and ignores a healthy tree', () => {
    expect(parentCycle([{ id: 'a', parentId: 'a' }])).toEqual(['a'])
    expect(
      parentCycle(
        [
          { id: 'a', parentId: 'b' },
          { id: 'b', parentId: 'c' },
          { id: 'c', parentId: 'a' },
          { id: 'd', parentId: 'a' },
        ].map((x) => x),
      ).sort(),
    ).toEqual(['a', 'b', 'c'])
    expect(
      parentCycle([
        { id: 'a' },
        { id: 'b', parentId: 'a' },
        { id: 'c', parentId: 'b' },
        { id: 'x', parentId: 'missing' },
      ]),
    ).toEqual([])
  })
  it('limits depth to three levels', () => {
    const chain = [{ id: 'a' }, { id: 'b', parentId: 'a' }, { id: 'c', parentId: 'b' }, { id: 'd', parentId: 'c' }]
    expect(tooDeep(chain)).toEqual(['d'])
    expect(tooDeep(chain.slice(0, 3))).toEqual([])
  })
  it('flags a second sibling linking the same entity, but not the same entity under a different parent or location', () => {
    const a = { ...item(), id: '1' }
    expect(duplicateSiblingTargets([a, { ...a, id: '2' }])).toEqual(['2'])
    expect(duplicateSiblingTargets([a, { ...a, id: '2', parentId: 'p' }])).toEqual([])
    expect(duplicateSiblingTargets([a, { ...a, id: '2', location: 'footer' }])).toEqual([])
    expect(
      duplicateSiblingTargets([
        { ...a, targetKey: null },
        { ...a, id: '2', targetKey: null },
      ]),
    ).toEqual([])
  })
})
