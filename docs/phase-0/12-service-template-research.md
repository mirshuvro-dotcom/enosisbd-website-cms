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

## Decision recorded
The three templates are encoded as **provisional presets** in `packages/sections/src/presets.ts` (`service-standard`, `service-technical`, `service-conversion`), exactly as in doc 05 §4. Effects: new service pages can be seeded and reset to them, and publish enforces their required sections (PUB-TPL-001). Replacing them with the owner's real file is an edit to that one file plus fixtures (ADR-007). `toc` and `form_embed` are not registered yet and are reported as pending, not enforced.

## Needed from the owner to close FND-01
Either a non-empty `Service_Page_Templates.txt`, or written confirmation of doc 05 §4 (section order, which are optional, which service uses which template). Design sign-off on the layouts is separate (DSN-01).
