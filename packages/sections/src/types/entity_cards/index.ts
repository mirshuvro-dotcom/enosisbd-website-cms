import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many, optText } from '../../fields'

/** The kinds of page a hub listing can list. */
const ENTITY_CARD_SOURCES = ['service', 'industry', 'case_study', 'article'] as const

/**
 * doc 05 §2 `entity_cards`: a hub listing of every PUBLISHED entity of one kind. The editor picks the kind and may pin entities to
 * the front (in the order given); the rest follow alphabetically by title, so the order is deterministic. Variant `grouped` groups
 * services under their category (services only). Published only: a pin that is not published is dropped, never linked. At most
 * 100 cards are put in the snapshot; the site paginates above 24 (PROPOSED defaults: doc 05 gives no rule for the order or the
 * cap). A listing with nothing to show is omitted from the page, never rendered empty.
 */
export const entityCards = defineSection({
  type: 'entity_cards',
  schemaVersion: 1,
  label: 'Listing',
  variants: ['grid', 'list', 'grouped'],
  schema: z
    .object({
      source: z.enum(ENTITY_CARD_SOURCES),
      heading: optText(120),
      /** `own_category`: only services under THIS page's category (a service-category landing page, template D). Services only. */
      scope: z.enum(['all', 'own_category']).default('all'),
      pinned: z
        .array(z.object({ targetRef: entityId }))
        .max(24)
        .default([])
        .refine((a) => new Set(a.map((i) => i.targetRef)).size === a.length, {
          error: 'Each item can be pinned only once.',
        }),
    })
    .refine((p) => p.scope === 'all' || p.source === 'service', {
      error: 'Listing only this category applies to services.',
      path: ['scope'],
    }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { source: 'service' },
    // own_category is exercised by the builder tests: a category page lists its own services only.
    typical: { source: 'industry', heading: 'Industries we serve', pinned: [{ targetRef: 'p1' }] },
    max: {
      source: 'case_study',
      heading: 'x'.repeat(120),
      pinned: many(24, (i) => ({ targetRef: `pin-${String(i + 1)}` })),
    },
    longText: { source: 'article', heading: 'A long heading for a listing that has to wrap on a narrow screen' },
  },
})
