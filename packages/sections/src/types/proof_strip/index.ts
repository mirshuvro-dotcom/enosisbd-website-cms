import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many } from '../../fields'

/**
 * doc 05 §2 `proof_strip`: up to 4 verified metrics. Each item points at ONE approved result of a case study (`case_study.results`);
 * nothing about the metric is stored here. At publish the snapshot builder copies the statement, metric, source and approval state
 * from the result, and only for results that are approved, sourced, not expired and whose case study allows its use. A result that
 * is not showable blocks the publish with a named finding (invariant 7: never fabricate or leak proof).
 */
export const proofStrip = defineSection({
  type: 'proof_strip',
  schemaVersion: 1,
  label: 'Proof',
  variants: ['inline'],
  schema: z.object({
    items: z
      .array(z.object({ resultRef: entityId }))
      .min(1)
      .max(4)
      .refine((a) => new Set(a.map((i) => i.resultRef)).size === a.length, {
        error: 'Each result can be listed only once.',
      }),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: [{ resultRef: 'r1' }] },
    typical: { items: [{ resultRef: 'r1' }, { resultRef: 'r2' }] },
    max: { items: many(4, (i) => ({ resultRef: `result-${String(i + 1)}` })) },
    longText: { items: [{ resultRef: 'x'.repeat(64) }] },
  },
})
