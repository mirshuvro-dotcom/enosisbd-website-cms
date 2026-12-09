import { z } from 'zod'
import { defineSection } from '../../define'
import { many, optText, text } from '../../fields'

/**
 * doc 05 §2 `approach`: 3–7 steps. Duration is deliberately NOT a field: it may only be shown when approved, and there is
 * no approval mechanism for a free-text duration yet (claims need `approval_state`, invariant 7).
 */
export const approach = defineSection({
  type: 'approach',
  schemaVersion: 1,
  label: 'Our approach',
  variants: ['steps', 'timeline'],
  schema: z.object({
    steps: z
      .array(z.object({ title: text(80), text: text(240), deliverable: optText(120) }))
      .min(3)
      .max(7),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { steps: many(3, (i) => ({ title: `Step ${String(i + 1)}`, text: 'What happens.' })) },
    typical: {
      steps: many(5, (i) => ({
        title: `Phase ${String(i + 1)}`,
        text: 'What happens in this phase.',
        deliverable: 'A written plan',
      })),
    },
    max: { steps: many(7, () => ({ title: 'x'.repeat(80), text: 'x'.repeat(240), deliverable: 'x'.repeat(120) })) },
    longText: {
      steps: many(3, () => ({
        title: 'A long step title that wraps across lines',
        text: 'A long step description. '.repeat(8).trim(),
        deliverable: 'A long deliverable name that wraps',
      })),
    },
  },
})
