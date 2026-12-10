import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many, optText } from '../../fields'

/**
 * doc 05 §2 `related_industries`: Contextual links to industries, pinned + automatic, at most 6. The editor pins entities (optionally with their own link text,
 * at most 60 characters); automatic matches come from the related-content engine (REL-01) when the page is published, so nothing
 * here lists what is automatic. With no pins and no automatic match the section is omitted from the page, never shown empty.
 * Pins are entity references: resolved to published routes only (invariant 5).
 */
export const relatedIndustries = defineSection({
  type: 'related_industries',
  schemaVersion: 1,
  label: 'Related industries',
  references: (p) => (p as { pinned: { targetRef: string }[] }).pinned.map((i) => i.targetRef),
  variants: ['links'],
  schema: z.object({
    pinned: z
      .array(z.object({ targetRef: entityId, linkText: optText(60) }))
      .max(6)
      .default([])
      .refine((a) => new Set(a.map((i) => i.targetRef)).size === a.length, {
        error: 'Each item can be pinned only once.',
      }),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: {},
    typical: { pinned: [{ targetRef: 'p1' }] },
    max: { pinned: many(6, (i) => ({ targetRef: `pin-${String(i + 1)}`, linkText: 'l'.repeat(60) })) },
    longText: {
      pinned: [{ targetRef: 'p1', linkText: 'A link text close to the longest the layout has to hold' }],
    },
  },
})
