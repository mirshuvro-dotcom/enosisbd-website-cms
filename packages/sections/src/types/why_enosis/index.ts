import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/**
 * `why_enosis` (templates B and C "Why choose Enosis"): 3–6 differentiators {title, text}. Differentiators are claims about the company;
 * a number, certification or ranking must not be typed here: use `stats` (value, period, source) so it is sourced (invariant 7), and
 * this section carries only practices ("we assign a named delivery lead"). Reviewers check the prose; the schema cannot.
 */
export const whyEnosis = defineSection({
  type: 'why_enosis',
  schemaVersion: 1,
  label: 'Why choose us',
  variants: ['list', 'cards'],
  schema: z.object({
    items: z
      .array(z.object({ title: text(80), text: text(240) }))
      .min(3)
      .max(6),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: many(3, (i) => ({ title: `Reason ${String(i + 1)}`, text: 'Why it matters.' })) },
    typical: { items: many(4, (i) => ({ title: `Reason ${String(i + 1)}`, text: 'Why it matters.' })) },
    max: { items: many(6, () => ({ title: 'x'.repeat(80), text: 'x'.repeat(240) })) },
    longText: {
      items: many(3, () => ({
        title: 'A long reason title that wraps',
        text: 'A long explanation of the reason. '.repeat(6).trim(),
      })),
    },
  },
})
