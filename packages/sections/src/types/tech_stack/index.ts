import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many, text } from '../../fields'

/** doc 05 §2 `tech_stack`: ≤24 technologies in total, grouped. Technologies are references (tags): there are no technology pages. */
export const techStack = defineSection({
  type: 'tech_stack',
  schemaVersion: 1,
  label: 'Technology',
  references: (p) => (p as { groups: { technologies: string[] }[] }).groups.flatMap((g) => g.technologies),
  variants: ['grouped', 'inline'],
  schema: z
    .object({
      groups: z
        .array(z.object({ title: text(60), technologies: z.array(entityId).min(1).max(24) }))
        .min(1)
        .max(8),
    })
    .refine((p) => p.groups.reduce((n, g) => n + g.technologies.length, 0) <= 24, {
      error: 'At most 24 technologies in total.',
      path: ['groups'],
    }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { groups: [{ title: 'Backend', technologies: ['t1'] }] },
    typical: {
      groups: [
        { title: 'Backend', technologies: ['t1', 't2'] },
        { title: 'Data', technologies: ['t3'] },
      ],
    },
    max: { groups: many(4, (g) => ({ title: 'x'.repeat(60), technologies: many(6, (i) => `t${String(g * 6 + i)}`) })) },
    longText: {
      groups: [{ title: 'A long group title that wraps over lines', technologies: many(12, (i) => `t${String(i)}`) }],
    },
  },
})
