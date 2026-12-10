import { describe, expect, it } from 'vitest'
import { SECTIONS, PRESETS, instantiatePreset, pendingTypes, planReset, presetByKey, presetIssues } from '../src'
import type { Preset, PresetSection } from '../src'

const P: Preset = {
  key: 't',
  label: 'Test',
  first: 'direct_summary',
  last: 'use_cases',
  entries: [
    { type: 'direct_summary', rule: 'required' },
    { type: 'challenges', rule: 'on' },
    { type: 'approach', rule: 'off' },
    { type: 'offering', rule: 'forbidden' },
    { type: 'use_cases', rule: 'required' },
    { type: 'logo_wall', rule: 'required' }, // not registered yet: pending, not enforced
  ],
}
let n = 0
const id = () => `new${String(++n)}`
const sec = (i: string, type: string, position: number, enabled = true): PresetSection => ({
  id: i,
  type,
  position,
  enabled,
})
const deepFreeze = <T>(o: T): T => {
  if (o && typeof o === 'object') {
    Object.freeze(o)
    for (const v of Object.values(o)) deepFreeze(v)
  }
  return o
}

describe('template presets (SCT-03)', () => {
  it('instantiates required and default-on sections as empty drafts in preset order; skips off and pending', () => {
    const s = instantiatePreset(P, SECTIONS, id)
    expect(s.map((x) => x.type)).toEqual(['direct_summary', 'challenges', 'use_cases'])
    expect(s.map((x) => x.position)).toEqual([0, 1, 2])
    expect(s[0]).toMatchObject({ enabled: true, variant: 'standard' })
    expect(s[0] && 'payload' in s[0]).toBe(false) // never fabricated content
  })
  it('reports pending (unregistered) types instead of enforcing them', () => {
    expect(pendingTypes(P, SECTIONS)).toEqual(['logo_wall'])
    expect(presetIssues(P, instantiatePreset(P, SECTIONS, id), SECTIONS)).toEqual([])
  })
  it('flags missing, disabled, forbidden, unlisted, surplus and ordering', () => {
    const codes = (s: PresetSection[]) => presetIssues(P, s, SECTIONS).map((i) => `${i.code}:${i.type}`)
    expect(codes([sec('a', 'challenges', 0)])).toEqual(
      expect.arrayContaining([
        'missing:direct_summary',
        'missing:use_cases',
        'not-first:direct_summary',
        'not-last:use_cases',
      ]),
    )
    expect(codes([sec('a', 'direct_summary', 0, false), sec('b', 'use_cases', 1)])).toContain('disabled:direct_summary')
    expect(codes([sec('a', 'direct_summary', 0), sec('b', 'offering', 1), sec('c', 'use_cases', 2)])).toContain(
      'forbidden:offering',
    )
    expect(codes([sec('a', 'direct_summary', 0), sec('b', 'outcomes', 1), sec('c', 'use_cases', 2)])).toContain(
      'not-in-template:outcomes',
    )
    expect(codes([sec('a', 'direct_summary', 0), sec('b', 'direct_summary', 1), sec('c', 'use_cases', 2)])).toContain(
      'too-many:direct_summary',
    )
  })
  it('a reset plan keeps content, adds missing, removes forbidden/unlisted/surplus and lists every loss', () => {
    const page = deepFreeze([
      { ...sec('u', 'use_cases', 0), payload: { keep: 1 } },
      { ...sec('o', 'offering', 1), payload: { gone: 1 } },
      { ...sec('d1', 'direct_summary', 2), payload: { first: 1 } },
      { ...sec('d2', 'direct_summary', 3), payload: { second: 1 } },
      sec('x', 'outcomes', 4),
    ])
    const { diff, next } = planReset(P, page, SECTIONS, id)
    expect(next.map((s) => s.type)).toEqual(['direct_summary', 'challenges', 'use_cases'])
    expect(next[0]).toMatchObject({ id: 'd1', payload: { first: 1 } }) // existing content kept
    expect(next[2]).toMatchObject({ id: 'u', payload: { keep: 1 } })
    expect(diff.added).toEqual(['challenges'])
    expect(diff.removed).toEqual([
      { id: 'o', type: 'offering', reason: 'forbidden' },
      { id: 'd2', type: 'direct_summary', reason: 'too-many' },
      { id: 'x', type: 'outcomes', reason: 'not-in-template' },
    ])
    expect(diff.unchanged).toBe(false)
    expect(presetIssues(P, next, SECTIONS)).toEqual([])
  })
  it('re-enables a disabled required section and reports it', () => {
    const page = [sec('d', 'direct_summary', 0, false), sec('c', 'challenges', 1), sec('u', 'use_cases', 2)]
    const { diff, next } = planReset(P, page, SECTIONS, id)
    expect(diff.enabled).toEqual([{ id: 'd', type: 'direct_summary' }])
    expect(next[0]?.enabled).toBe(true)
  })
  it('a conforming page resets to no change, and reset is idempotent', () => {
    const page = instantiatePreset(P, SECTIONS, id)
    expect(planReset(P, page, SECTIONS, id).diff.unchanged).toBe(true)
    const messy = [sec('u', 'use_cases', 0), sec('d', 'direct_summary', 1)]
    const once = planReset(P, messy, SECTIONS, id).next
    expect(planReset(P, once, SECTIONS, id).diff.unchanged).toBe(true)
  })
  it('never mutates its inputs, so editing a preset cannot change a stored page (CMP-04)', () => {
    const page = deepFreeze([sec('u', 'use_cases', 0), sec('o', 'offering', 1)])
    expect(() => planReset(deepFreeze({ ...P }), page, SECTIONS, id)).not.toThrow()
  })
  it('shipped presets refer to registered or pending types only and a preset never lists a type twice', () => {
    for (const p of PRESETS) {
      expect(new Set(p.entries.map((x) => x.type)).size, p.key).toBe(p.entries.length)
      expect(presetByKey(p.key)).toBe(p)
    }
    // The service templates (A/B/C) and the category landing (D) are PROVISIONAL presets (FND-01 sign-off pending); keys match `templateKey`.
    expect(
      PRESETS.filter((p) => p.key.startsWith('service-'))
        .map((p) => p.key)
        .sort(),
    ).toEqual(['service-category', 'service-engagement', 'service-quickstart', 'service-technical'])
  })
})
