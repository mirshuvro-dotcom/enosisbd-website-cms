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
| `offering` | What is in scope | rich text + ≤8 bullets | `standard`, `two-column` | Service.description |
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

## 4. Service templates (provisional — see banner)

Single editorial field `service.variant ∈ {standard, technical, conversion}`; `template_key = "service-" + variant`. Changing variant on a live service shows a diff of section changes and requires re-approval (presets never silently rewrite existing pages — CMP-04).

### 4.1 Template S — **Standard Service** (default advisory/delivery offer)
For services buyers evaluate on capability and outcome. Sequence follows Spec §7 "Service detail":
`hero(standard)` → `direct_summary` → `challenges` → `offering` → `outcomes` → `capabilities(grouped)` → `approach(steps)` → `case_cards`/`testimonial` *(O)* → `related_industries` + `related_services` *(O)* → `faq` *(O)* → `cta_block(band)`.
Used for 9 services: AI Consulting and Strategy, Generative AI Development, Conversational AI/Chatbot, Custom Software, Digital Product Engineering (+bundle *Ongoing Product Development*), Full-Stack Web, Mobile, Software QA and Testing, UI/UX Design.

### 4.2 Template T — **Technical / Detail-rich**
For engineering-heavy services where the evaluator is a CTO/architect and needs depth. Adds navigation and specificity, never more marketing:
`hero(split-media)` → `direct_summary` → **`toc` (sticky, desktop; collapsible on mobile)** → `challenges` → `offering` → `capabilities(grouped|table)` → **`tech_stack`** → **`deliverables`** → **`comparison_table`** *(O — e.g. managed vs self-run, build vs buy, tooling options)* → `approach(timeline)` → `engagement_models` *(O)* → `case_cards` *(O)* → `related_services` + `related_industries` *(O)* → `faq(accordion)` *(O)* → `cta_block`.
Rules: tables must be accessible (`<th scope>`); code/diagram media require text alternative; no unsupported benchmarks; max 2 `capabilities` instances.
Used for 12: AI Agent Development, AI Model Integration, Data Engineering and Analytics, Legacy Application Modernization (+bundle *Legacy Application Assessment*), Cloud Infrastructure and Engineering, DevOps Engineering (+*CI/CD Pipeline Setup*), Test Automation (+*Test Automation PoC*), AR/VR, Embedded, IoT, Blockchain, API Development and Integration (+*API Integration Sprint*).

### 4.3 Template C — **Conversion-focused** (fixed-scope offers & engagement models)
For low-commitment entry offers and engagement models where the page's job is a qualified enquiry. Shorter, form above/near the fold, tightly scoped:
`hero(conversion, includes compact form_embed or primary CTA)` → `direct_summary` → **`who_its_for`** → **`deliverables`** (what you get) → **`scope_boundaries`** → `approach(steps)` (duration only if approved) → **`offer_variants`** *(for bundled offers)* → `proof_strip`/`case_cards` *(O)* → **`related_services(path)`** ("where this leads": the larger services) → `faq` *(O)* → `cta_block` + `form_embed(split)`.
Rules: no price or duration unless an approved, dated field exists; one primary CTA repeated (no competing CTAs); sticky mobile CTA bar allowed (variant), never covering form fields (WCAG 2.2 2.4.11 focus not obscured).
Used for 15: all 10 **Quick-Start Services** (AI Readiness Assessment +*AI Integration Assessment*; AI PoC Development +*AI Agent Prototype Dev*, *AI Chatbot Prototype Dev*; Code Audit; Architecture Review; QA Audit; Cloud Infra Assessment; Cloud Cost Optimization Assessment; UI/UX Audit; Interactive Product Prototype; Data Architecture Assessment) and all 5 **Long-Term Engineering Partnerships** (Dedicated Engineering Teams, IT Staff Augmentation, Application Maintenance and Support +*Critical Bug Fixing Sprint*, Dedicated QA Teams, Managed DevOps Services).

### 4.4 Assignment rules & compatibility
* Default variant derives from category (Quick-Start & Partnerships → C; else S) with the per-service exceptions above; stored per service and editable by Publisher/SEO reviewer. The 36-row assignment is generated in [`generated/import-dry-run-report.md`](generated/import-dry-run-report.md).
* `offer_variants` allowed in S/T/C but only renders when the service has enabled offers (suppress-empty rule).
* `toc` allowed in T only (and Article). `comparison_table` only in T. `who_its_for` only in C. `deliverables` in T and C.
* Fixtures for each template: **min** (required only), **typical**, **max** (all optional on, max items), **stress** (long titles, missing images, 320 px) — consumed by Playwright visual + axe tests (`e2e/templates/*`).

## 5. Other templates
* **Industry detail** — 12-row Template CMS sheet; publish gates by tier (`evidence_state`), claim guardrails visible in editor sidebar; related services must resolve to *published* service routes.
* **Case detail** — overview, client/context (named only if `permission_state` allows; anonymised flag adds visible "Client name withheld"), challenge, solution, `proof_strip` from `case_result` (approved only), tech/services/industries chips (no tech pages), related work, CTA.
* **Article detail** — byline (author, reviewer, published/updated), summary, auto TOC, body, citations, related; `Article`/`BlogPosting` JSON-LD.
* **Home** — hero, trust proof (only approved), featured services, industries, selected work, differentiation, insights, CTA — all "featured" lists are curated pins with deterministic fallback.
* **Company/landing, Contact, Legal, Campaign** — presets per Spec §7; campaign pages default `noindex` until SEO approves.
