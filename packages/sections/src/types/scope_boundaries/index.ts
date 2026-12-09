import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/** doc 05 §2 `scope_boundaries`: two lists of ≤8, included and not included. */
export const scopeBoundaries = defineSection({
  type: 'scope_boundaries',
  schemaVersion: 1,
  label: 'Scope',
  variants: ['two-column'],
  schema: z.object({ included: z.array(text(200)).min(1).max(8), excluded: z.array(text(200)).min(1).max(8) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { included: ['Assessment'], excluded: ['Implementation'] },
    typical: { included: ['Assessment', 'Roadmap'], excluded: ['Hosting', 'Licences'] },
    max: { included: many(8, () => 'x'.repeat(200)), excluded: many(8, () => 'x'.repeat(200)) },
    longText: {
      included: ['A long included item that wraps in a narrow column'],
      excluded: ['A long excluded item that wraps in a narrow column'],
    },
  },
})
