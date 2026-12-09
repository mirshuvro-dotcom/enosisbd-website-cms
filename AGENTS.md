# AGENTS.md — Enosis Website CMS (tool-neutral rules for any coding agent)

Corporate website CMS + public site for Enosis Solutions (enosisbd.com). **Not** the Enosis Outsourcing marketplace.
**Current phase: 1 (CMS core).** Phase 0 was approved 2026-12-09 (ADR-001 accepted, Payload pinned 3.95.0). Follow the backlog `docs/phase-0/09-backlog.md` in dependency order; one backlog ID per PR/commit series. Done so far: FND-05 (spikes), PLT-01 (scaffold), PLT-02 (dev stack + env schema), DB-01 (Payload wired, baseline migrations, ADR-008), AUTH-01 (permission matrix `apps/cms/src/access/permissions.ts` == doc 06 §1, enforced by a drift test; `forbidDirectPublish`; users access rules), AUTH-02 (lockout, 30-min tokens, TOTP MFA enforced at login, first-admin bootstrap, SSO port; see doc 06 "Authentication mechanics"), AUD-01 (append-only `ops.audit_log`; every collection MUST spread `auditHooks` from `src/audit/hooks.ts`, coverage-tested; denials audited via `allow()`), MOD-01 (declare page-like collections ONLY via `definePageCollection()`; shared `pageBase`/`seoRecord`; slug/canonical rules in `packages/content-rules`), MOD-03 (industry tier+evidence gate, technology never a page, client permission, author credentials; rules in `content-rules/proof-rules.ts`), WFL-01 core (pure state machine + hash-bound approvals in `content-rules/workflow.ts`; append-only `cms.revision`/`cms.approval`; `apps/cms/src/workflow/`; endpoint/UI wiring pending), RTE-01 (route registry: `content-rules/route-rules.ts`, DB state-machine triggers, `apps/cms/src/routes/registry.ts`; no path patterns, FND-03 open), REL-01 (`relatedContent()` pure deterministic engine in `content-rules`), MOD-05 (typed join tables via `relationLinks()` with RESTRICT/unique/index constraints; derived reference map + impact endpoint `GET /api/admin/v1/:entityType/:id/impact`), MOD-04 (case study with sourced/approved results and permission, testimonial tied to case/client, article, generic page kinds; rules in `content-rules/proof-rules.ts` and `page-kinds.ts`), MOD-02 (service category/service/offer; variant→template rule and offer visibility in `content-rules`; offers are never routed; constraint migration), plus service-template design prototypes in `design/prototypes/` (proposal; FND-01/FND-04 open). Use `canWithMfa` semantics via `allow()`; unenrolled MFA roles hold no capabilities. Use `allow()`/`allowField()` from `access/payload.ts` on every new collection; never check roles ad hoc.

## Source of truth (read before changing anything)
| Topic | File |
|---|---|
| Requirements (Spec) | `docs/source/Enosis_Website_CMS_Requirements_Architecture.docx` |
| Service inventory / industry roadmap (import authority) | `docs/source/*.xlsx` — **never invent services, industries, clients, metrics, credentials or testimonials** |
| Architecture, stack, structure | `docs/phase-0/02`, `03`; ADRs in `docs/phase-0/adr/` |
| DB contract | `db/reference-schema.sql` (+ `.tests.sql`) — if prose and SQL disagree, SQL wins |
| API contract | `api/openapi.yaml` |
| Sections/templates (incl. 3 service templates) | `docs/phase-0/05` (service templates are **provisional**: FND-01) |
| Roles/workflow | `docs/phase-0/06` · Design | `docs/phase-0/07`, `packages/tokens/tokens.json` · NFRs | `docs/phase-0/08` · Tests | `docs/phase-0/10` |

## Architecture invariants (violating any is a defect)
1. **Public site reads published snapshots only** (`pub.*` via read-only role). Drafts, previews, CRM secrets, PII never reach public code or bundles. `apps/web` must not import `payload`, `packages/crm`, or DB write clients.
2. **Publish is atomic and validated**: one transaction; failure leaves the previous snapshot live; edits to live content create a draft revision.
3. **One implementation per business rule**, in pure packages (`sections`, `content-rules`, `snapshot-builder`, `seo`). Do not re-implement validation, related-content logic, route rules or JSON-LD in UI/API/import code.
4. **Identity in columns, content in sections.** No new columns for narrative content; add/extend a section type in the registry instead. Only developers add section types/variants; editors never enter HTML/CSS/JS.
5. **Links are entity references**, resolved to canonical routes at snapshot time. No hard-coded internal URLs in content.
6. **Menu visibility ≠ publication ≠ indexing.** Never use navigation toggles for access control. Disabled sections are absent from HTML, TOC, JSON-LD and related output.
7. **Never fabricate proof.** Claims need `approval_state`; named clients need `permission_state`; industries in `conditional`/`validate` tiers need `evidence_state=approved`. Imports never exceed `draft`.
8. **Failure semantics:** backend failure ⇒ stale cache or `503 + Retry-After`, never 404. Retired ⇒ 301 to equivalent or 410; never redirect to home.
9. **SEO/AEO/AIO/a11y/security/perf are requirements of each change**, not follow-ups: server-rendered HTML contains the core content; one H1; JSON-LD only from visible approved facts; WCAG 2.2 AA is a *target* (don't claim conformance); CWV targets LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1.
10. **Accepted ≠ delivered** for leads. Never tell a user a lead reached the CRM until confirmed. No PII in analytics, URLs or logs.

## Engineering rules
* TypeScript strict; no `any` without a comment; Zod at every boundary; env validated at boot.
* **Dependencies:** adding one needs a written reason (doc 02 §4): no stdlib/existing equivalent, maintained, permissive licence, `knip` clean. Prefer platform features. No Tailwind/component kits/CSS-in-JS/GraphQL/Redis/Kafka without an ADR and measured need.
* **Styling:** CSS Modules + design tokens only; no hex/px literals outside `packages/tokens`; no inline styles from content; no arbitrary shadows/gradients/glass; obey the anti-default checklist in `docs/phase-0/07 §1`. First-pass generated CSS is never final — compare against approved designs.
* **Migrations:** forward-only, reversible notes, reviewed; never edit applied migrations. Ownership rules: ADR-008 (Payload generates collection tables; hand-written SQL for the rest; collection constraints ship in the same item as the collection). Schema changes update `db/reference-schema*.sql` or its successor and the data-model doc in the same PR.
* **Security:** server-side RBAC for every action (REST **and** Local API); sanitise rich text on write and render; no `dangerouslySetInnerHTML` outside `RichText`; secrets only via env/secret manager; never log PII/secrets.
* **Tests:** write the failing test first for rules/validators; use real content fixtures (`data/seed`), cover min/typical/max/stress content and 320/375/768/1024/1440 px. New section type ⇒ schema + variants + limits + fixtures + migration + visual/a11y test.
* **Docs:** behaviour or contract change ⇒ update the relevant doc/ADR in the same PR. Keep requirement IDs (NAV-xx, CMP-xx, SEO-xx, AEO/AIO-xx, ADM-xx, CRM-xx, T01–T10) in PR descriptions.
* Commits: small, one backlog ID, imperative subject. Do not commit secrets, `.env`, or generated build output.

## Definition of done (every PR)
Code reviewed · automated tests pass (unit/integration/E2E touched) · axe clean on changed templates · no new dependency without justification · docs/ADR updated · security-sensitive changes had `security-review` · no hard-coded content/URLs · backlog ID acceptance criteria demonstrably met.

## Ask first (do not decide alone)
Changing a section's variants/required rules · altering roles/permissions · new third-party service or skill · changing route patterns · publishing/seeding anything above `draft` · design token changes (design lead) · anything touching CRM identity policy or consent text (privacy owner).

## Open items that block related work
FND-01 (service templates file empty) · FND-02 (36 vs 37 services) · FND-03 (URL inventory/route lock) · FND-04 (brand assets) · D-04/05/06 (CRM, consent, hosting).
