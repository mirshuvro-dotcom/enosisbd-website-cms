import { describe, expect, it } from 'vitest'
import { SECTIONS, blankValue, checkValue, formModelOf, humanize, prune } from '../src'
import type { FormNode } from '../src'

const types = [...SECTIONS.types]
const def = (t: string) => {
  const d = SECTIONS.get(t)
  if (!d) throw new Error(t)
  return d
}
const inst = (type: string, payload: unknown) => ({
  id: 'x',
  type,
  schemaVersion: def(type).schemaVersion,
  position: 0,
  enabled: true,
  variant: def(type).variants[0],
  payload,
  overrides: {},
})

describe('SCT-05 form model (derived from each type schema)', () => {
  it('every registered type yields a form model', () => {
    expect(types.length).toBeGreaterThan(0)
    for (const t of types) {
      const m = formModelOf(def(t))
      expect(m.kind).toBe('group')
      expect(m.fields.length, t).toBeGreaterThan(0)
    }
  })

  it('every fixture (min/typical/max/longText) raises no hint: the form states the same limits as the schema', () => {
    for (const t of types)
      for (const [name, value] of Object.entries(def(t).fixtures))
        expect(checkValue(formModelOf(def(t)), value), `${t}/${name}`).toEqual([])
  })

  it('a blank form is flagged until filled, then the real validator accepts what the form built', () => {
    for (const t of types) {
      const m = formModelOf(def(t))
      const blank = blankValue(m)
      const hints = checkValue(m, blank)
      const server = SECTIONS.validate(inst(t, prune(m, blank)))
      // The form's hints and the server agree on "valid or not" for the blank payload.
      expect(hints.length === 0, `${t} hints vs server`).toBe(server.length === 0)
      // And the typical fixture, pruned, is still valid for both.
      const typical = prune(m, def(t).fixtures.typical)
      expect(checkValue(m, typical), t).toEqual([])
      expect(SECTIONS.validate(inst(t, typical)), t).toEqual([])
    }
  })

  it('limits come from the schema: lists carry min/max, text carries max and long text is multiline', () => {
    const m = formModelOf(def('challenges'))
    const pairs = m.fields.find((f) => f.key === 'pairs')
    expect(pairs).toMatchObject({ kind: 'list', minItems: 3, maxItems: 6 })
    const dm = formModelOf(def('direct_summary'))
    expect(dm.fields.find((f) => f.key === 'text')).toMatchObject({
      kind: 'text',
      required: true,
      max: 800,
      multiline: true,
    })
    expect(dm.fields.find((f) => f.key === 'audience')).toMatchObject({ required: false, max: 120, multiline: false })
  })

  it('prune drops emptied optional fields so an optional minimum-length string is never stored as ""', () => {
    const m = formModelOf(def('outcomes'))
    const out = prune(m, { items: [{ statement: 'Faster releases', proofRef: '' }] })
    expect(out).toEqual({ items: [{ statement: 'Faster releases' }] })
  })

  it('hints name the problem in editor words (counts, limits)', () => {
    const m = formModelOf(def('challenges'))
    const msgs = checkValue(m, { pairs: [{ problem: '', response: 'x' }] }).map((i) => i.message)
    expect(msgs).toContain('At least 3 items (has 1)')
    expect(msgs).toContain('Required')
    const long = checkValue(formModelOf(def('direct_summary')), { text: 'x'.repeat(801) })
    expect(long[0]?.message).toBe('801 of 800 characters: shorten it')
  })

  it('entity-id fields are marked so the UI can say they are references', () => {
    const find = (n: FormNode, key: string): FormNode | undefined =>
      n.kind === 'group'
        ? n.fields.map((f) => find(f, key)).find(Boolean)
        : n.kind === 'list'
          ? find(n.item, key)
          : n.key === key
            ? n
            : undefined
    expect(find(formModelOf(def('use_cases')), 'serviceRef')).toMatchObject({
      kind: 'text',
      entityRef: true,
      refTarget: 'service',
    })
    expect(find(formModelOf(def('outcomes')), 'proofRef')).toMatchObject({ entityRef: true, refTarget: 'case_result' })
  })

  it('humanize', () => {
    expect(humanize('notAFit')).toBe('Not a fit')
    expect(humanize('serviceRef')).toBe('Service ref')
  })

  it('an optional group (hero secondary action) is absent until used: left empty it raises no hint and is dropped; half-filled it is flagged', () => {
    const m = formModelOf(def('hero'))
    const base = { lede: 'L', primary: { label: 'Go', targetRef: 'a' } }
    expect(checkValue(m, base)).toEqual([])
    expect(checkValue(m, { ...base, secondary: { label: '', targetRef: '' } })).toEqual([])
    expect(prune(m, { ...base, secondary: { label: '', targetRef: '' } })).toEqual(base)
    expect(checkValue(m, { ...base, secondary: { label: 'More', targetRef: '' } }).map((i) => i.path)).toEqual([
      'secondary.targetRef',
    ])
    const primary = m.fields.find((f) => f.key === 'primary')
    expect(primary?.kind === 'group' && primary.fields.find((f) => f.key === 'targetRef')).toMatchObject({
      entityRef: true,
      refTarget: 'linkable',
    })
  })

  it('a related list can only pin the kind of entity it shows', () => {
    const target = (type: string) => {
      const pinned = formModelOf(def(type)).fields.find((f) => f.key === 'pinned')
      const item = pinned?.kind === 'list' ? pinned.item : undefined
      const ref = item?.kind === 'group' ? item.fields.find((f) => f.key === 'targetRef') : undefined
      return ref?.kind === 'text' ? ref.refTarget : undefined
    }
    expect(target('related_services')).toBe('service')
    expect(target('related_industries')).toBe('industry')
    expect(target('related_insights')).toBe('article')
    expect(target('case_cards')).toBe('case_study')
  })
})
