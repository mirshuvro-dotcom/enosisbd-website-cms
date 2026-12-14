# 05 · Section registry, templates and the three service templates

> **Status of the 3 service templates: PROVISIONAL.** The file `Service_Page_Templates.txt` arrived empty (0 bytes). Section 4 builds the three templates from the only description available — Spec §7 "standard, technical/detail-rich and conversion-focused" — plus the service content model (Spec §6) and service list. Because templates are **data presets over a closed section registry**, replacing them with the real document is an edit to `packages/sections/presets/service-*.ts` and a review of §4, not a schema change. Please re-send the file. **Update 2026-12-10:** the file is still empty; the templates below are now encoded as provisional presets (still unsigned), see [12](12-service-template-research.md).

## 1. Registry contract (Spec §4, CMP-01…06)

Each section type lives in `packages/sections/src/<type>/` with: `schema.ts` (Zod, current `schemaVersion`), `migrations.ts` (vN→vN+1, run lazily and in a Phase-1 data migration), `variants.ts` (closed enum), `limits.ts` (max items / length), `render` contract (props type consumed by `packages/ui`), `jsonld.ts` (optional contribution), `fixtures/` (min, typical, max, long-text, missing-image — used by unit, visual and a11y tests).

Common instance fields (DB: `cms.section_instance`): `id, type, schemaVersion, position, enabled, anchor?, variant?, payload, visible_from?, visible_until?, shared_block_id?, overrides`. Disabled/scheduled-out ⇒ absent from snapshot, TOC, JSON-LD, related output; no spacing artefacts because spacing belongs to the section wrapper (`.section + .section`), not to empty containers.

## 2. Section types (v1 catalogue)

Variants are designer-approved layouts; **no free-form CSS**. "Req" = counts toward PUB-BODY/PUB-TPL.

| Type | Purpose | Payload (key fields, limits) | Variants | JSON-LD / SEO role |
|---|---|---|---|---|
| `hero` | H1 area + primary CTA | eyebrow ≤40; headline = page H1 (single source); lede ≤220; primary/secondary `CTA`; media+alt | `standard`, `split-media`, `compact`, `conversion` | WebPage |
| `direct_summary` | Answer-first 40–70 word summary (AEO-01) | rich text 40–70 words (validator warns outside), audience, scope | `standard`, `callout` | feeds `description` |
| `challenges` | Buyer problems → how we help (pairs) | 3–6 pairs {problem ≤120, response ≤300} | `pairs`, `list` | – |
| `offering` | What is in scope | narrative + ≤8 bullets, with optional homepage quick-start cards (≤6) referencing service records | `standard`, `two-column` | Service.description |
| `outcomes` | Outcomes (not claims) | 3–6 {statement ≤160, evidence? → proof ref} | `list`, `numbered` | – (metrics only via approved proof) |
| `capabilities` | What we do, grouped | ≤4 groups × ≤8 items {title, ≤200 text} | `grouped`, `grid` (max 6, not default), `table` | Service.hasOfferCatalog |
| `approach` | How delivery works | 3–7 steps {title, ≤240, deliverable?}; duration **only if approved** | `steps`, `timeline` | – |
| `deliverables` | What you receive | 3–10 {title, ≤160} | `checklist`, `cards` | – |
| `scope_boundaries` | Included / not included | two lists ≤8 | `two-column` | – |
| `who_its_for` | Fit / triggers | ≤6 triggers + ≤4 "not a fit" | `standard` | – |
| `tech_stack` | Technologies | relation → `technology` (≤24) grouped | `grouped`, `inline` | – (no tech pages) |
| `comparison_table` | Options & trade-offs (accessible table) | ≤5 cols × ≤8 rows, header cells required | `standard` | – |
| `engagement_models` | How we work with you | ≤4 {name, ≤300, best-for} | `cards`, `table` | – |
| `offer_variants` | Bundled offers of the parent service | auto from `service_offer` (enabled); optional override copy | `list`, `cards` | Service.offers (no price) |
| `use_cases` | Industry use cases | 3–8 {title, ≤240, capability ref}; wording "can build", never "delivered" without proof | `cards`, `list` | – |
| `proof_strip` | Verified metrics | ≤4 refs to approved proof items | `inline` | – |
| `case_cards` | Related case studies | pinned + auto (deterministic), max 3 | `cards`, `featured` | – |
| `testimonial` | Approved quote | ref → testimonial | `standard` | Review only if rules met |
| `related_services` | Contextual service links | pinned + auto, max 6, link text ≤60 | `links`, `path` | – |
| `related_industries` | Contextual industry links | pinned + auto, max 6 | `links` | – |
| `related_insights` | Articles | pinned + auto, max 3 | `cards` | – |
| `faq` | Buyer questions | 4–6 {q unique, a answer-first}, reviewer, date | `accordion`, `plain` | FAQPage optional (never promised) |
| `cta_block` | Conversion close | headline ≤80, text ≤200, CTA / form ref | `standard`, `band` | – |
| `form_embed` | Server-validated form | `form_definition` ref | `inline`, `split` | – |
| `entity_cards` | Hub listings (services grouped by category, industries, cases, articles) | source collection, grouping, pinned order + auto; published only; paginated >24 | `grouped`, `grid`, `list` | CollectionPage/ItemList |
| `rich_text` | Approved narrative | allowlisted nodes only | `prose` | – |
| `media_text` | Image + text | media + alt, text | `left`, `right` | – |
| `stats` | Company facts (verified) | ≤6 {value, unit, period, source} | `row` | Organization (only if approved) |
| `team_grid` | People | refs → `author` ≤24 | `grid` | Person (verified only) |
| `office_list` / `contact_details` | Locations / contact | structured address/phone/hours | – | Organization/ContactPage |
| `article_body` / `citations` / `byline` / `toc` | Article parts | rich text; references; author+dates; auto from headings | – | Article/BlogPosting, BreadcrumbList |
| `legal_text` | Policy text | rich text + version/effective date | `prose` | – |
| `resource_download`, `campaign_benefits`, `logo_wall`, `notice_banner` | P1 | – | – | – |

Rich-text allowlist: paragraph, h2–h4 (H1 never), ul/ol, blockquote, link (entity ref or allowed URL), bold, italic, inline code, table (accessible), figure (media ref). Everything else is stripped on write **and** render.

## 3. Page templates (default sequences — Spec §7)

`R` required · `O` optional (default on) · `o` optional (default off) · `–` not allowed. Order shown is the preset order; editors may reorder within validator rules (hero first, CTA last).

| Section | Home | Svc hub | **Svc detail** | Industry | Case | Article | Company/landing | Contact | Legal |
|---|---|---|---|---|---|---|---|---|---|
| hero | R | R | R | R | R | – (byline) | R | R | – |
| direct_summary | – | R | R | R | R | R | o | – | – |
| entity_cards | O | R | – | – | – | – | – | – | – |
| challenges | – | – | R | R | R | – | o | – | – |
| offering / outcomes | – | – | R/R | – | – | – | – | – | – |
| capabilities | – | – | R | – | – | – | – | – | – |
| use_cases | – | – | – | R | – | – | – | – | – |
| approach | – | – | O | O | – | – | – | – | – |
| proof_strip / case_cards | O | O | O* | R (≥1 case) | – | – | O | – | – |
| related_services | – | – | O | R (3–6) | O | O | – | – | – |
| related_industries | – | – | O | – | O | O | – | – | – |
| faq | – | – | O (4–6) | R (4–6) | – | – | o | – | – |
| related_insights | O | – | – | O | – | O | – | – | – |
| form_embed / cta_block | R | R | R | R | R | R | O | R | – |
| article_body, citations, byline, toc | – | – | – | – | – | R/O/R/O | – | – | – |
| legal_text | – | – | – | – | – | – | – | – | R |
`*` required when `service.proof_required`. Industry rows follow the roadmap's **Template CMS** sheet exactly (hero, overview, problems/solutions ≥3, use cases, case ≥1 (2 for core), services 3–6, delivery, FAQ 4–6, contact, optional lead magnet, SEO).

## 4. Service templates (provisional until the owner and design lead sign off; FND-01)

Derived from the owner's `Service_Page_Templates` brief and adapted to this product's architecture and to SEO, AEO, AIO and buyer expectations (decisions and gaps: [doc 12](12-service-template-research.md)). Four templates; the first three are service pages, the fourth is the category hub. One editorial field `service.variant ∈ {quickstart, technical, engagement}` picks the template: `template_key = "service-" + variant`. The category page uses `service-category`. The presets live in `packages/sections/src/presets.ts`; changing one is a code edit, not a schema change (ADR-007). Changing the variant of a live service shows a diff of section changes and needs re-approval.

**Assignment (PROPOSED, by category):** Quick-Start Services → A; Long-Term Engineering Partnerships → C; the other six categories → B. The importer applies this (`variantForCategory`); an editor may change one service afterwards and the importer never overwrites it. The brief's category names differ from the workbook's (FND-02 / FND-01 gap).

Notation: **R** required (enforced at publish, PUB-TPL-001), **O** optional, **✕** forbidden. Proof sections are always **O**: a page must never be unpublishable for want of an approved case, and an empty one is never rendered (invariant 7).

### 4.1 Template A — Quick-Start (`service-quickstart`)
A short, decision-ready page: one clear next step.
`hero` R → `direct_summary` R (answer capsule for AEO) → `service_glance` R (duration, scope, deliverables, client involvement, price) → `challenges` R → `who_its_for` R → `offering` R (what is included) → `deliverables` R (what you receive) → `approach(steps)` R → `outcomes` O → `scope_boundaries` O → `offer_variants` O → `proof_strip`/`case_cards`/`testimonial` O → `next_steps(after)` R → `related_services` R → `faq` R → `cta_block(band)` R → `form_embed` R (pending).
✕ `toc`, `comparison_table`, `tech_stack`. Duration and price rows in `service_glance` must name an approver or the section does not validate.

### 4.2 Template B — Technical service (`service-technical`)
Depth for an evaluating engineer, architect or procurement reader.
`hero` R → `stats` O (trust: sourced figures only) → `direct_summary` R → `toc` O (pending) → `challenges` R → `capabilities` R → `use_cases` O → `case_cards` O → `outcomes` O → `tech_stack` R → `deliverables` O → `approach(timeline)` R (delivery process) → `governance` R (security, quality, governance) → `comparison_table` O → `engagement_models` O → `why_enosis` O → `testimonial` O → `offer_variants` O → `related_services` R → `related_industries` O → `related_insights` O → `faq` R → `cta_block` R → `form_embed` R (pending).
✕ `who_its_for`, `service_glance`. Tables need `<th scope>`; diagrams need a text alternative; no unsupported benchmarks.

### 4.3 Template C — Engineering teams and managed services (`service-engagement`)
Trust, continuity and governance.
`hero` R → `stats` O → `direct_summary` R → `challenges` R → `capabilities` R → `team_model` R (variant `team` OR `coverage`, never both: one section, one variant) → `engagement_models` R → `next_steps(onboarding)` R → `governance` R (delivery governance, security and confidentiality, SLA wording) → `case_cards`/`testimonial` O → `why_enosis` O → `related_services` R → `faq` R → `cta_block` R → `form_embed` R (pending).
✕ `toc`, `service_glance`, `who_its_for`. An SLA figure is a claim: put it in `stats` with a source, never in free text.

### 4.4 Template D — Service category landing (`service-category`)
An internal-linking hub with crawlable links to its own services.
`hero` R → `direct_summary` R → `entity_cards(source=service, scope=own_category)` R → `challenges` R → `capabilities` R → `tech_stack` O → `case_cards` O → `related_insights` O → `faq` R → `cta_block` R. ✕ `form_embed`.
`scope=own_category` lists only published services whose category is this page's entity; elsewhere it lists nothing and the section is omitted.

### 4.5 Rules common to all four
* Breadcrumbs, the single H1, the last-reviewed date and JSON-LD are page-level (route tree, `seo`, snapshot builder), not sections. Service URL is `/services/<slug>`, independent of category; one service has one page.
* Every list is crawlable HTML with real links resolved from entity references (invariant 5); disabled and empty sections are absent from HTML, TOC and JSON-LD (invariant 6).
* `direct_summary` is the answer-first block for AEO/AIO; `faq` carries a named reviewer and date; no price, duration, guarantee, certification or metric without an approver or a source (invariant 7).
* `offer_variants` renders only when the service has enabled offers. Fixtures for each template: min, typical, max and stress, used by the visual and axe tests.

## 5. Other templates
* **Industry detail** — 12-row Template CMS sheet; publish gates by tier (`evidence_state`), claim guardrails visible in editor sidebar; related services must resolve to *published* service routes.
* **Case detail** — overview, client/context (named only if `permission_state` allows; anonymised flag adds visible "Client name withheld"), challenge, solution, `proof_strip` from `case_result` (approved only), tech/services/industries chips (no tech pages), related work, CTA.
* **Article detail** — byline (author, reviewer, published/updated), summary, auto TOC, body, citations, related; `Article`/`BlogPosting` JSON-LD.
* **Home** — hero, trust proof (only approved), featured services, industries, selected work, differentiation, insights, CTA — all "featured" lists are curated pins with deterministic fallback.
* **Company/landing, Contact, Legal, Campaign** — presets per Spec §7; campaign pages default `noindex` until SEO approves.
