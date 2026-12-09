import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/**
 * doc 05 §2 `stats`: up to 6 verified company facts {value, unit, period, source}. PROPOSED defaults: a `label` is added (a bare
 * value has no meaning), and `period` and `source` are REQUIRED so no number can be published without where and when it holds
 * (invariant 7: never fabricate proof). Whether a figure may appear is still the approval workflow's call, not this schema's.
 */
export const stats = defineSection({
  type: 'stats',
  schemaVersion: 1,
  label: 'Facts',
  variants: ['row'],
  schema: z.object({
    items: z
      .array(
        z.object({
          label: text(80),
          value: text(24),
          unit: z.string().trim().max(24).optional(),
          period: text(40),
          source: text(160),
        }),
      )
      .min(1)
      .max(6),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: [{ label: 'Engineers', value: '100', period: 'As of 2026', source: 'HR records' }] },
    typical: {
      items: many(4, (i) => ({
        label: `Fact ${String(i + 1)}`,
        value: String((i + 1) * 10),
        unit: '+',
        period: 'As of 2026',
        source: 'Company records',
      })),
    },
    max: {
      items: many(6, () => ({
        label: 'l'.repeat(80),
        value: 'v'.repeat(24),
        unit: 'u'.repeat(24),
        period: 'p'.repeat(40),
        source: 's'.repeat(160),
      })),
    },
    longText: {
      items: many(3, () => ({
        label: 'A long label that wraps on a narrow screen when it has to',
        value: '1,234,567',
        unit: 'projects',
        period: 'Between January 2020 and December 2025',
        source: 'Delivery records, reviewed by the head of delivery for this page',
      })),
    },
  },
})
