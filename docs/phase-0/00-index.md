# Phase 0 — Architecture & design package (for review and approval)

**Status:** ready for review · **No application code has been written.** · Date: 2026-12-09

## ⚠ Read first — three things that need you
1. **Service templates.** The real `Service_Page_Templates.txt` arrived; doc 05 §4 now has four templates (A Quick-Start, B Technical, C Engineering teams and managed services, D category landing) adapted to our architecture. They stay *provisional* until the owner and design lead sign off; gaps are in doc 12.
2. **Service workbook says 37 themes; it contains 36 services** (+9 bundled offers). I treated 36 as authoritative. (G-02)
3. **Brand assets weren't provided** and the live site wasn't reachable from the build environment, so colours/fonts are *proposals* (contrast-tested), not the brand. (G-03)

## Deliverable map (your 10 objectives)
| # | Objective | Where |
|---|---|---|
| 1 | Gaps, ambiguities, dependencies, risks | [01 · Requirements analysis](01-requirements-analysis.md), [import dry-run](generated/import-dry-run-report.md) |
| 2 | Headless vs custom evaluation → recommendation | [02 · CMS evaluation & stack](02-cms-evaluation-and-stack.md), [ADR-001](adr/ADR-001-cms-platform.md) |
| 3 | Final tech stack + justification | [02 §4](02-cms-evaluation-and-stack.md) |
| 4 | DB schema, ERD, content models, API, project structure | [04 · Data model](04-data-model.md), [`db/reference-schema.sql`](../../db/reference-schema.sql) (validated), [`api/openapi.yaml`](../../api/openapi.yaml) (lint-valid), [03 · Architecture](03-architecture.md) |
| 5 | Admin screens, roles, workflow, navigation, section customisation | [06](06-admin-roles-workflow.md), [05 · sections & templates](05-content-models-and-templates.md) |
| 6 | Design system, components, responsive, UX | [07](07-design-system.md), [`tokens.json`](../../packages/tokens/tokens.json) |
| 7 | SEO/AEO/AIO/a11y/security/perf/scale as architecture | [08](08-nonfunctional-architecture.md) |
| 8 | Phased backlog w/ IDs, deps, acceptance, tests | [09 · Backlog (72 items)](09-backlog.md), [CSV](backlog.csv), [10 · Test plan](10-test-plan.md) |
| 9 | CLAUDE.md / AGENTS.md | [`AGENTS.md`](../../AGENTS.md), [`CLAUDE.md`](../../CLAUDE.md) |
| 10 | Skills | [11](11-skills-and-tooling.md) — none installed; candidates + vetting protocol |
| 11 | Service templates | [12](12-service-template-research.md) — public-site check, templates derived from the owner's brief, gaps, what is needed to close FND-01 |
| — | Four service templates | [05 §4](05-content-models-and-templates.md) (provisional) |

## Decisions requested (Spec §16 checklist)
| ID | Decision | Proposed | Owner |
|---|---|---|---|
| D-01 | CMS engine | Payload 3 + owned extensions, **conditional on spikes SPK-01..04** | Eng + Marketing |
| D-02 | Routes & menu | Flat detail routes; no category pages until approved intent; lock after URL audit | SEO + Marketing |
| D-03 | Seed | 36 services (confirm), 9 bundled offers as child records, 20 industries (R1 6 / R2 7 / R3 7); slugs from keyword | Marketing + Delivery |
| D-04 | CRM vendor, identity/upsert policy, routing | *Open* — adapter behind `CrmPort` | Sales + Eng |
| D-05 | Consent vendor vs self-built; retention; regions | *Open* | Privacy |
| D-06 | Hosting, CDN, uptime 99.9 %, 5-min cache SLA, RPO 24 h / RTO 4 h, load budget | Provider-neutral containers + managed Postgres; targets as proposed | Eng |
| D-07 | Design direction & tokens | "Engineering journal" (doc 07), pending brand assets | Design lead |
| D-08 | Service templates A/B/C/D | Provisional; sign off section order and optionality | Product + Design |

## What was verified vs. what is judgement
| Claim | Status |
|---|---|
| Seed counts (8/36/9/20; 6/7/7), mapping rules, data issues | **Verified** by `build_seed.py` on your workbooks |
| DB constraints (22 assertions: slug/route/redirect/nav/section/audit/outbox/snapshot/role isolation) | **Verified** on PostgreSQL 16 |
| OpenAPI 3.1 | **Verified** valid (Redocly); only advisory warnings (e.g. missing 4xx on a few ops) |
| Token contrast (18 pairs) | **Verified** computed |
| Backlog dependency graph acyclic, phase-ordered; every Spec requirement ID + T01–T10 traced | **Verified** by script |
| CMS scores; Payload fit | **Judgement**, to be confirmed by spikes. Payload version not pinned (I could not verify a "current" version); Strapi RBAC tier and Directus licence thresholds flagged as *to verify* |
| Performance/capacity numbers, SLAs | **Proposals** from Spec; not measured |
| WCAG / CWV | **Targets**, not claims |

## Phase 0 exit
FND-01…06 (doc 09). On approval: PLT-01 starts Phase 1 (`feature/phase-1`), beginning with the spikes.

For current Phase 2 evidence, see [release readiness](../phase-2/release-readiness.md), [the editor handbook](../phase-2/editor-handbook.md), and [operations](../phase-2/operations.md).
