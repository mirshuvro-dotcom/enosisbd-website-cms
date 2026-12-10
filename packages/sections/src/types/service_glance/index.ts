import { z } from 'zod'
import { defineSection } from '../../define'
import { many, optText, text } from '../../fields'

/**
 * `service_glance` (template A "Service at a glance", Service_Page_Templates): a short fact sheet near the top of a Quick-Start page so a
 * buyer can qualify the offer in seconds. Kinds are a closed set so the same facts can feed structured data and comparison later.
 * PROPOSED guardrail (invariant 7: no unverified pricing, timelines or guarantees): `pricing` and `duration` are claims, so each such
 * row must carry `approvedBy`, naming who approved it (and where), or the section does not validate. Nothing here is a number the CMS
 * checks; it forces a human to say the claim was cleared. Rows with no claim (scope, deliverables, client involvement) need no approval.
 */
const KINDS = ['duration', 'scope', 'deliverables', 'client_involvement', 'pricing', 'format'] as const
const CLAIM_KINDS: readonly string[] = ['duration', 'pricing']

export const serviceGlance = defineSection({
  type: 'service_glance',
  schemaVersion: 1,
  label: 'Service at a glance',
  variants: ['list', 'cards'],
  schema: z.object({
    items: z
      .array(z.object({ kind: z.enum(KINDS), value: text(160), approvedBy: optText(120) }))
      .min(2)
      .max(6)
      .superRefine((items, ctx) => {
        items.forEach((it, i) => {
          if (CLAIM_KINDS.includes(it.kind) && !it.approvedBy)
            ctx.addIssue({
              code: 'custom',
              path: [i, 'approvedBy'],
              message: `A ${it.kind} must say who approved it (invariant 7: no unverified pricing or timelines).`,
            })
        })
        const kinds = items.map((i) => i.kind)
        if (new Set(kinds).size !== kinds.length)
          ctx.addIssue({ code: 'custom', message: 'Each kind may appear once.' })
      }),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: {
      items: [
        { kind: 'scope', value: 'One system, one decision.' },
        { kind: 'deliverables', value: 'A written report.' },
      ],
    },
    typical: {
      items: [
        { kind: 'duration', value: 'Two weeks', approvedBy: 'Delivery lead, 2026-12' },
        { kind: 'scope', value: 'One product area.' },
        { kind: 'deliverables', value: 'Report and roadmap.' },
        { kind: 'client_involvement', value: 'Two workshops and access to one lead.' },
      ],
    },
    max: {
      items: many(KINDS.length, (i) => ({
        kind: KINDS[i] as (typeof KINDS)[number],
        value: 'x'.repeat(160),
        approvedBy: 'x'.repeat(120),
      })),
    },
    longText: {
      items: [
        { kind: 'scope', value: 'A long scope statement that wraps over several lines on a very narrow screen.' },
        { kind: 'format', value: 'A long format statement that keeps going to test wrapping and spacing.' },
      ],
    },
  },
})
