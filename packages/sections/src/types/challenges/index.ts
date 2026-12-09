import { z } from 'zod'
import { defineSection } from '../../define'

/** doc 05 §2 `challenges`: buyer problems → how we help. 3–6 pairs {problem ≤120, response ≤300}; variants pairs | list. */
const LIMITS = { minPairs: 3, maxPairs: 6, problem: 120, response: 300 } as const
const pair = z.object({
  problem: z.string().trim().min(1).max(LIMITS.problem),
  response: z.string().trim().min(1).max(LIMITS.response),
})
const text = (n: number) => 'x'.repeat(n)
const pairs = (n: number, p = 'Problem', r = 'Response') =>
  Array.from({ length: n }, (_, i) => ({ problem: `${p} ${String(i + 1)}`, response: `${r} ${String(i + 1)}` }))

export const challenges = defineSection({
  type: 'challenges',
  schemaVersion: 1,
  label: 'Challenges',
  variants: ['pairs', 'list'],
  schema: z.object({ pairs: z.array(pair).min(LIMITS.minPairs).max(LIMITS.maxPairs) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { pairs: pairs(LIMITS.minPairs) },
    typical: { pairs: pairs(4, 'Slow releases hide defects', 'We add automated checks to every pull request.') },
    max: {
      pairs: Array.from({ length: LIMITS.maxPairs }, () => ({
        problem: text(LIMITS.problem),
        response: text(LIMITS.response),
      })),
    },
    longText: {
      pairs: pairs(
        3,
        'A very long problem statement that wraps over several lines on a 320 px screen',
        'A long response that keeps going to test wrapping and spacing in both layouts',
      ),
    },
  },
})
