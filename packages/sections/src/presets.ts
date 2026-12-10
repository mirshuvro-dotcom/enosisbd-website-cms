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
 * The SERVICE templates, from the owner's Service_Page_Templates brief (FND-01, doc 12), adapted to this architecture: A `quickstart`,
 * B `technical`, C `engagement`, and D the category landing page. Still PROVISIONAL until the owner and design lead sign off. Rules:
 * `required` is enforced at publish (PUB-TPL-001); `on`/`off` are allowed, seeded or not; `forbidden` blocks. Proof sections
 * (`case_cards`, `testimonial`, `proof_strip`, `stats`) are `off`, never `required`: the brief wants them, but a page must not be
 * unpublishable because no approved case exists yet, and an empty one is never rendered (invariant 7: never fabricate proof).
 * Breadcrumbs, the H1, the last-reviewed date and JSON-LD are page-level (the route tree and `seo`), not sections. Types not registered
 * yet (`toc`, `form_embed`) are reported as pending. Replacing these with new sign-off is an edit here, not a schema change (ADR-007).
 */
const SERVICE_PRESETS: readonly Preset[] = [
  {
    // A. Quick-Start: a short, decision-ready offer page with one clear next step.
    key: 'service-quickstart',
    label: 'Service: Quick-Start offer',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('direct_summary', 'required'),
      e('service_glance', 'required'),
      e('challenges', 'required'),
      e('who_its_for', 'required'),
      e('offering', 'required'),
      e('deliverables', 'required'),
      e('approach', 'required', { variant: 'steps' }),
      e('outcomes', 'on'),
      e('offer_variants', 'off'),
      e('scope_boundaries', 'on'),
      e('proof_strip', 'off'),
      e('case_cards', 'off'),
      e('testimonial', 'off'),
      e('next_steps', 'required', { variant: 'after' }),
      e('related_services', 'required'),
      e('faq', 'required'),
      e('cta_block', 'required', { variant: 'band' }),
      e('form_embed', 'required'),
      e('toc', 'forbidden'),
      e('comparison_table', 'forbidden'),
      e('tech_stack', 'forbidden'),
    ],
  },
  {
    // B. Technical service: depth for an evaluating engineering or procurement reader.
    key: 'service-technical',
    label: 'Service: technical',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('stats', 'off'),
      e('direct_summary', 'required'),
      e('toc', 'on'),
      e('challenges', 'required'),
      e('capabilities', 'required'),
      e('use_cases', 'on'),
      e('case_cards', 'off'),
      e('outcomes', 'on'),
      e('tech_stack', 'required'),
      e('deliverables', 'on'),
      e('approach', 'required', { variant: 'timeline' }),
      e('governance', 'required'),
      e('comparison_table', 'off'),
      e('engagement_models', 'on'),
      e('why_enosis', 'on'),
      e('testimonial', 'off'),
      e('offer_variants', 'off'),
      e('related_services', 'required'),
      e('related_industries', 'off'),
      e('related_insights', 'off'),
      e('faq', 'required'),
      e('cta_block', 'required'),
      e('form_embed', 'required'),
      e('who_its_for', 'forbidden'),
      e('service_glance', 'forbidden'),
    ],
  },
  {
    // C. Engineering teams and managed services: trust, continuity, governance.
    key: 'service-engagement',
    label: 'Service: engineering teams and managed services',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('stats', 'off'),
      e('direct_summary', 'required'),
      e('challenges', 'required'),
      e('capabilities', 'required'),
      e('team_model', 'required'),
      e('engagement_models', 'required'),
      e('next_steps', 'required', { variant: 'onboarding' }),
      e('governance', 'required'),
      e('case_cards', 'off'),
      e('testimonial', 'off'),
      e('why_enosis', 'on'),
      e('related_services', 'required'),
      e('faq', 'required'),
      e('cta_block', 'required'),
      e('form_embed', 'required'),
      e('toc', 'forbidden'),
      e('service_glance', 'forbidden'),
      e('who_its_for', 'forbidden'),
    ],
  },
  {
    // D. Service category landing page: an internal-linking hub with crawlable links to its own services.
    key: 'service-category',
    label: 'Service category landing',
    first: 'hero',
    last: 'cta_block',
    entries: [
      e('hero', 'required'),
      e('direct_summary', 'required'),
      e('entity_cards', 'required', { variant: 'grid' }),
      e('challenges', 'required'),
      e('capabilities', 'required'),
      e('case_cards', 'off'),
      e('tech_stack', 'on'),
      e('related_insights', 'off'),
      e('faq', 'required'),
      e('cta_block', 'required'),
      e('form_embed', 'forbidden'),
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
