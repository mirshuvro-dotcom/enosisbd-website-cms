import { z } from 'zod'
import { defineSection } from '../../define'
import { optText, text } from '../../fields'

/** doc 05 §2 `direct_summary`: answer-first summary (AEO-01). The 40–70 word target is a validator WARNING (VAL-01), not a schema limit. */
export const directSummary = defineSection({
  type: 'direct_summary',
  schemaVersion: 1,
  label: 'Summary',
  variants: ['standard', 'callout'],
  schema: z.object({ text: text(800), audience: optText(120), scope: optText(200) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { text: 'We run it for you.' },
    typical: {
      text: 'Managed delivery for teams that need a dependable engineering partner.',
      audience: 'CTOs and engineering leads',
      scope: 'Discovery to handover',
    },
    max: { text: 'x'.repeat(800), audience: 'x'.repeat(120), scope: 'x'.repeat(200) },
    longText: {
      text: 'A long answer-first summary that wraps over many lines on a 320 px screen '.repeat(8).trim(),
      audience: 'Heads of engineering at growing product companies',
    },
  },
})
