import { z } from 'zod'
import { defineSection } from '../../define'
import { many, optText, text } from '../../fields'

/**
 * doc 05 §2 `office_list`: locations with structured address, phone and hours. PROPOSED defaults: 1-8 offices; name and at least
 * one address line required; phone, hours and email optional. The content is entered here, so it is reviewed with the page;
 * company-wide contact details that must stay identical everywhere belong in site settings (SET-01), not copied into sections.
 */
export const officeList = defineSection({
  type: 'office_list',
  schemaVersion: 1,
  label: 'Offices',
  variants: ['list'],
  schema: z.object({
    offices: z
      .array(
        z.object({
          name: text(80),
          address: z.array(text(120)).min(1).max(5),
          phone: optText(40),
          email: z.email().max(120).optional(),
          hours: optText(120),
        }),
      )
      .min(1)
      .max(8),
  }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { offices: [{ name: 'Head office', address: ['1 Example Road'] }] },
    typical: {
      offices: many(2, (i) => ({
        name: `Office ${String(i + 1)}`,
        address: ['1 Example Road', 'Example City'],
        phone: '+000 0000 0000',
        email: 'office@example.test',
        hours: 'Mon-Fri, 09:00-17:00',
      })),
    },
    max: {
      offices: many(8, () => ({
        name: 'n'.repeat(80),
        address: many(5, () => 'a'.repeat(120)),
        phone: 'p'.repeat(40),
        email: `${'e'.repeat(60)}@example.test`,
        hours: 'h'.repeat(120),
      })),
    },
    longText: {
      offices: [
        {
          name: 'A regional delivery office with a long descriptive name',
          address: ['Building 12, Floor 4, A Very Long Street Name That Wraps', 'A District With A Long Name', 'City'],
          hours: 'Monday to Thursday 09:00-17:30, Friday 09:00-13:00, closed on public holidays',
        },
      ],
    },
  },
})
