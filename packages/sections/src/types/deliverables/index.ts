import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `deliverables`: what you receive. 3–10 items. */
export const deliverables = defineSection({
  type: 'deliverables',
  schemaVersion: 1,
  label: 'Deliverables',
  variants: ['checklist', 'cards'],
  schema: z.object({
    items: z
      .array(z.object({ title: text(160) }))
      .min(3)
      .max(10),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: many(3, (i) => ({ title: `Deliverable ${String(i + 1)}` })) },
    typical: { items: many(5, (i) => ({ title: `Written report ${String(i + 1)}` })) },
    max: { items: many(10, () => ({ title: 'x'.repeat(160) })) },
    longText: {
      items: many(3, () => ({
        title: 'A long deliverable title that wraps over several lines on a very narrow screen',
      })),
    },
  },
})
