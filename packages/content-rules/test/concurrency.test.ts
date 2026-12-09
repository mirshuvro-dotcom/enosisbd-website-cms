import { describe, expect, it } from 'vitest'
import { checkIfMatch, diffDocuments, reviewedView, statusAfterEdit } from '../src'

describe('If-Match (WFL-03)', () => {
  it('accepts the current version, quoted or not', () => {
    expect(checkIfMatch(3, '3', true)).toEqual({ ok: true })
    expect(checkIfMatch(3, '"3"', true)).toEqual({ ok: true })
  })
  it('a stale version is a 409 with the current version and merge guidance; nothing is overwritten', () => {
    const r = checkIfMatch(5, '3', true)
    expect(r).toMatchObject({ ok: false, status: 409, currentVersion: 5 })
    expect(!r.ok && r.message).toMatch(/Reload.*nothing was overwritten/s)
  })
  it('a future version is also a mismatch', () => {
    expect(checkIfMatch(1, '9', true)).toMatchObject({ status: 409 })
  })
  it('missing header: 428 when required (REST), allowed for internal calls; malformed is 400', () => {
    expect(checkIfMatch(1, undefined, true)).toMatchObject({ ok: false, status: 428 })
    expect(checkIfMatch(1, '  ', true)).toMatchObject({ status: 428 })
    expect(checkIfMatch(1, null, false)).toEqual({ ok: true })
    for (const bad of ['abc', '1.5', '-1', '*', '1234567890'])
      expect(checkIfMatch(1, bad, false)).toMatchObject({ status: 400 })
  })
})

describe('status after an edit', () => {
  it('a reviewed edit sends approved → draft and published → draft', () => {
    expect(statusAfterEdit('approved', true)).toBe('draft')
    expect(statusAfterEdit('published', true)).toBe('draft')
  })
  it('a bookkeeping edit, or any edit in another state, changes nothing', () => {
    for (const s of [
      'draft',
      'in_review',
      'changes_requested',
      'approved',
      'published',
      'scheduled',
      'archived',
    ] as const)
      expect(statusAfterEdit(s, false)).toBe(s)
    for (const s of ['draft', 'in_review', 'changes_requested', 'scheduled', 'archived'] as const)
      expect(statusAfterEdit(s, true)).toBe(s)
  })
  it('version bookkeeping is not a reviewed field', () => {
    expect(reviewedView({ title: 'a', versionNo: 4, _status: 'draft', updatedAt: 'x' })).toEqual({ title: 'a' })
  })
})

describe('diffDocuments', () => {
  it('reports changed, added and removed fields with dotted paths, sorted', () => {
    expect(
      diffDocuments(
        { a: 1, b: { c: 2, d: 3 }, s: [{ t: 'x' }] },
        { a: 1, b: { c: 9 }, e: 5, s: [{ t: 'y' }, { t: 'z' }] },
      ),
    ).toEqual([
      { path: 'b.c', before: 2, after: 9 },
      { path: 'b.d', before: 3, after: undefined },
      { path: 'e', before: undefined, after: 5 },
      { path: 's.0.t', before: 'x', after: 'y' },
      { path: 's.1', before: undefined, after: { t: 'z' } },
    ])
  })
  it('identical documents have no diff, regardless of key order', () => {
    expect(diffDocuments({ a: 1, b: [1, { x: 2 }] }, { b: [1, { x: 2 }], a: 1 })).toEqual([])
  })
  it('does not conflate null with a missing field', () => {
    expect(diffDocuments({ a: null }, {})).toEqual([{ path: 'a', before: null, after: undefined }])
  })
})
