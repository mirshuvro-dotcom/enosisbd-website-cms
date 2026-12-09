import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { SECTIONS, createRegistry, defineSection, renderableSections } from '../src'

const inst = (o: Record<string, unknown> = {}) => ({
  id: 'a',
  type: 'challenges',
  schemaVersion: 1,
  position: 0,
  enabled: true,
  variant: 'pairs',
  payload: SECTIONS.get('challenges')?.fixtures['typical'],
  ...o,
})
const msgs = (x: unknown) => SECTIONS.validate(x).map((i) => `${i.path}: ${i.message}`)

describe('section registry (SCT-01)', () => {
  it('every registered type has fixtures that all validate against the current schema', () => {
    for (const type of SECTIONS.types) {
      const def = SECTIONS.get(type)
      if (!def) throw new Error(type)
      expect(Object.keys(def.fixtures)).toEqual(expect.arrayContaining(['min', 'typical', 'max', 'longText']))
      for (const [name, payload] of Object.entries(def.fixtures))
        expect(def.schema.safeParse(payload).success, `${type}/${name}`).toBe(true)
    }
  })
  it('accepts a valid instance and rejects unknown type, bad variant, bad payload and limits', () => {
    expect(msgs(inst())).toEqual([])
    expect(msgs(inst({ type: 'nope' }))).toEqual(['type: unknown section type "nope"'])
    expect(msgs(inst({ variant: 'neon' }))[0]).toMatch(/variant "neon" is not allowed/)
    expect(msgs(inst({ payload: { pairs: [{ problem: 'a', response: 'b' }] } })).join()).toMatch(/payload\.pairs/) // below min 3
    const tooMany = Array.from({ length: 7 }, () => ({ problem: 'a', response: 'b' }))
    expect(msgs(inst({ payload: { pairs: tooMany } })).length).toBeGreaterThan(0)
    expect(msgs(inst({ payload: { pairs: SECTIONS.get('challenges')?.fixtures['min'] } })).length).toBeGreaterThan(0) // wrong shape
  })
  it('validates common fields: anchor format, schedule window, version', () => {
    expect(msgs(inst({ anchor: 'Bad Anchor' })).join()).toMatch(/anchor/)
    expect(msgs(inst({ anchor: 'ok-anchor' }))).toEqual([])
    expect(msgs(inst({ visibleFrom: '2026-02-01T00:00:00Z', visibleUntil: '2026-01-01T00:00:00Z' })).join()).toMatch(
      /visibleUntil/,
    )
    expect(msgs(inst({ schemaVersion: 2 })).join()).toMatch(/newer than v1/)
    expect(msgs(null).length).toBeGreaterThan(0)
  })
  it('a page: unique anchors, unique positions, per-type maximum', () => {
    const a = inst({ id: 'a', position: 0, anchor: 'x' })
    const b = inst({ id: 'b', position: 1, anchor: 'x' })
    expect(SECTIONS.validatePage([a, b]).map((i) => `${String(i.index)}:${i.path}`)).toContain('1:anchor')
    expect(SECTIONS.validatePage([a, inst({ id: 'c', position: 0 })]).map((i) => i.path)).toContain('position')
    expect(SECTIONS.validatePage([a, inst({ id: 'd', position: 2 })]).map((i) => i.message)).toContain(
      'at most 1 challenges section(s) per page',
    )
    expect(SECTIONS.validatePage([a])).toEqual([])
  })
  it('migrates stored payloads lazily to the current version', () => {
    const v2 = defineSection({
      type: 'demo',
      schemaVersion: 2,
      variants: ['a'],
      schema: z.object({ title: z.string() }),
      migrations: { 1: (p) => ({ title: (p as { heading: string }).heading }) },
      limits: {},
      fixtures: { min: { title: 'x' }, typical: { title: 'x' }, max: { title: 'x' }, longText: { title: 'x' } },
    })
    const reg = createRegistry([v2])
    const old = { id: 'a', type: 'demo', schemaVersion: 1, position: 0, enabled: true, payload: { heading: 'Hi' } }
    expect(reg.validate(old)).toEqual([])
    expect(reg.migrate('demo', { heading: 'Hi' }, 1)).toEqual({ title: 'Hi' })
    expect(() => reg.migrate('demo', {}, 3)).toThrow(/newer/)
  })
  it('refuses inconsistent definitions at load time', () => {
    const base = {
      variants: ['a'] as const,
      schema: z.object({}),
      limits: {},
      fixtures: { min: 1, typical: 1, max: 1, longText: 1 },
    }
    expect(() => defineSection({ ...base, type: 'Bad-Name', schemaVersion: 1, migrations: {} })).toThrow(/snake_case/)
    expect(() => defineSection({ ...base, type: 'x', schemaVersion: 0, migrations: {} })).toThrow(/schemaVersion/)
    expect(() => defineSection({ ...base, type: 'x', schemaVersion: 3, migrations: { 1: (p) => p } })).toThrow(
      /missing migration from v2/,
    )
    const d = defineSection({ ...base, type: 'x', schemaVersion: 1, migrations: {} })
    expect(() => createRegistry([d, d])).toThrow(/duplicate/)
  })
})

describe('renderable sections (invariant 6)', () => {
  interface S {
    id: string
    enabled: boolean
    position: number
    visibleFrom: string | null
    visibleUntil: string | null
  }
  const s = (o: Partial<S>): S => ({ id: 'x', enabled: true, position: 0, visibleFrom: null, visibleUntil: null, ...o })
  const now = new Date('2026-06-01T00:00:00Z')
  it('drops disabled and out-of-window sections and orders by position', () => {
    const list = [
      s({ id: 'late', position: 3 }),
      s({ id: 'off', position: 1, enabled: false }),
      s({ id: 'future', position: 0, visibleFrom: '2026-07-01T00:00:00Z' }),
      s({ id: 'past', position: 0, visibleUntil: '2026-05-01T00:00:00Z' }),
      s({ id: 'edge', position: 2, visibleUntil: '2026-06-01T00:00:01Z' }),
      s({ id: 'first', position: 0 }),
    ]
    expect(renderableSections(list, now).map((x) => x.id)).toEqual(['first', 'edge', 'late'])
  })
  it('the end of the window is exclusive and the start inclusive', () => {
    expect(renderableSections([s({ visibleUntil: '2026-06-01T00:00:00Z' })], now)).toEqual([])
    expect(renderableSections([s({ visibleFrom: '2026-06-01T00:00:00Z' })], now)).toHaveLength(1)
  })
})

describe('shared blocks (SCT-04, CMP-05)', () => {
  const demo = defineSection({
    type: 'demo_shared',
    schemaVersion: 1,
    variants: ['a'],
    schema: z.object({ title: z.string().max(10), body: z.string() }),
    migrations: {},
    overridable: ['title'],
    limits: {},
    fixtures: {
      min: { title: 't', body: 'b' },
      typical: { title: 't', body: 'b' },
      max: { title: 't', body: 'b' },
      longText: { title: 't', body: 'b' },
    },
  })
  const reg = createRegistry([demo])
  const base = { id: 'a', type: 'demo_shared', schemaVersion: 1, position: 0, enabled: true, sharedBlockId: 'sb1' }

  it('an instance that uses a shared block carries no payload of its own; only declared fields can be overridden', () => {
    expect(reg.validate({ ...base, overrides: { title: 'Hi' } })).toEqual([])
    expect(reg.validate({ ...base })).toEqual([])
    expect(reg.validate({ ...base, overrides: { body: 'x' } }).map((i) => i.path)).toEqual(['overrides.body'])
  })
  it('overrides without a shared block are rejected', () => {
    const own = { id: 'a', type: 'demo_shared', schemaVersion: 1, position: 0, enabled: true }
    expect(
      reg.validate({ ...own, payload: { title: 't', body: 'b' }, overrides: { title: 'x' } }).map((i) => i.path),
    ).toEqual(['overrides'])
  })
  it('resolves the shared payload with the declared overrides and re-validates the result', () => {
    const shared = { title: 'Shared', body: 'Body' }
    expect(reg.resolveShared('demo_shared', shared, { title: 'Mine' })).toEqual({
      payload: { title: 'Mine', body: 'Body' },
      issues: [],
    })
    expect(reg.resolveShared('demo_shared', shared, { title: 'Way too long for the limit' }).issues[0]?.path).toBe(
      'payload.title',
    )
    const locked = reg.resolveShared('demo_shared', shared, { body: 'Hijack' })
    expect(locked.payload).toEqual(shared) // locked field is NOT applied
    expect(locked.issues.map((i) => i.path)).toEqual(['overrides.body'])
    expect(reg.resolveShared('nope', shared, {}).issues[0]?.path).toBe('type')
  })
})
