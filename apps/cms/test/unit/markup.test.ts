import { describe, expect, it } from 'vitest'
import { toggleMark } from '../../src/admin/markup'

describe('rich-text toolbar markup', () => {
  it('wraps a selection and puts the selection back around the same words', () => {
    const r = toggleMark('Hello brave world', 6, 11, 'bold')
    expect(r).toEqual({ value: 'Hello **brave** world', start: 8, end: 13 })
  })
  it('a second click on the same selection removes the mark', () => {
    const once = toggleMark('Hello brave world', 6, 11, 'italic')
    const twice = toggleMark(once.value, once.start, once.end, 'italic')
    expect(twice.value).toBe('Hello brave world')
    expect([twice.start, twice.end]).toEqual([6, 11])
  })
  it('removes a mark that is inside the selection', () => {
    const r = toggleMark('a **b** c', 2, 7, 'bold')
    expect(r.value).toBe('a b c')
  })
  it('inserts an empty pair with the caret between when nothing is selected', () => {
    const r = toggleMark('ab', 1, 1, 'code')
    expect(r).toEqual({ value: 'a``b', start: 2, end: 2 })
  })
  it('does not treat bold as italic', () => {
    const r = toggleMark('**x**', 2, 3, 'italic')
    expect(r.value).toBe('***x***')
  })
})
