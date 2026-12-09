import type { Preset } from './preset'

/**
 * Presets for the page templates of doc 05 §3 whose rows are fully specified. The three SERVICE templates (S/T/C) are NOT
 * defined here: the source file is empty (FND-01); doc 05 §4 is a proposal, and encoding it as enforced rules would make an
 * unconfirmed design binding. Types not yet registered (hero, faq, cta_block, …) are listed so the intended sequence is
 * recorded; they are reported as pending and enforced as soon as their section type exists (`pendingTypes`).
 * "Required (≥1 case)", "3–6 related services" and "FAQ 4–6" are COUNT rules inside those sections' own schemas.
 */
const e = (
  type: string,
  rule: 'required' | 'on' | 'off' | 'forbidden',
  extra: { variant?: string; max?: number } = {},
) => ({
  type,
  rule,
  ...extra,
})

export const PRESETS: readonly Preset[] = [
  {
    key: 'industry-detail',
    label: 'Industry detail',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('direct_summary', 'required'),
      e('challenges', 'required'),
      e('use_cases', 'required'),
      e('approach', 'on'),
      e('proof_strip', 'required'),
      e('related_services', 'required'),
      e('faq', 'required'),
      e('related_insights', 'on'),
      e('cta_block', 'required'),
    ],
  },
]

export const presetByKey = (key: string): Preset | undefined => PRESETS.find((p) => p.key === key)
