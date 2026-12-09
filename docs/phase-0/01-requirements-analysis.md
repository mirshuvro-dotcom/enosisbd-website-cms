# 01 · Requirements analysis — gaps, ambiguities, dependencies, risks

Inputs reviewed: `docs/source/` — Requirements & Architecture v1.0 (the "Spec"), Updated Final Service List, Industry Development Roadmap.
**Service Page Templates.txt was received as a 0-byte file** — see G-01. Counts below are produced by `scripts/phase0/build_seed.py` (see `generated/import-dry-run-report.md`).

## 1. What the inputs actually contain (verified)

| Input | Verified content |
|---|---|
| Services workbook | 8 categories · **36** service rows · 9 bundled offers (no route) · 21 "keep separate" / 9 "merge" / 1 "rename" overlap decisions · Ahrefs US data 2026-12-08 |
| Industry roadmap | 20 industries: **6** Must Have (core) · **7** Should Have (conditional) · **7** Validate First · 13 content briefs (none for validate tier) · 12-row template spec · 16 release-QA rows |
| Spec | 16 sections, ~45 requirement IDs (NAV, GLB, CMP, SEO, AEO, AIO, ADM, CRM, PRV, ANA, INT, DES), 10 acceptance tests (T01–T10) |

## 2. Gaps (things missing that block or shape the build)

| ID | Gap | Impact | Proposed resolution | Owner |
|---|---|---|---|---|
| G-01 | **Service Page Templates.txt empty.** The brief says there are 3 service templates defined in it. | Cannot finalise service template section lists. | Provisional 3 templates derived from Spec §7 ("standard, technical/detail-rich, conversion-focused") are defined in doc 05 §4. Templates are *data presets*, so swapping in the real definitions is a content-model change, not a rewrite. **Please re-send the file.** | Product |
| G-02 | Workbook header says "37 candidate themes"; only **36** rows exist. | One service may be missing or the count is stale. | Treat 36 rows as authoritative (Spec: "do not invent service entries"). Confirm. | Marketing |
| G-03 | No brand assets/tokens (colours, type, logo files, imagery). Live site unreachable from build env. | Design system is proposal-only. | Brand lead supplies logo, palette, fonts, 5–10 representative photos. | Design lead |
| G-04 | No existing-URL inventory. | Cannot lock routes or write redirects (Spec §1, T10). | Crawl enosisbd.com + GSC export before route lock (backlog `MIG-01`). | SEO |
| G-05 | CRM vendor, consent vendor, hosting, analytics stack unspecified. | Adapter, CSP, and infra choices stay abstract. | Interfaces defined (CRM port, consent port); vendors are Phase 0 decisions D-04..D-06. | Sales/Privacy/Eng |
| G-06 | No content for validate-tier industries (no briefs), 5 low-demand services, no case-study records at all. | Many pages cannot pass the content release gate. | Pages are modelled and seeded as drafts; **publishing is gated**, not blocked by the CMS. | Marketing/Delivery |
| G-07 | Search: Spec lists "search" as a feature (GLB-02) but gives no requirement. | Scope unknown. | MVP = Postgres full-text over published snapshots, `noindex` results page. Advanced search stays P2. | Product |
| G-08 | Locales: "initial en" but no multilingual requirement. | Schema cost of i18n later. | Every entity carries `locale`; routes are single-locale (`/…`) for now; adding `/bn/…` is additive. | Product |
| G-09 | Retention periods, regions for consent, lawful basis undefined. | `ops.form_submission.retention_until` has no default. | Privacy owner supplies; default is configurable, not hard-coded. | Privacy |
| G-10 | Capacity numbers ("agreed concurrent load", 10× volume, budget) undefined. | Load tests need targets. | Proposed in doc 08 §6; confirm. | Eng |
| G-11 | Spec says Editors have "no SEO override" and Publishers approve nav/global changes, but doesn't say who approves *redirects*. | Redirect abuse (open redirects, chains). | Redirect create = SEO reviewer; activate = Publisher. | SEO |
| G-12 | Case-study permission/NDA workflow is mentioned but not specified. | Unapproved client names could publish. | `permission_state` on client + case, enforced by publish validator (rule `PUB-PROOF-*`). | Delivery |

## 3. Ambiguities and the decision taken

| ID | Ambiguity | Decision (reversible unless noted) |
|---|---|---|
| A-01 | Spec phases (0–4) vs roadmap phases (Phase 0–3 for industries) use the same numbers differently. | Industry waves are named **R1 (6 core) / R2 (7 conditional) / R3 (7 validate)**; CMS delivery keeps Spec phases 0–4. |
| A-02 | "Section visibility is not page indexing" vs "disabled section omitted from structured data". | Disabled/scheduled-out sections are removed from HTML, TOC, JSON-LD, related output **at snapshot build time**; page index policy is untouched. |
| A-03 | "Publisher cannot publish invalid records" vs "exceptions require approved exception". | Validator emits *blocking* vs *waivable* findings. Waiver = recorded `approval(kind=legal/seo)` by named role with reason; never for H1/metadata/XSS rules. |
| A-04 | "Preview future state" and "personalised SEO content forbidden". | Preview accepts an `asOf` timestamp; no personalisation in snapshots at all. |
| A-05 | Service category pages: "only where approved search intent exists". | `service_category.has_landing_page=false` by default → no route/sitemap; category only organises the hub. **No category has approved intent today.** |
| A-06 | Slug policy for services. | Slug is an explicit reviewed field, **defaulted from the primary keyword**, not the display name (e.g. `ai-proof-of-concept-development`, not `…-poc-…`). Dry-run slugs are proposals. |
| A-07 | Industry H1/title pattern in briefs ("{Industry} Software Engineering") breaks for "Software & SaaS Software…" and produces lowercase fragments in meta ("media crm"). | Briefs are *drafts*; editorial rewrite required before SEO review. Validator warns on repeated words. |
| A-08 | "Bundled offers (no separate page)" — where do they live? | `service_offer` child records rendered by an `offer_variants` section on the parent page; no route, no sitemap, no standalone schema. |
| A-09 | Internal links and slug change. | Internal links are **entity references**, resolved at snapshot build to the canonical path; slug change re-snapshots all referrers. |
| A-10 | Where does CMS end and "frontend logic" begin for related content? | Related-content algorithm lives once, in `packages/content-rules`, executed at publish; snapshots contain resolved cards. The web app never recomputes it. |

## 4. Dependency map

```
Brand/design tokens ─┐
Route + URL inventory ┼─► Route manifest ─► Content model/schema ─► Section registry ─► Templates ─► Public site
Service/industry seed ┘                         │                      │
CRM/consent vendor ──► Intake API ──► Outbox ───┘               Preview + Workflow + Publish pipeline
Hosting/CDN ─────────► Cache-tag + webhook ◄───────────────────────────┘
```
Critical path: **schema + section registry → publish pipeline → public renderer**. Design tokens and CRM contracts can run in parallel against mock snapshots (Spec §14).

## 5. Architectural risk register

| ID | Risk | L | I | Mitigation (where it lives) |
|---|---|---|---|---|
| R-01 | Chosen CMS cannot express revision-hash-bound approvals / atomic batch publish natively. | M | H | Built as our own thin layer (`pub` schema, `approval`) on top of the CMS; spike SPK-02 proves it before Phase 1. |
| R-02 | CMS framework upgrade churn (fast-moving 3.x line). | M | M | Pin exact versions; Renovate in a dedicated PR lane; the *content contract* (snapshot JSON + OpenAPI) is CMS-independent. |
| R-03 | Editor-driven thin/duplicate pages (the Spec's biggest SEO risk). | H | H | Publish-time gates: distinct keyword ownership, evidence state, min sections, duplicate-title/intent checks, low-demand flag. |
| R-04 | Unverified claims published (HIPAA, outcomes, client names). | M | H | `evidence_state`, client `permission_state`, per-claim `approval_state`; claim guardrails shown in editor; blocking rules. |
| R-05 | Draft leaks (preview indexable, CDN caching previews). | L | H | Separate hostname + signed tokens + `no-store` + `X-Robots-Tag`; Playwright test in CI (T06). |
| R-06 | Cache/CDN divergence after publish (stale menus, wrong canonicals). | M | M | Cache tags from the batch manifest, signed webhook + outbox + reconciliation job, 5-min SLA test (T03). |
| R-07 | Component sprawl → "default AI interface" look. | M | M | Closed registry; each variant needs design sign-off; visual regression; tokens only (doc 07). |
| R-08 | Lead loss (CRM outage, bot spam, double submit). | M | H | Durable outbox, idempotency keys, dead-letter alert, accepted-vs-delivered report. |
| R-09 | Over-engineering vs. a one-company marketing site. | M | M | Single deployable CMS+API, no microservices, no GraphQL, no Redis until measured need (doc 03 §8). |
| R-10 | Accessibility regressions from rich-text freedom. | M | M | Allowlisted nodes only; heading-level validator; alt-text required; axe + manual SR pass in DoD. |
| R-11 | Seed data mistaken for approved content. | M | H | Import never sets status above `draft`; `evidence_state='unverified'`; import log. |
| R-12 | Single-region host/DB outage. | L | H | Last-known-good served from CDN; RPO 24h/RTO 4h backups + restore drill (T10). |
