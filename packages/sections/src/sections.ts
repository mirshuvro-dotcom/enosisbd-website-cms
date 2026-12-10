import { createRegistry } from './registry'
import { approach } from './types/approach'
import { capabilities } from './types/capabilities'
import { caseCards } from './types/case_cards'
import { challenges } from './types/challenges'
import { comparisonTable } from './types/comparison_table'
import { ctaBlock } from './types/cta_block'
import { deliverables } from './types/deliverables'
import { contactDetails } from './types/contact_details'
import { entityCards } from './types/entity_cards'
import { governance } from './types/governance'
import { nextSteps } from './types/next_steps'
import { serviceGlance } from './types/service_glance'
import { teamModel } from './types/team_model'
import { whyEnosis } from './types/why_enosis'
import { mediaText } from './types/media_text'
import { offerVariants } from './types/offer_variants'
import { proofStrip } from './types/proof_strip'
import { teamGrid } from './types/team_grid'
import { testimonial } from './types/testimonial'
import { directSummary } from './types/direct_summary'
import { engagementModels } from './types/engagement_models'
import { faq } from './types/faq'
import { hero } from './types/hero'
import { offering } from './types/offering'
import { officeList } from './types/office_list'
import { outcomes } from './types/outcomes'
import { relatedIndustries } from './types/related_industries'
import { relatedInsights } from './types/related_insights'
import { relatedServices } from './types/related_services'
import { articleBody } from './types/article_body'
import { legalText } from './types/legal_text'
import { richText } from './types/rich_text'
import { scopeBoundaries } from './types/scope_boundaries'
import { stats } from './types/stats'
import { techStack } from './types/tech_stack'
import { useCases } from './types/use_cases'
import { whoItsFor } from './types/who_its_for'

/**
 * THE registry. Adding a section type = one folder under `types/` + one line here (SCT-01). SCT-02 registers the text/list
 * types of doc 05 §2 (plus `faq`, `stats`, `hero` and `cta_block`); media, CTA, form, proof, related-link and rich-text types wait for their dependencies, and the three service
 * templates wait for FND-01.
 */
export const SECTIONS = createRegistry([
  directSummary,
  challenges,
  offering,
  outcomes,
  capabilities,
  approach,
  deliverables,
  scopeBoundaries,
  whoItsFor,
  techStack,
  comparisonTable,
  engagementModels,
  useCases,
  faq,
  stats,
  hero,
  ctaBlock,
  relatedServices,
  relatedIndustries,
  relatedInsights,
  caseCards,
  richText,
  legalText,
  articleBody,
  officeList,
  contactDetails,
  testimonial,
  teamGrid,
  proofStrip,
  offerVariants,
  mediaText,
  entityCards,
  serviceGlance,
  governance,
  teamModel,
  nextSteps,
  whyEnosis,
])
