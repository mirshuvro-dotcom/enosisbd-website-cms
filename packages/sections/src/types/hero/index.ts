import { z } from 'zod'
import { defineSection } from '../../define'
import { cta, optText, text } from '../../fields'

/**
 * doc 05 §2 `hero`: the H1 area. The headline is the page's own H1 (single source), so it is NOT stored here. PROPOSED defaults:
 * `lede` and the primary CTA are required (a hero is never empty and always offers one way forward); the secondary CTA is optional
 * and must lead somewhere else than the primary (no competing duplicates). Variants `standard` and `compact` only: `split-media`
 * needs delivered media and `conversion` needs `form_embed` (LEAD-01), so they are added with those, as a reviewed variant change.
 */
export const hero = defineSection({
  type: 'hero',
  schemaVersion: 1,
  label: 'Hero',
  references: (p) => {
    const h = p as { primary: { targetRef: string }; secondary?: { targetRef: string } }
    return [h.primary.targetRef, ...(h.secondary ? [h.secondary.targetRef] : [])]
  },
  variants: ['standard', 'compact'],
  schema: z
    .object({
      eyebrow: optText(40),
      lede: text(220),
      primary: cta,
      secondary: cta.optional(),
    })
    .refine((h) => !h.secondary || h.secondary.targetRef !== h.primary.targetRef, {
      path: ['secondary', 'targetRef'],
      error: 'The secondary action must lead somewhere other than the primary one.',
    }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { lede: 'What we do, in one sentence.', primary: { label: 'Talk to us', targetRef: 's1' } },
    typical: {
      eyebrow: 'Software engineering',
      lede: 'Dedicated engineering teams that ship and support production software.',
      primary: { label: 'Talk to us', targetRef: 's1' },
      secondary: { label: 'See how we work', targetRef: 's2' },
    },
    max: {
      eyebrow: 'e'.repeat(40),
      lede: 'l'.repeat(220),
      primary: { label: 'p'.repeat(40), targetRef: 't'.repeat(64) },
      secondary: { label: 's'.repeat(40), targetRef: 'u'.repeat(64) },
    },
    longText: {
      eyebrow: 'Managed delivery for growing teams',
      lede: 'A long lede that wraps over several lines on a narrow screen, describing the offer in plain words without any claim that has not been approved for this page by its reviewers.',
      primary: { label: 'Talk to an engineering lead', targetRef: 's1' },
      secondary: { label: 'Read how engagements work', targetRef: 's2' },
    },
  },
})
