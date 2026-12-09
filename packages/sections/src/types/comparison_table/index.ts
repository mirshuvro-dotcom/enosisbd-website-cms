import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `comparison_table`: ≤5 columns × ≤8 rows, accessible table: every column needs a header, every row one cell per column. */
export const comparisonTable = defineSection({
  type: 'comparison_table',
  schemaVersion: 1,
  label: 'Comparison',
  variants: ['standard'],
  schema: z
    .object({
      columns: z
        .array(z.object({ header: text(60) }))
        .min(2)
        .max(5),
      rows: z
        .array(z.object({ cells: z.array(text(200)).min(2).max(5) }))
        .min(1)
        .max(8),
    })
    .refine((p) => p.rows.every((r) => r.cells.length === p.columns.length), {
      error: 'Every row needs one cell per column.',
      path: ['rows'],
    }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { columns: [{ header: 'Option' }, { header: 'Trade-off' }], rows: [{ cells: ['Managed', 'Less control'] }] },
    typical: {
      columns: many(3, (i) => ({ header: `Option ${String(i + 1)}` })),
      rows: many(4, () => ({ cells: ['a', 'b', 'c'] })),
    },
    max: {
      columns: many(5, () => ({ header: 'x'.repeat(60) })),
      rows: many(8, () => ({ cells: many(5, () => 'x'.repeat(200)) })),
    },
    longText: {
      columns: many(3, () => ({ header: 'A long column header that wraps' })),
      rows: many(2, () => ({
        cells: many(3, () => 'A long cell that wraps on a narrow screen and in a scrolling table'),
      })),
    },
  },
})
