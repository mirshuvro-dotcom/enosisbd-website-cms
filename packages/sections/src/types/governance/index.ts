import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/**
 * `governance` (templates B and C: "Security, quality and governance", "Delivery governance", "Security and confidentiality"): the
 * controls and routines a technical or managed-service buyer's procurement and security teams ask about. 3–8 items {title, text}.
 * Variants pick the lead-in ("Security and confidentiality" / "Quality and testing" / "Delivery governance"); editors pick the variant,
 * not the words. This is a description of practices, NOT an assurance: a certification, audit result or SLA figure is a claim and
 * belongs in `stats`/`proof_strip` with a source (invariant 7). The validator cannot read free text, so reviewers must check it.
 */
export const governance = defineSection({
  type: 'governance',
  schemaVersion: 1,
  label: 'Security, quality and governance',
  variants: ['security', 'quality', 'delivery'],
  schema: z.object({
    items: z
      .array(z.object({ title: text(80), text: text(240) }))
      .min(3)
      .max(8),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { items: many(3, (i) => ({ title: `Practice ${String(i + 1)}`, text: 'How it works.' })) },
    typical: { items: many(5, (i) => ({ title: `Control ${String(i + 1)}`, text: 'What we do and when.' })) },
    max: { items: many(8, () => ({ title: 'x'.repeat(80), text: 'x'.repeat(240) })) },
    longText: {
      items: many(3, () => ({
        title: 'A long practice title that wraps',
        text: 'A long description of the practice. '.repeat(6).trim(),
      })),
    },
  },
})
