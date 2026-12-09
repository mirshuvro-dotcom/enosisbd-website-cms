import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many, text } from '../../fields'

/** doc 05 §2 `outcomes`: 3–6 outcomes (not claims). Evidence is a reference to an approved proof item; metrics only via approved proof. */
export const outcomes = defineSection({
  type: 'outcomes',
  schemaVersion: 1,
  label: 'Outcomes',
  references: (p) => (p as { items: { proofRef?: string }[] }).items.flatMap((i) => (i.proofRef ? [i.proofRef] : [])),
  variants: ['list', 'numbered'],
  schema: z.object({
    items: z
      .array(z.object({ statement: text(160), proofRef: entityId.optional() }))
      .min(3)
      .max(6),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: many(3, (i) => ({ statement: `Outcome ${String(i + 1)}` })) },
    typical: { items: many(4, (i) => ({ statement: `Teams ship ${String(i + 1)}x more predictably` })) },
    max: { items: many(6, () => ({ statement: 'x'.repeat(160), proofRef: 'proof-ref-1' })) },
    longText: {
      items: many(3, () => ({
        statement:
          'A long outcome statement that keeps going to test wrapping on narrow screens and in numbered layouts',
      })),
    },
  },
})
