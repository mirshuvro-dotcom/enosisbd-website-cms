import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, optText, text } from '../../fields'

/**
 * doc 05 §2 `offer_variants`: the bundled offers of the PARENT service, listed automatically from its enabled `service_offer`s
 * (ordered by `displayOrder`). The editor writes only an optional intro and may replace one offer's summary (`overrides`, by offer
 * id); names and engagement notes always come from the offer. Copied into the snapshot at publish. With no enabled offer, or on a
 * page that is not a service, the section is omitted from the page (suppress-empty rule, doc 05 §4), never rendered empty. No price
 * or duration field exists here, and offers are never routed (MOD-02).
 */
export const offerVariants = defineSection({
  type: 'offer_variants',
  schemaVersion: 1,
  label: 'Offers',
  variants: ['list', 'cards'],
  schema: z.object({
    intro: optText(300),
    overrides: z
      .array(z.object({ offerRef: entityId, summary: text(400) }))
      .max(8)
      .default([])
      .refine((a) => new Set(a.map((i) => i.offerRef)).size === a.length, {
        error: 'Each offer can be overridden only once.',
      }),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: {},
    typical: {
      intro: 'Choose the engagement that fits.',
      overrides: [{ offerRef: 'o1', summary: 'A tailored summary.' }],
    },
    max: {
      intro: 'x'.repeat(300),
      overrides: Array.from({ length: 8 }, (_, i) => ({
        offerRef: `offer-${String(i + 1)}`,
        summary: 'x'.repeat(400),
      })),
    },
    longText: { intro: 'A long introduction that explains how the offers differ. '.repeat(4).trim() },
  },
})
