import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SECTIONS } from '@enosis/sections'
import { describe, expect, it } from 'vitest'

const file = resolve(import.meta.dirname, '../../../../data/seed/ai-readiness-assessment.json')
const content = JSON.parse(readFileSync(file, 'utf8')) as {
  h1: string
  seo: Record<string, string>
  sections: { blockType: string; variant: string; anchor: string; payload: unknown; enabled: boolean }[]
}

describe('AI readiness assessment page content (owner brief)', () => {
  const instances = content.sections.map((s, position) => ({
    id: `s${String(position)}`,
    type: s.blockType,
    schemaVersion: 1,
    position,
    enabled: s.enabled,
    anchor: s.anchor,
    variant: s.variant,
    // The importer adds the call-to-action targets (entity references); stand-ins keep the rest of the payload honest.
    payload:
      s.blockType === 'hero'
        ? { ...(s.payload as object), primary: { label: 'Book a 30-minute discovery call', targetRef: 'contact' } }
        : s.payload,
  }))

  it('every section satisfies its registered schema and the page list rules', () => {
    expect(SECTIONS.validatePage(instances)).toEqual([])
  })
  it('keeps the SEO fields inside the search-snippet limits', () => {
    expect(content.seo['metaTitle']?.length).toBeLessThanOrEqual(60)
    expect(content.seo['metaDescription']?.length).toBeLessThanOrEqual(160)
  })
  it('states no price or competitor figure that has not been approved', () => {
    expect(JSON.stringify(content)).not.toMatch(/\$\s?\d/)
  })
})
