import { z } from 'zod'
import { defineSection } from '../../define'
import { optText, text } from '../../fields'

/**
 * doc 05 §2 `contact_details`: how to reach the company. PROPOSED defaults: every field is an optional OVERRIDE: what is left empty is
 * filled from the company details in site settings when the page is rendered (one edit updates every page). The snapshot builder
 * refuses a block that would show nothing (no email or phone here or in settings). Shown as visible text only; Organization markup comes from approved visible facts
 * (invariant 9), never from here alone. Contact data that must be identical site-wide belongs in site settings (SET-01).
 */
export const contactDetails = defineSection({
  type: 'contact_details',
  schemaVersion: 1,
  label: 'Contact',
  variants: ['standard'],
  schema: z.object({
    heading: optText(80),
    email: z.email().max(120).optional(),
    phone: optText(40),
    address: z.array(text(120)).max(5).optional(),
    hours: optText(120),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: {},
    typical: {
      heading: 'Contact us',
      email: 'hello@example.test',
      phone: '+000 0000 0000',
      address: ['1 Example Road', 'Example City'],
      hours: 'Mon-Fri, 09:00-17:00',
    },
    max: {
      heading: 'h'.repeat(80),
      email: `${'e'.repeat(60)}@example.test`,
      phone: 'p'.repeat(40),
      address: Array.from({ length: 5 }, () => 'a'.repeat(120)),
      hours: 'h'.repeat(120),
    },
    longText: {
      email: 'delivery.team@example.test',
      heading: 'How to reach the delivery team about a new project or an existing one',
      phone: '+000 0000 0000 ext. 123',
      hours: 'Monday to Thursday 09:00-17:30, Friday 09:00-13:00, closed on public holidays',
    },
  },
})
