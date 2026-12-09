import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many, text } from '../../fields'

/** doc 05 §2 `use_cases`: 3–8. Wording is "can build", never "delivered" without proof: the validator flags past-tense delivery claims. */
export const useCases = defineSection({
  type: 'use_cases',
  schemaVersion: 1,
  label: 'Use cases',
  references: (p) =>
    (p as { items: { serviceRef?: string }[] }).items.flatMap((i) => (i.serviceRef ? [i.serviceRef] : [])),
  variants: ['cards', 'list'],
  schema: z.object({
    items: z
      .array(z.object({ title: text(80), text: text(240), serviceRef: entityId.optional() }))
      .min(3)
      .max(8),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: many(3, (i) => ({ title: `Use case ${String(i + 1)}`, text: 'What we can build.' })) },
    typical: {
      items: many(5, (i) => ({
        title: `Use case ${String(i + 1)}`,
        text: 'We can build this for you.',
        serviceRef: 's1',
      })),
    },
    max: { items: many(8, () => ({ title: 'x'.repeat(80), text: 'x'.repeat(240), serviceRef: 's1' })) },
    longText: {
      items: many(3, () => ({
        title: 'A long use case title that wraps',
        text: 'A long description of what we can build. '.repeat(5).trim(),
      })),
    },
  },
})
