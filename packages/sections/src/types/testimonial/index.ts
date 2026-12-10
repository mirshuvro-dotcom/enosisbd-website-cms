import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId } from '../../fields'

/**
 * doc 05 §2 `testimonial`: one approved quote. The editor picks a testimonial entity (MOD-04); the quote, attribution and source are
 * NOT stored here. At publish the snapshot builder copies them in from the entity, and only when `testimonialShowable()` holds
 * (tied to a case or client, approved, sourced, unexpired). A testimonial that is not showable blocks the publish with a named
 * finding instead of being silently dropped (invariant 7: never fabricate or leak proof).
 */
export const testimonial = defineSection({
  type: 'testimonial',
  schemaVersion: 1,
  label: 'Testimonial',
  variants: ['standard'],
  schema: z.object({ testimonialRef: entityId }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { testimonialRef: 't' },
    typical: { testimonialRef: 'testimonial-1' },
    max: { testimonialRef: 'x'.repeat(64) },
    longText: { testimonialRef: 'testimonial-with-a-long-id' },
  },
})
