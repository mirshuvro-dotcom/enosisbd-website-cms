import { z } from 'zod'
import { defineSection } from '../../define'
import { many, text } from '../../fields'

/**
 * doc 05 §2 `faq`: 4-6 buyer questions {question, answer-first answer}, each question unique, with the accountable reviewer and
 * review date. PROPOSED defaults (doc says only "reviewer, date"): the reviewer and the date are section-level and REQUIRED, so an
 * FAQ cannot be published without a named person and a date behind it; FAQPage markup is never promised (SEO builder decides).
 */
export const faq = defineSection({
  type: 'faq',
  schemaVersion: 1,
  label: 'FAQ',
  variants: ['accordion', 'plain'],
  schema: z
    .object({
      items: z
        .array(z.object({ question: text(160), answer: text(600) }))
        .min(4)
        .max(6),
      reviewedBy: text(80),
      reviewedOn: z.iso.date(),
    })
    .refine(
      (v) => new Set(v.items.map((i) => i.question.trim().toLowerCase())).size === v.items.length,
      'Each question must be unique.',
    ),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: {
      items: many(4, (i) => ({ question: `Question ${String(i + 1)}?`, answer: 'A direct answer.' })),
      reviewedBy: 'A. Reviewer',
      reviewedOn: '2026-01-15',
    },
    typical: {
      items: many(5, (i) => ({
        question: `What should we know about topic ${String(i + 1)}?`,
        answer: 'The short answer first, then the detail a buyer needs to decide.',
      })),
      reviewedBy: 'Head of Delivery',
      reviewedOn: '2026-01-15',
    },
    max: {
      items: many(6, (i) => ({ question: `${String(i)}${'q'.repeat(159)}`, answer: 'a'.repeat(600) })),
      reviewedBy: 'r'.repeat(80),
      reviewedOn: '2026-12-31',
    },
    longText: {
      items: many(4, (i) => ({
        question: `A long question number ${String(i + 1)} that wraps over several lines on a narrow screen?`,
        answer: 'A long answer that keeps going. '.repeat(15).trim(),
      })),
      reviewedBy: 'A reviewer with a long name and title',
      reviewedOn: '2026-06-30',
    },
  },
})
