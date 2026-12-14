import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, many, text } from '../../fields'

const quickStartCard = z.object({
  serviceRef: entityId,
  title: text(100),
  description: text(240),
  deliverable: text(160),
  icon: z.enum(['readiness', 'prototype', 'code', 'architecture', 'quality', 'cloud']),
})
export type QuickStartCard = z.infer<typeof quickStartCard>
export const offeringPayload = z.object({
  text: text(2000),
  bullets: z.array(text(200)).max(8).default([]),
  quickStartCards: z.array(quickStartCard).max(6).optional(),
})

/** doc 05 §2 `offering`: narrative and scope bullets, with optional service cards for the homepage. */
export const offering = defineSection({
  type: 'offering',
  schemaVersion: 1,
  label: 'What we offer',
  variants: ['standard', 'two-column'],
  schema: offeringPayload,
  references: (data) =>
    (data as z.infer<typeof offeringPayload>).quickStartCards?.map(({ serviceRef }) => serviceRef) ?? [],
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { text: 'We build and operate your platform.' },
    typical: {
      text: 'We design, build and operate the platform.',
      bullets: ['Architecture review', 'Delivery pipeline', 'Run and support'],
    },
    max: {
      text: 'x'.repeat(2000),
      bullets: many(8, () => 'x'.repeat(200)),
      quickStartCards: many(6, (i) => ({
        serviceRef: `service-${String(i + 1)}`,
        title: 'x'.repeat(100),
        description: 'x'.repeat(240),
        deliverable: 'x'.repeat(160),
        icon: 'code',
      })),
    },
    longText: {
      text: 'A long description of the offering. '.repeat(40).trim(),
      bullets: many(8, (i) => `Bullet ${String(i + 1)} with a long wrapping label that tests narrow screens`),
    },
  },
})
