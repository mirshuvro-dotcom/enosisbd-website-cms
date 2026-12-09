import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `offering`: what is in scope. Narrative text + up to 8 bullets. */
export const offering = defineSection({
  type: 'offering',
  schemaVersion: 1,
  label: 'What we offer',
  variants: ['standard', 'two-column'],
  schema: z.object({ text: text(2000), bullets: z.array(text(200)).max(8).default([]) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { text: 'We build and operate your platform.' },
    typical: {
      text: 'We design, build and operate the platform.',
      bullets: ['Architecture review', 'Delivery pipeline', 'Run and support'],
    },
    max: { text: 'x'.repeat(2000), bullets: many(8, () => 'x'.repeat(200)) },
    longText: {
      text: 'A long description of the offering. '.repeat(40).trim(),
      bullets: many(8, (i) => `Bullet ${String(i + 1)} with a long wrapping label that tests narrow screens`),
    },
  },
})
