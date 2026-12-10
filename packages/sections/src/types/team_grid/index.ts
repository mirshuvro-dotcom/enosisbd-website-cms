import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many } from '../../fields'

/**
 * doc 05 §2 `team_grid`: people, at most 24, each an author entity (MOD-03) picked by the editor in the order shown. Only the
 * reference is stored here. At publish the snapshot builder copies the person's name, role title and VERIFIED credentials from
 * the entity (never unverified ones, never the bio or links: PROPOSED default until the author review flow and photo delivery
 * are decided). An author that no longer exists blocks the publish with a named finding.
 */
export const teamGrid = defineSection({
  type: 'team_grid',
  schemaVersion: 1,
  label: 'Team',
  variants: ['grid'],
  schema: z.object({
    people: z
      .array(z.object({ authorRef: entityId }))
      .min(1)
      .max(24)
      .refine((a) => new Set(a.map((i) => i.authorRef)).size === a.length, {
        error: 'Each person can be listed only once.',
      }),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { people: [{ authorRef: 'a1' }] },
    typical: { people: [{ authorRef: 'a1' }, { authorRef: 'a2' }, { authorRef: 'a3' }] },
    max: { people: many(24, (i) => ({ authorRef: `author-${String(i + 1)}` })) },
    longText: { people: [{ authorRef: 'x'.repeat(64) }] },
  },
})
