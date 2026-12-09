import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `who_its_for`: ≤6 triggers and ≤4 "not a fit". Item length (≤200) is a proposed default. */
export const whoItsFor = defineSection({
  type: 'who_its_for',
  schemaVersion: 1,
  label: 'Who it is for',
  variants: ['standard'],
  schema: z.object({ triggers: z.array(text(200)).min(1).max(6), notAFit: z.array(text(200)).max(4).default([]) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { triggers: ['You are scaling fast'] },
    typical: {
      triggers: ['You are scaling fast', 'Your release cadence slowed'],
      notAFit: ['You need a one-off script'],
    },
    max: { triggers: many(6, () => 'x'.repeat(200)), notAFit: many(4, () => 'x'.repeat(200)) },
    longText: {
      triggers: ['A long trigger that describes a situation in several clauses so it wraps on narrow screens'],
      notAFit: ['A long reason this is not a fit that wraps on narrow screens'],
    },
  },
})
