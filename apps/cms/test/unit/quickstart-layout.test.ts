import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderQuickStart } from '@enosis/ui'
import { describe, expect, it } from 'vitest'

const load = (name: string) =>
  JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../../data/seed', name), 'utf8')) as {
    h1: string
    summary: string
    sections: { blockType: string; anchor: string; payload: Record<string, unknown> }[]
  }

describe.each(['ai-readiness-assessment.json', 'rapid-qa-automated-testing-setup.json'])(
  'Quick-Start layout for %s',
  (file) => {
    const page = load(file)
    const html = renderQuickStart({
      h1: page.h1,
      summary: page.summary,
      sections: page.sections.map((s, i) => ({
        id: `s${String(i)}`,
        anchor: s.anchor,
        type: s.blockType,
        data:
          s.blockType === 'hero'
            ? { ...s.payload, primary: { label: 'Book a call', targetRef: 'c' } }
            : s.blockType === 'cta_block'
              ? { ...s.payload, cta: { label: 'Talk to us', targetRef: 'c' } }
              : s.payload,
      })),
      resolve: (id) => (id === 'c' ? '/contact' : undefined),
      fallback: () => '<!-- unlaid section -->',
    })
    it('uses the shared structure: one H1, hero action, glance panel, titled bands, closing action', () => {
      expect(html.match(/<h1>/g)).toHaveLength(1)
      expect(html).toContain('class="assessment-price"')
      expect(html).toContain('<a href="/contact" class="button">Book a call</a>')
      for (const heading of [
        'What it is',
        'Who it is for',
        'What you receive',
        'How it works',
        'Frequently asked questions',
      ])
        expect(html).toContain(`<h2>${heading}</h2>`)
      expect(html).not.toContain('unlaid section')
    })
    it('escapes content', () => {
      expect(
        renderQuickStart({ h1: '<b>x</b>', summary: '', sections: [], resolve: () => undefined, fallback: () => '' }),
      ).toContain('&lt;b&gt;x&lt;/b&gt;')
    })
  },
)
