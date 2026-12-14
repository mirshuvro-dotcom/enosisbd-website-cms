import * as migration_20261209_095915_initial from './20261209_095915_initial'
import * as migration_20261209_100500_baseline_publishing_ops from './20261209_100500_baseline_publishing_ops'
import * as migration_20261209_103922_mfa from './20261209_103922_mfa'
import * as migration_20261209_110000_audit_hardening from './20261209_110000_audit_hardening'
import * as migration_20261209_120919_mod_02_services from './20261209_120919_mod_02_services'
import * as migration_20261209_121500_mod02_constraints from './20261209_121500_mod02_constraints'
import * as migration_20261209_122212_mod_03_proof_entities from './20261209_122212_mod_03_proof_entities'
import * as migration_20261209_123000_mod03_constraints from './20261209_123000_mod03_constraints'
import * as migration_20261209_131201_mod_04_case_testimonial_article_page from './20261209_131201_mod_04_case_testimonial_article_page'
import * as migration_20261209_131500_mod04_constraints from './20261209_131500_mod04_constraints'
import * as migration_20261209_131733_mod_05_relations from './20261209_131733_mod_05_relations'
import * as migration_20261209_132000_mod05_constraints from './20261209_132000_mod05_constraints'
import * as migration_20261209_133000_rte01_route_rules from './20261209_133000_rte01_route_rules'
import * as migration_20261209_134000_wfl01_revisions from './20261209_134000_wfl01_revisions'
import * as migration_20261209_135349_sct_01_sections from './20261209_135349_sct_01_sections'
import * as migration_20261209_140503_nvg_01_nav_items from './20261209_140503_nvg_01_nav_items'
import * as migration_20261209_140700_nvg01_constraints from './20261209_140700_nvg01_constraints'
import * as migration_20261209_141555_sct_04_shared_blocks from './20261209_141555_sct_04_shared_blocks'
import * as migration_20261209_141700_sct04_constraints from './20261209_141700_sct04_constraints'
import * as migration_20261209_143021_sct_02_section_types from './20261209_143021_sct_02_section_types'
import * as migration_20261209_150000_pub02_publish from './20261209_150000_pub02_publish'
import * as migration_20261209_180149_wfl_03_version_no from './20261209_180149_wfl_03_version_no'
import * as migration_20261209_190000_rte03_redirect_draft from './20261209_190000_rte03_redirect_draft'
import * as migration_20261209_200000_api01_public_views from './20261209_200000_api01_public_views'
import * as migration_20261209_205451_media_01_media_collection from './20261209_205451_media_01_media_collection'
import * as migration_20261209_210000_med01_constraints from './20261209_210000_med01_constraints'
import * as migration_20261209_210325_set_01_site_settings from './20261209_210325_set_01_site_settings'
import * as migration_20261209_211000_set01_constraints from './20261209_211000_set01_constraints'
import * as migration_20261209_225534_sct_02b_faq_stats from './20261209_225534_sct_02b_faq_stats'

import * as migration_20261210_015942_sct_02c_hero_cta from './20261210_015942_sct_02c_hero_cta'
import * as migration_20261210_021236_sct_02d_related from './20261210_021236_sct_02d_related'
import * as migration_20261210_021752_sct_02e_case_cards from './20261210_021752_sct_02e_case_cards'
import * as migration_20261210_030242_sct_02f_rich_text from './20261210_030242_sct_02f_rich_text'
import * as migration_20261210_030921_sct_02g_contact from './20261210_030921_sct_02g_contact'
import * as migration_20261210_042416_sct_02h_testimonial from './20261210_042416_sct_02h_testimonial'
import * as migration_20261210_043155_sct_02i_team_grid from './20261210_043155_sct_02i_team_grid'
import * as migration_20261210_043858_sct_02j_proof_strip from './20261210_043858_sct_02j_proof_strip'
import * as migration_20261210_044552_sct_02k_offer_variants from './20261210_044552_sct_02k_offer_variants'
import * as migration_20261210_045740_sct_02l_media_text from './20261210_045740_sct_02l_media_text'
import * as migration_20261210_050442_sct_02m_entity_cards from './20261210_050442_sct_02m_entity_cards'
import * as migration_20261210_103057_sct_templates from './20261210_103057_sct_templates'
import * as migration_20261211_100000_roles_enum from './20261211_100000_roles_enum'
import * as migration_20261211_100100_roles_override from './20261211_100100_roles_override'
import * as migration_20261214_100000_self_review_reason_optional from './20261214_100000_self_review_reason_optional'
import * as migration_20261214_110000_nav_drop_testimonials_expertise from './20261214_110000_nav_drop_testimonials_expertise'

export const migrations = [
  {
    up: migration_20261209_095915_initial.up,
    down: migration_20261209_095915_initial.down,
    name: '20261209_095915_initial',
  },
  {
    up: migration_20261209_100500_baseline_publishing_ops.up,
    down: migration_20261209_100500_baseline_publishing_ops.down,
    name: '20261209_100500_baseline_publishing_ops',
  },
  {
    up: migration_20261209_103922_mfa.up,
    down: migration_20261209_103922_mfa.down,
    name: '20261209_103922_mfa',
  },
  {
    up: migration_20261209_110000_audit_hardening.up,
    down: migration_20261209_110000_audit_hardening.down,
    name: '20261209_110000_audit_hardening',
  },
  {
    up: migration_20261209_120919_mod_02_services.up,
    down: migration_20261209_120919_mod_02_services.down,
    name: '20261209_120919_mod_02_services',
  },
  {
    up: migration_20261209_121500_mod02_constraints.up,
    down: migration_20261209_121500_mod02_constraints.down,
    name: '20261209_121500_mod02_constraints',
  },
  {
    up: migration_20261209_122212_mod_03_proof_entities.up,
    down: migration_20261209_122212_mod_03_proof_entities.down,
    name: '20261209_122212_mod_03_proof_entities',
  },
  {
    up: migration_20261209_123000_mod03_constraints.up,
    down: migration_20261209_123000_mod03_constraints.down,
    name: '20261209_123000_mod03_constraints',
  },
  {
    up: migration_20261209_131201_mod_04_case_testimonial_article_page.up,
    down: migration_20261209_131201_mod_04_case_testimonial_article_page.down,
    name: '20261209_131201_mod_04_case_testimonial_article_page',
  },
  {
    up: migration_20261209_131500_mod04_constraints.up,
    down: migration_20261209_131500_mod04_constraints.down,
    name: '20261209_131500_mod04_constraints',
  },
  {
    up: migration_20261209_131733_mod_05_relations.up,
    down: migration_20261209_131733_mod_05_relations.down,
    name: '20261209_131733_mod_05_relations',
  },
  {
    up: migration_20261209_132000_mod05_constraints.up,
    down: migration_20261209_132000_mod05_constraints.down,
    name: '20261209_132000_mod05_constraints',
  },
  {
    up: migration_20261209_133000_rte01_route_rules.up,
    down: migration_20261209_133000_rte01_route_rules.down,
    name: '20261209_133000_rte01_route_rules',
  },
  {
    up: migration_20261209_134000_wfl01_revisions.up,
    down: migration_20261209_134000_wfl01_revisions.down,
    name: '20261209_134000_wfl01_revisions',
  },
  {
    up: migration_20261209_135349_sct_01_sections.up,
    down: migration_20261209_135349_sct_01_sections.down,
    name: '20261209_135349_sct_01_sections',
  },
  {
    up: migration_20261209_140503_nvg_01_nav_items.up,
    down: migration_20261209_140503_nvg_01_nav_items.down,
    name: '20261209_140503_nvg_01_nav_items',
  },
  {
    up: migration_20261209_140700_nvg01_constraints.up,
    down: migration_20261209_140700_nvg01_constraints.down,
    name: '20261209_140700_nvg01_constraints',
  },
  {
    up: migration_20261209_141555_sct_04_shared_blocks.up,
    down: migration_20261209_141555_sct_04_shared_blocks.down,
    name: '20261209_141555_sct_04_shared_blocks',
  },
  {
    up: migration_20261209_141700_sct04_constraints.up,
    down: migration_20261209_141700_sct04_constraints.down,
    name: '20261209_141700_sct04_constraints',
  },
  {
    up: migration_20261209_143021_sct_02_section_types.up,
    down: migration_20261209_143021_sct_02_section_types.down,
    name: '20261209_143021_sct_02_section_types',
  },
  {
    up: migration_20261209_150000_pub02_publish.up,
    down: migration_20261209_150000_pub02_publish.down,
    name: '20261209_150000_pub02_publish',
  },
  {
    up: migration_20261209_180149_wfl_03_version_no.up,
    down: migration_20261209_180149_wfl_03_version_no.down,
    name: '20261209_180149_wfl_03_version_no',
  },
  {
    up: migration_20261209_190000_rte03_redirect_draft.up,
    down: migration_20261209_190000_rte03_redirect_draft.down,
    name: '20261209_190000_rte03_redirect_draft',
  },
  {
    up: migration_20261209_200000_api01_public_views.up,
    down: migration_20261209_200000_api01_public_views.down,
    name: '20261209_200000_api01_public_views',
  },
  {
    up: migration_20261209_205451_media_01_media_collection.up,
    down: migration_20261209_205451_media_01_media_collection.down,
    name: '20261209_205451_media_01_media_collection',
  },
  {
    up: migration_20261209_210000_med01_constraints.up,
    down: migration_20261209_210000_med01_constraints.down,
    name: '20261209_210000_med01_constraints',
  },
  {
    up: migration_20261209_210325_set_01_site_settings.up,
    down: migration_20261209_210325_set_01_site_settings.down,
    name: '20261209_210325_set_01_site_settings',
  },
  {
    up: migration_20261209_211000_set01_constraints.up,
    down: migration_20261209_211000_set01_constraints.down,
    name: '20261209_211000_set01_constraints',
  },
  {
    up: migration_20261209_225534_sct_02b_faq_stats.up,
    down: migration_20261209_225534_sct_02b_faq_stats.down,
    name: '20261209_225534_sct_02b_faq_stats',
  },
  {
    up: migration_20261210_015942_sct_02c_hero_cta.up,
    down: migration_20261210_015942_sct_02c_hero_cta.down,
    name: '20261210_015942_sct_02c_hero_cta',
  },
  {
    up: migration_20261210_021236_sct_02d_related.up,
    down: migration_20261210_021236_sct_02d_related.down,
    name: '20261210_021236_sct_02d_related',
  },
  {
    up: migration_20261210_021752_sct_02e_case_cards.up,
    down: migration_20261210_021752_sct_02e_case_cards.down,
    name: '20261210_021752_sct_02e_case_cards',
  },
  {
    up: migration_20261210_030242_sct_02f_rich_text.up,
    down: migration_20261210_030242_sct_02f_rich_text.down,
    name: '20261210_030242_sct_02f_rich_text',
  },
  {
    up: migration_20261210_030921_sct_02g_contact.up,
    down: migration_20261210_030921_sct_02g_contact.down,
    name: '20261210_030921_sct_02g_contact',
  },
  {
    up: migration_20261210_042416_sct_02h_testimonial.up,
    down: migration_20261210_042416_sct_02h_testimonial.down,
    name: '20261210_042416_sct_02h_testimonial',
  },
  {
    up: migration_20261210_043155_sct_02i_team_grid.up,
    down: migration_20261210_043155_sct_02i_team_grid.down,
    name: '20261210_043155_sct_02i_team_grid',
  },
  {
    up: migration_20261210_043858_sct_02j_proof_strip.up,
    down: migration_20261210_043858_sct_02j_proof_strip.down,
    name: '20261210_043858_sct_02j_proof_strip',
  },
  {
    up: migration_20261210_044552_sct_02k_offer_variants.up,
    down: migration_20261210_044552_sct_02k_offer_variants.down,
    name: '20261210_044552_sct_02k_offer_variants',
  },
  {
    up: migration_20261210_045740_sct_02l_media_text.up,
    down: migration_20261210_045740_sct_02l_media_text.down,
    name: '20261210_045740_sct_02l_media_text',
  },
  {
    up: migration_20261210_050442_sct_02m_entity_cards.up,
    down: migration_20261210_050442_sct_02m_entity_cards.down,
    name: '20261210_050442_sct_02m_entity_cards',
  },
  {
    up: migration_20261210_103057_sct_templates.up,
    down: migration_20261210_103057_sct_templates.down,
    name: '20261210_103057_sct_templates',
  },
  {
    up: migration_20261211_100000_roles_enum.up,
    down: migration_20261211_100000_roles_enum.down,
    name: '20261211_100000_roles_enum',
  },
  {
    up: migration_20261211_100100_roles_override.up,
    down: migration_20261211_100100_roles_override.down,
    name: '20261211_100100_roles_override',
  },
  {
    up: migration_20261214_100000_self_review_reason_optional.up,
    down: migration_20261214_100000_self_review_reason_optional.down,
    name: '20261214_100000_self_review_reason_optional',
  },
  {
    up: migration_20261214_110000_nav_drop_testimonials_expertise.up,
    down: migration_20261214_110000_nav_drop_testimonials_expertise.down,
    name: '20261214_110000_nav_drop_testimonials_expertise',
  },
]
