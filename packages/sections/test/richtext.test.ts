import { describe, expect, it } from 'vitest'
import { parseInline } from '../src'

describe('inline markup (allowlisted nodes only)', () => {
  it('parses bold, italic, code and entity links in order; everything else stays plain text', () => {
    expect(parseInline('a **b** *c* `d` [e](ref:x1) <script>').nodes).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'bold', text: 'b' },
      { type: 'text', text: ' ' },
      { type: 'italic', text: 'c' },
      { type: 'text', text: ' ' },
      { type: 'code', text: 'd' },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'e', ref: 'x1' },
      { type: 'text', text: ' <script>' },
    ])
  })
  it('refuses a link to anything but an entity', () => {
    expect(parseInline('[x](javascript:alert(1))').error).toMatch(/entity/)
    expect(parseInline('[x](/relative)').error).toMatch(/entity/)
  })
})
