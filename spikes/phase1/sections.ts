// SPK-01: ONE Zod registry shared by admin validation, publish validator and (later) web.
import { z } from 'zod'
export const REGISTRY = {
  hero: { version: 1, variants: ['standard', 'split-media', 'compact', 'conversion'], schema: z.object({ lede: z.string().max(220), ctaLabel: z.string().min(1).max(40) }) },
  direct_summary: { version: 1, variants: ['standard', 'callout'], schema: z.object({ text: z.string().min(20).max(600) }) },
  challenges: { version: 1, variants: ['pairs', 'list'], schema: z.object({ pairs: z.array(z.object({ problem: z.string().max(120), response: z.string().max(300) })).min(3).max(6) }) },
  faq: { version: 1, variants: ['accordion', 'plain'], schema: z.object({ items: z.array(z.object({ q: z.string(), a: z.string() })).min(4).max(6) }) },
  deliverables: { version: 1, variants: ['checklist', 'cards'], schema: z.object({ items: z.array(z.object({ title: z.string().max(160) })).min(3).max(10) }) },
  cta_block: { version: 1, variants: ['standard', 'band'], schema: z.object({ headline: z.string().max(80) }) },
} as const
export type SectionType = keyof typeof REGISTRY
export function validateSection(type: string, variant: string | undefined, data: unknown): string | true {
  const r = (REGISTRY as any)[type]; if (!r) return `unknown section type ${type}`
  if (variant && !r.variants.includes(variant)) return `variant "${variant}" not allowed for ${type}`
  const p = r.schema.safeParse(data); return p.success ? true : p.error.issues.map((i: any) => `${i.path.join('.')}: ${i.message}`).join('; ')
}
