import { describe, expect, it } from 'vitest'
import { SERVICE_VARIANTS, isServiceVariant, serviceTemplateKey, visibleOffers } from '../src/service-rules'

describe('service variants (MOD-02, doc 05 §4)', () => {
  it('has exactly the three provisional variants', () => {
    expect([...SERVICE_VARIANTS]).toEqual(['standard', 'technical', 'conversion'])
    expect(isServiceVariant('technical')).toBe(true)
    expect(isServiceVariant('Standard')).toBe(false)
    expect(isServiceVariant(undefined)).toBe(false)
  })
  it('derives template_key = "service-" + variant', () => {
    expect(SERVICE_VARIANTS.map(serviceTemplateKey)).toEqual([
      'service-standard',
      'service-technical',
      'service-conversion',
    ])
  })
})

describe('visibleOffers: bundled offers render only on the parent, enabled only, suppressed when empty', () => {
  const o = (name: string, displayOrder: number, enabled = true) => ({ name, displayOrder, enabled })
  it('drops disabled offers and orders by displayOrder then name', () => {
    expect(visibleOffers([o('B', 2), o('Z', 1), o('A', 1), o('Off', 0, false)]).map((x) => x.name)).toEqual([
      'A',
      'Z',
      'B',
    ])
  })
  it('returns an empty list (section suppressed) when nothing is enabled', () => {
    expect(visibleOffers([o('x', 0, false)])).toEqual([])
    expect(visibleOffers([])).toEqual([])
  })
  it('does not mutate its input', () => {
    const input = [o('B', 2), o('A', 1)]
    visibleOffers(input)
    expect(input.map((x) => x.name)).toEqual(['B', 'A'])
  })
})
