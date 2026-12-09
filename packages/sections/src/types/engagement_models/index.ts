import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `engagement_models`: ≤4 models {name, description ≤300, best-for}. No prices or durations. */
export const engagementModels = defineSection({
  type: 'engagement_models',
  schemaVersion: 1,
  label: 'Engagement models',
  variants: ['cards', 'table'],
  schema: z.object({
    items: z
      .array(z.object({ name: text(60), text: text(300), bestFor: text(120) }))
      .min(1)
      .max(4),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: [{ name: 'Dedicated team', text: 'A team that works only with you.', bestFor: 'Long programmes' }] },
    typical: {
      items: many(3, (i) => ({ name: `Model ${String(i + 1)}`, text: 'How it works.', bestFor: 'Teams that need it' })),
    },
    max: { items: many(4, () => ({ name: 'x'.repeat(60), text: 'x'.repeat(300), bestFor: 'x'.repeat(120) })) },
    longText: {
      items: many(2, () => ({
        name: 'A long model name',
        text: 'A long description. '.repeat(10).trim(),
        bestFor: 'A long best-for description that wraps',
      })),
    },
  },
})
