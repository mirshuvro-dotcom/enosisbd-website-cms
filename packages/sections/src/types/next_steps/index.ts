import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/**
 * `next_steps` (template A "What happens after" and template C "Onboarding and transition"): what follows the engagement or how it
 * starts. 2–6 steps {title, text}. Durations are deliberately NOT fields (no approval mechanism for a free-text duration yet; same
 * rule as `approach`).
 */
export const nextSteps = defineSection({
  type: 'next_steps',
  schemaVersion: 1,
  label: 'What happens next',
  variants: ['after', 'onboarding'],
  schema: z.object({
    steps: z
      .array(z.object({ title: text(80), text: text(240) }))
      .min(2)
      .max(6),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { steps: many(2, (i) => ({ title: `Step ${String(i + 1)}`, text: 'What happens.' })) },
    typical: { steps: many(4, (i) => ({ title: `Step ${String(i + 1)}`, text: 'What happens next.' })) },
    max: { steps: many(6, () => ({ title: 'x'.repeat(80), text: 'x'.repeat(240) })) },
    longText: {
      steps: many(2, () => ({
        title: 'A long step title that wraps over lines',
        text: 'A long description of the step. '.repeat(6).trim(),
      })),
    },
  },
})
