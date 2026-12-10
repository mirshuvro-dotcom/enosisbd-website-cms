import type { Preset } from './preset'

/**
 * Presets for the page templates of doc 05 §3 and §4. Types not yet registered (hero, faq, cta_block, …) are listed so the intended sequence is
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

/**
 * The three SERVICE templates, PROVISIONAL (FND-01: product + design sign-off still pending). They encode doc 05 §4 exactly, which was
 * derived from Spec §7 and checked against the public site (docs/phase-0/12): the original file arrived empty. "(O)" entries are allowed
 * but not seeded (`off`); required ones are enforced at publish (PUB-TPL-001). Types not registered yet (`toc`, `form_embed`) are
 * reported as pending, and a variant the registry does not have yet (`split-media`, `conversion` hero) falls back to the type's first
 * variant. Replacing these with the owner's file is an edit here, not a schema change (ADR-007).
 */
const SERVICE_PRESETS: readonly Preset[] = [
  {
    key: 'service-standard',
    label: 'Service: standard',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('direct_summary', 'required'),
      e('challenges', 'required'),
      e('offering', 'required'),
      e('outcomes', 'required'),
      e('capabilities', 'required'),
      e('approach', 'required'),
      e('case_cards', 'off'),
      e('testimonial', 'off'),
      e('related_industries', 'off'),
      e('related_services', 'off'),
      e('faq', 'off'),
      e('offer_variants', 'off'),
      e('cta_block', 'required', { variant: 'band' }),
      e('toc', 'forbidden'),
      e('comparison_table', 'forbidden'),
      e('who_its_for', 'forbidden'),
      e('deliverables', 'forbidden'),
    ],
  },
  {
    key: 'service-technical',
    label: 'Service: technical',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('direct_summary', 'required'),
      e('toc', 'required'),
      e('challenges', 'required'),
      e('offering', 'required'),
      e('capabilities', 'required'),
      e('tech_stack', 'required'),
      e('deliverables', 'required'),
      e('comparison_table', 'off'),
      e('approach', 'required', { variant: 'timeline' }),
      e('engagement_models', 'off'),
      e('case_cards', 'off'),
      e('related_services', 'off'),
      e('related_industries', 'off'),
      e('faq', 'off'),
      e('offer_variants', 'off'),
      e('cta_block', 'required'),
      e('who_its_for', 'forbidden'),
    ],
  },
  {
    key: 'service-conversion',
    label: 'Service: conversion',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('direct_summary', 'required'),
      e('who_its_for', 'required'),
      e('deliverables', 'required'),
      e('scope_boundaries', 'required'),
      e('approach', 'required', { variant: 'steps' }),
      e('offer_variants', 'off'),
      e('proof_strip', 'off'),
      e('case_cards', 'off'),
      e('related_services', 'required'),
      e('faq', 'off'),
      e('cta_block', 'required'),
      e('form_embed', 'required'),
      e('toc', 'forbidden'),
      e('comparison_table', 'forbidden'),
    ],
  },
]

export const PRESETS: readonly Preset[] = [
  ...SERVICE_PRESETS,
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
