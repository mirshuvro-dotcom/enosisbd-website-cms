import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `capabilities`: ≤4 groups × ≤8 items. `grid` is limited to 6 items in total and is not the default (designer rule, checked by the validator). */
export const capabilities = defineSection({
  type: 'capabilities',
  schemaVersion: 1,
  label: 'Capabilities',
  variants: ['grouped', 'grid', 'table'],
  schema: z.object({
    groups: z
      .array(
        z.object({
          title: text(80),
          items: z
            .array(z.object({ title: text(80), text: text(200) }))
            .min(1)
            .max(8),
        }),
      )
      .min(1)
      .max(4),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { groups: [{ title: 'Build', items: [{ title: 'APIs', text: 'Typed REST and events.' }] }] },
    typical: {
      groups: many(2, (g) => ({
        title: `Group ${String(g + 1)}`,
        items: many(3, (i) => ({ title: `Capability ${String(i + 1)}`, text: 'What it covers.' })),
      })),
    },
    max: {
      groups: many(4, () => ({
        title: 'x'.repeat(80),
        items: many(8, () => ({ title: 'x'.repeat(80), text: 'x'.repeat(200) })),
      })),
    },
    longText: {
      groups: [
        {
          title: 'A group title that is long enough to wrap',
          items: many(2, () => ({
            title: 'A long capability title that wraps',
            text: 'A long capability description. '.repeat(6).trim(),
          })),
        },
      ],
    },
  },
})
