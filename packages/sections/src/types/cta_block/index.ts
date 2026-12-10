import { z } from 'zod'
import { defineSection } from '../../define'
import { cta, optText, text } from '../../fields'

/**
 * doc 05 §2 `cta_block`: the conversion close. doc 05 says "CTA / form ref"; the form reference arrives with LEAD-01 (a later,
 * reviewed schema version), so for now the block carries one CTA. PROPOSED defaults: headline required, supporting text optional.
 * One per page ("one primary CTA repeated", doc 05 §4).
 */
export const ctaBlock = defineSection({
  type: 'cta_block',
  schemaVersion: 1,
  label: 'Call to action',
  references: (p) => [(p as { cta: { targetRef: string } }).cta.targetRef],
  variants: ['standard', 'band'],
  schema: z.object({ headline: text(80), text: optText(200), cta }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { headline: 'Ready to talk?', cta: { label: 'Contact us', targetRef: 's1' } },
    typical: {
      headline: 'Ready to talk about your project?',
      text: 'Tell us what you need and an engineering lead will reply.',
      cta: { label: 'Contact us', targetRef: 's1' },
    },
    max: { headline: 'h'.repeat(80), text: 't'.repeat(200), cta: { label: 'c'.repeat(40), targetRef: 'r'.repeat(64) } },
    longText: {
      headline: 'A long closing headline that has to wrap on a phone screen without breaking',
      text: 'Supporting text that runs to several lines so the layout is checked with realistic length rather than a single short sentence.',
      cta: { label: 'Talk to an engineering lead', targetRef: 's1' },
    },
  },
})
