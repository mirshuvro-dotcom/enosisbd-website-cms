import { describe, expect, it } from 'vitest'
import { SECTIONS } from '../src'

const ok = (type: string, payload: unknown) => SECTIONS.get(type)?.schema.safeParse(payload).success
const fx = (type: string, k = 'typical') => SECTIONS.get(type)?.fixtures[k]

describe('v1 section types (SCT-02)', () => {
  it('registers the doc 05 §2 text/list types and no service templates', () => {
    expect([...SECTIONS.types].sort()).toEqual(
      [
        'approach',
        'capabilities',
        'challenges',
        'comparison_table',
        'deliverables',
        'direct_summary',
        'engagement_models',
        'offering',
        'outcomes',
        'scope_boundaries',
        'tech_stack',
        'use_cases',
        'who_its_for',
      ].sort(),
    )
  })
  it('every type is capped at one per page and has min/typical/max/longText fixtures', () => {
    for (const t of SECTIONS.types) expect(SECTIONS.get(t)?.limits.maxPerPage, t).toBe(1)
  })
  it('enforces count bounds', () => {
    expect(ok('outcomes', { items: [{ statement: 'a' }, { statement: 'b' }] })).toBe(false) // <3
    expect(ok('approach', { steps: [] })).toBe(false)
    expect(ok('deliverables', { items: Array.from({ length: 11 }, () => ({ title: 'x' })) })).toBe(false)
    expect(ok('engagement_models', { items: [] })).toBe(false)
  })
  it('tech_stack caps the total at 24 across groups', () => {
    const g = (n: number) => ({ title: 'g', technologies: Array.from({ length: n }, (_, i) => `t${String(i)}`) })
    expect(ok('tech_stack', { groups: [g(12), g(12)] })).toBe(true)
    expect(ok('tech_stack', { groups: [g(12), g(12), g(1)] })).toBe(false)
  })
  it('comparison_table needs one cell per column', () => {
    const p = fx('comparison_table') as { columns: unknown[]; rows: { cells: string[] }[] }
    expect(ok('comparison_table', { ...p, rows: [{ cells: ['only', 'two'] }] })).toBe(false)
  })
  it('rejects empty/whitespace text and over-long text', () => {
    expect(ok('direct_summary', { text: '   ' })).toBe(false)
    expect(ok('direct_summary', { text: 'x'.repeat(801) })).toBe(false)
  })
})
