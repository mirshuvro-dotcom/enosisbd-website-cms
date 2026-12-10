# 12. Service templates: what public data can and cannot tell us (FND-01 working note)

Date: 2026-12-10. Status: **provisional, not signed off** (FND-01 stays open until product and design confirm).

## What was checked
1. The upload `Service_Page_Templates.txt` is **still 0 bytes** (re-checked 2026-12-10). The first prompt (Phase 0 brief) only says there are three service templates and to use that file; it carries no section or data-point list.
2. The public site `https://www.enosisbd.com/` (fetched once, public page). It is a **single-page site** (About, Expertise, Solutions, Careers, Contact, Schedule a Call). It has **no individual service pages** and no sitemap (`/sitemap.xml` is a 404), so there is no live service page layout to copy.

## What the public home page does show (structure, not approved facts)
Each capability block under "The full range" is written as: a name, four short capability bullets, and one outcome sentence. For example Legacy Modernization & Migration, Cloud Infrastructure, Digital Product Engineering, AI Readiness & Strategy, Generative AI Applications, AI Model Integration, Full-Stack Development, QA & Test Automation, Blockchain Implementation. The "Expertise" blocks add a tagline and a short paragraph per area (enterprise software, AI integrations and chatbots, AR/VR, embedded and IoT, simulation, data-heavy applications).

That pattern fits the existing section catalogue: bullets map to `capabilities`, the outcome sentence to `outcomes`, the tagline paragraph to `direct_summary`. It supports the shape of Template S and T, and shows the company already writes "what we do + what you get" in short blocks. It says nothing new about Template C (quick-start and partnership offers), which has no public page.

## What was deliberately NOT taken from the public site
The page carries marketing figures (years in production, engineer and system counts, client counts, "weeks become days") and an AI-delivery claim. None is entered anywhere in the CMS: every claim needs an `approval_state` and a source (invariant 7), so they remain for the content owner to supply through the normal proof workflow. Service names and counts also stay as in the supplied service workbook (FND-02 is still open), not as on the website.

## Decision recorded (revised)
The owner supplied the real `Service_Page_Templates.txt` and asked for the templates to be derived from it, adapted to this architecture and to SEO, AEO, AIO and buyer expectations, not followed literally (its "build five pages and mockups" instructions were not executed). Result, in doc 05 §4:

* Four templates: A `service-quickstart`, B `service-technical`, C `service-engagement`, D `service-category`. They replace the earlier S/T/C working default (`standard`/`technical`/`conversion`).
* Five new section types carry what the brief needs and nothing existing could: `service_glance`, `governance`, `team_model`, `next_steps`, `why_enosis`; `entity_cards` gained `scope=own_category`. Everything else reuses registered types.
* Where the brief and the architecture disagree the architecture wins: proof sections are optional, not required; a duration or price needs a named approver; marketing numbers need a source; JSON-LD, breadcrumbs and the H1 are page-level.
* The public site's own figures (years, headcount and similar) were NOT imported; they need approval and a source first.

## Gaps and proposed defaults (need the owner)
1. **Category names:** the brief lists Software & Product Engineering, AI & Data, Cloud & DevOps, QA, UI/UX, Specialized Technologies and Engineering Teams & Managed Services; the workbook has eight differently named categories. Proposed default: keep the workbook (import authority) and map by role (Quick-Start → A, Long-Term Partnerships → C, rest → B). FND-02 (36 vs 37 services) is still open.
2. **Lead form** (`form_embed`), lead magnets, CRM attribution and analytics events need D-04/D-05/D-06 and the privacy owner; the templates mark `form_embed` required but it is reported as pending, not built.
3. **`toc`** is pending; JSON-LD (Service, BreadcrumbList, CollectionPage, ItemList) is emitted by the web app, not yet built (no `apps/web`).
4. **Technical reviewer and last-reviewed date** as page fields are not added: `faq` already carries a named reviewer and date; page-level fields need a schema decision.
5. **Sign-off:** owner on section order and optionality, design lead on layouts (DSN-01).
