# Phase 2 release readiness

The Phase 2 release is open. The [implementation backlog](../phase-0/09-backlog.md#phase-2--public-mvp-p0) defines acceptance. The [homepage implementation report](homepage-redesign-report.md) records the current local preview and publication checks.

| Item | Current evidence | Remaining acceptance |
| --- | --- | --- |
| DSN-01 | [Design review](../../design/prototypes/phase-2/index.html) and [corporate demo](../../design/prototypes/public-demo/index.html), including the home page and Quick-Start pricing concept. | Approve the design reference, brand and A/B/C/D presets, then lock the visual baseline. Campaign amounts, conditions and dates require approval before publication. |
| UI-01 | Sticky header, logo, keyboard disclosure, skip link and token-based styles in the local demo and About view. | Approved designs, production primitives, full shell and approved consent UI. |
| UI-02 | Section registry and fixtures exist. The published About slice renders its overview. | Production renderer and viewport/axe coverage for every supported type and variant. |
| WEB-01 | Local About resolver reads published snapshots. About returns 404 while unpublished. Route tests cover the 24-hour stale fallback, known retirements and redirects, and cold-outage 503 with `Retry-After`. | General route and template resolution, signed cache invalidation and canonicalization with the approved route map. |
| WEB-02 | Provisional service preset review views exist. | Published and signed-preview rendering for all service presets, plus fixture verification. |
| WEB-03 | The local CMS renders 26 draft pages, including the redesigned homepage. The web app resolves published CMS paths and uses the shared site shell. | Approved production routes, complete section-variant fixture coverage, and end-to-end publishing evidence with approved launch content. |
| SMD-01 | The public renderer emits CMS metadata, canonical and Open Graph tags. About and Home render structured data from published facts. The CMS serves the published-snapshot sitemap API. | Public XML sitemap and environment robots rules, structured data for the remaining templates, crawl checks and owner review of bot policy. |
| SMD-02 | Primary keyword is editable in the CMS. | Ownership and duplicate/orphan checks with reviewer workflow and evidence. |
| NVG-03 | The local CMS draft site renders its header, footer and utility links from Menu items and its logo and contact details from Site settings. About consumes published navigation when available. | Publish approved navigation and site settings, render them on all public templates and complete browser T01 lifecycle evidence. |
| LEAD-01 | Intake entities appear in the reference schema. | Approved consent and integration parameters, intake implementation, abuse and error checks. |
| LEAD-02 | The project has no CRM provider. The [intake contract and server-side delivery port](lead-integration.md) are ready for a future adapter. | Approve the identity and mapping policy after provider selection, wire the real adapter and collect T09 delivery evidence. |
| CNS-01 | Consent requirements are specified. | Approved consent mechanism, notice, retention and revocation checks. |
| ANL-01 | PII-free event expectations are specified. | Event contract, gating and T09 consent evidence. |
| CNT-01 | Workbook inventory imported as drafts, with local sample pages and two anonymized case candidates. About is ready for independent review. | Launch content across the approved service scope and six core industries, evidence and client permissions, content/SEO approvals and validation. |
| MIG-01 | Redirect manager and route registry exist. | FND-03 approved inventory, import, staging crawl and redirect verification. |
| PERF-01 | Local demo uses self-hosted fonts and server-rendered HTML. | Lighthouse CI, representative pages, image pipeline, field metrics and budget verification. |
| HRD-01 | RBAC, audit and published-read isolation exist in the CMS. | Release security review, production headers, supply chain evidence and authorized test results. |
| A11Y-01 | Local demo and About fixture passed automated axe and viewport checks. | Approved templates and manual NVDA/Firefox and VoiceOver/Safari walkthrough. |
| OPS-02 | [Operations runbook and measured logical restore](operations.md). | Hosting backup and encryption configuration, production-like PITR, measured RPO and uptime monitoring. |
| LOAD-01 | Target load and scenarios are specified in doc 08. | Representative data and staging load, publish concurrency and failed cache delivery evidence. |
| DOC-01 | [Editor handbook](editor-handbook.md), [data dictionary and route record](data-dictionary.md), section catalogue and ADR index. | Non-developer editor walkthrough and approved production route manifest. |
| REL-02 | Release gate checklist below. | All dependencies satisfied and named product sign-off. |

## Decisions needed

- **Product and design** approve the A/B/C/D template scope, brand assets and G3 reference. Confirm the service inventory and launch tier with marketing.
- **SEO and marketing** provide the legacy URL inventory and approve the route and redirect manifest during the deferred SEO review.
- **Privacy and engineering** record D-05 and D-06, including consent, hosting and recovery objectives. The CRM provider is deferred. Sales can resolve D-04 when a provider is selected.
- **Editorial owners** supply independent reviewers and approved industry, case and legal material. About's current revision was submitted from the existing local account. The four-eyes workflow prevents that account from approving the same revision.

## Launch checklist

- [ ] Phase 1 exit signed and T01–T06 evidence linked.
- [ ] Product, design, marketing and SEO approve the launch content and route manifest.
- [ ] T07 validates released service, industry, proof, metadata and related-content behavior.
- [ ] T08 records responsive, visual, automated and manual accessibility checks.
- [ ] T09 records consent, PII-safe telemetry, intake, CRM delivery and failure recovery.
- [ ] T10 records migration crawl, restore objectives and load evidence.
- [ ] Security review and operations handoff record open findings with owners. Resolve critical findings before release.
- [ ] Product records the launch decision and any named-owner exceptions.
