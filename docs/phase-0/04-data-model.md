# 04 · Data model, entity relationships and validation rules

Authoritative DDL: [`db/reference-schema.sql`](../../db/reference-schema.sql) — applied to PostgreSQL 16 and exercised by 22 executable assertions (`scripts/phase0/validate_ddl.sh`). This page explains it; if they disagree, the SQL wins.

## 1. ERD (editorial core)

```mermaid
erDiagram
  SERVICE_CATEGORY ||--o{ SERVICE : groups
  SERVICE ||--o{ SERVICE_OFFER : "bundles (no route)"
  SERVICE }o--o{ INDUSTRY : service_industry
  SERVICE }o--o{ TECHNOLOGY : service_technology
  CASE_STUDY }o--o{ SERVICE : case_service
  CASE_STUDY }o--o{ INDUSTRY : case_industry
  CASE_STUDY }o--o{ TECHNOLOGY : case_technology
  CASE_STUDY ||--o{ CASE_RESULT : "verified results"
  CLIENT ||--o{ CASE_STUDY : "permission_state"
  TESTIMONIAL }o--|| CASE_STUDY : "or client"
  ARTICLE }o--o{ SERVICE : article_service
  ARTICLE }o--o{ INDUSTRY : article_industry
  ARTICLE }o--o{ CASE_STUDY : article_case
  AUTHOR ||--o{ ARTICLE : "writes / reviews"
  PAGE_LIKE ||--o{ SECTION_INSTANCE : "owns (ordered)"
  SECTION_INSTANCE }o--o| SHARED_BLOCK : "references"
  PAGE_LIKE ||--|| SEO_RECORD : has
  PAGE_LIKE ||--o| ROUTE : "one active path"
  PAGE_LIKE ||--o{ REVISION : versions
  REVISION ||--o{ APPROVAL : "bound to content_hash"
  REVISION ||--o{ SNAPSHOT : "published as"
  PUBLISH_BATCH ||--o{ SNAPSHOT : commits
  NAV_ITEM }o--o| NAV_ITEM : parent
  MEDIA_ASSET ||--o{ PAGE_LIKE : hero
```
`PAGE_LIKE` = {service_category, service, industry, case_study, article, page}: they share the **page-base column set** (Spec §5) — implemented once as a shared Payload field group `pageBase()` and in SQL via `LIKE cms._page_base`.

## 2. Key design decisions
| # | Decision | Rationale |
|---|---|---|
| D1 | Identity in columns, **content in sections** (ADR-003) | One renderer/validator per section type; no duplicated fields ("buyer problem", "outcomes" are required *section types*, not columns). Exceptions: data that is filtered, joined, gated or put into schema.org — case results, permissions, keyword, tier, evidence state. |
| D2 | Typed join tables, not a generic edge table | Real FKs + uniqueness (Spec §7). `ON DELETE RESTRICT` toward published entities enforces "restrict deletion of referenced entities". |
| D3 | `route` registry separate from entities | Global path uniqueness across types; slug change = atomic reserve + redirect; retired state carries 404/410 intent. |
| D4 | `revision.content` is a full normalised JSON document with `content_hash` and `reviewed_fields_hash` | Approvals bind to hash; changing reviewed fields invalidates (Spec §8). Non-reviewed edits (e.g. typo in internal note) don't. |
| D5 | `pub.snapshot` is fully resolved & immutable; `is_current` flips in one transaction | Public site never joins `cms`. Rollback = new batch. |
| D6 | Navigation items reference entities, resolved at publish | Disabled/draft targets drop out automatically (NAV-04); slug changes need no menu edits. |
| D7 | Bundled offers are child rows with no route | Spec/overlap review: commercially visible on parent page; no cannibalisation. |
| D8 | Required-for-publication is a **validator**, not NOT NULL | Drafts may be incomplete (CMP-02). |
| D9 | PII isolated in `ops` with app-level encryption + `retention_until` | Privacy by design; `enosis_public_ro` cannot see it. |
| D10 | No technology/tag pages (`has_page CHECK false`) | Spec §10 thin-page rule. |

## 3. Publish-time validation rules (stable IDs; implemented in `packages/content-rules`)

| Rule | Severity | Check |
|---|---|---|
| PUB-H1-001 | block | Exactly one H1; derived from `h1` field, no H1 in rich text. |
| PUB-META-001 | block | `meta_title`, `meta_description`, `index_policy` present on indexable pages (length = warning only). |
| PUB-BODY-001 | block | ≥1 enabled primary-content section remains after hiding (no "loss of all primary content"). |
| PUB-TPL-001 | block | Template `required` section types present, within `max` counts and valid order. |
| PUB-SEC-001 | block | Every enabled section payload passes its registry Zod schema for `(type, schemaVersion)`. |
| PUB-ALT-001 | block | Meaningful images have contextual alt; decorative flagged explicitly. |
| PUB-LINK-001 | block | All entity references resolve to **published** targets; external URLs pass scheme/allowlist. |
| PUB-ROUTE-001 | block | Path normalised, unique, no redirect loop/chain, no collision with live redirect. |
| PUB-APPR-001 | block | Required approvals (content; SEO if SEO fields/slug changed; legal if flagged) match current `content_hash`. |
| PUB-PROOF-001 | block | Every proof item (result, testimonial, client name/logo) has `approval_state=approved`, unexpired, and client `permission_state` allows named use. |
| PUB-PROOF-002 | block | `service.proof_required` → ≥1 approved case/proof, else waiver. |
| PUB-EVID-001 | block | Industry in tier `conditional`/`validate` requires `evidence_state=approved`. |
| PUB-GATE-001 | block | Content release gate: distinct primary keyword (no other published page owns it), min content depth per template, ≥2 contextual internal links. |
| PUB-JSONLD-001 | block | JSON-LD built only from visible, approved facts; validates against schema.org types allowed per template. |
| SEO-DUP-001/002 | warn→reviewer decision | Duplicate title / competing intent / orphan page. |
| PUB-LOWDEMAND-001 | warn | Service with US SV < 100 or no data: reviewer must confirm commercial-intent rationale (5 services today). |
| PUB-COPY-001 | warn | Repeated words in H1/title, lowercase fragments, placeholder text ("Lorem", "TBD"). |

Waivable (A-03): PUB-PROOF-002, PUB-GATE-001 depth only. Never waivable: H1, meta, XSS/sanitisation, route, link, approval-hash, proof permission.

## 4. Integrity not expressible in SQL (tested in app)
Deep nav cycles (>1 level), redirect chains/loops, cross-table path uniqueness vs. redirects, section-owner existence (polymorphic `owner_type/owner_id`), `section_instance` registry validity, scheduled-visibility overlap. Each has a unit test in `packages/content-rules` and a lifecycle E2E (T01–T04).

## 5. Seed mapping (dry-run proven)
`SVC-nn` → `service.source_id`; category by name; bundled offers → `service_offer`; `IND-nn` → `industry` (`Must/Should/Validate` → `core/conditional/validate`), brief → draft sections (`direct_summary`, `challenges_solutions`, `use_cases`, `faq`, hero). `us_monthly_sv`, parent topic, `claim_guardrails`, evidence URLs are **editor-only** fields. Status always `draft`; `evidence_state='unverified'`. Re-run updates by `source_id`; unknown rows reported, never deleted. Output of the dry run: [`generated/import-dry-run-report.md`](generated/import-dry-run-report.md), [`data/seed/*.json`](../../data/seed).

## 6. Mapping logical model → Payload (avoid duplicating native features)
| Logical | Payload implementation |
|---|---|
| `cms.revision` | Payload `_versions` tables hold drafts/autosave; **on submit-for-review** we write an immutable `revision` row (hash). `approval` binds to it. |
| `section_instance` | `blocks` field (one block config per registry type; config generated from `packages/sections`). |
| `app_user.roles` | Payload `users.roles` (select hasMany) + access functions from one `permissions.ts` matrix. |
| `media_asset` | Payload `media` upload collection + S3 adapter; derivatives by sharp. |
| `seo_record` | Shared field group with field-level access (canonical = SEO reviewer). |
| `route`, `redirect`, `publish_batch`, `snapshot`, `outbox`, `audit_log` | Own SQL migrations (outside Payload-managed tables). |

## 7. Physical ownership (added by DB-01 — see ADR-008)
| Reference table(s) | Realised by | Status |
|---|---|---|
| `app_user` → `cms.users` (+ roles) | Payload collection | **Done (DB-01)** |
| `revision`, `approval`, `route`, `redirect`, `pub.*`, `ops.*`, enums, roles/grants, audit trigger | Hand-written baseline | **Done (DB-01)** |
| `media_asset` | Payload `media` | MED-01 |
| `seo_record`, page-base entities, relationship tables, author/client/technology/testimonial/case_result | Payload collections + constraint migration | MOD-01…05 |
| `section_instance`, `shared_block` | Payload blocks + constraint migration | SCT-01, SCT-04 |
| `nav_item` | Payload collection + constraint migration | NVG-01 |
| `site_settings` | Payload singleton collection (not a global: shares access, audit and tests) | SET-01 |
| `form_definition` | Payload collection | LEAD-01 |

## 8. Page base and SEO record in Payload (MOD-01, implemented)
* One definition: `apps/cms/src/fields/pageBase.ts` + `seoRecord.ts`, applied only through `definePageCollection()` (`src/collections/definePageCollection.ts`). A unit test fails any collection that re-declares the identity fields (`slug`, `templateKey`, `internalName`, `workflowStatus`, `seo`) without it, and a snapshot test pins every field's type, required flag and write policy.
* Write policy (from the doc 06 matrix): content fields and `owner/reviewer` need `content.edit`; `seo.canonicalOverride`, `seo.robotsDirectives` and `seo.indexPolicy` need `seo.canonical.edit`; `slug` needs `content.edit` until the page has been live, then `seo.canonical.edit`; `workflowStatus`, `sourceId`, `createdBy`, `updatedBy` are server-only (workflow, importer and stamping hook). Denied field writes are silently dropped by Payload and audited.
* Drafts validate (`versions.drafts.validate`): slug format and canonical URL are enforced even in drafts, because the SQL contract has those columns NOT NULL/CHECKed. Publish-readiness stays a separate validator (VAL-01).
* Slug and canonical rules live in `packages/content-rules` (`isValidSlug`, `isValidCanonicalOverride`); a test compares the slug rule with the `CHECK` in `db/reference-schema.sql`.
* **Proposed defaults (need owner sign-off):** `indexPolicy` is SEO-reviewer-only (the matrix has no explicit row; lifting `noindex` is the risky direction); the robots vocabulary is `nofollow, noarchive, nosnippet, noimageindex` (no source lists one).
* **Deferred, with owner:** hero media/alt and `ogImage` (MED-01), primary CTA (SCT-01), schedule/archive timestamps (PUB-02/WFL-01), optimistic-concurrency version (ADM-02). No tables or migrations yet: they arrive with each collection (MOD-02 onward, ADR-008) together with their SQL constraints.

## 9. Service category, service and service offer in Payload (MOD-02, implemented)
* `ServiceCategory` and `Service` are built with `definePageCollection()`; `ServiceOffer` is a plain collection on purpose: **no slug, template, SEO record, route or sitemap entry** (a test pins the field list). Offers render only on their parent page, enabled ones only, section suppressed when empty (`visibleOffers()` in `packages/content-rules`).
* `service.variant ∈ {standard, technical, conversion}`; `templateKey = "service-" + variant` is derived server-side in a `beforeValidate` hook and overwrites anything the client sends.
* Migrations: `20261209_120919_mod_02_services` (Payload-generated tables; its `down` was hand-fixed to `DROP CONSTRAINT IF EXISTS`) and `20261209_121500_mod02_constraints` (hand-written, ADR-008 §3): NOT NULL identity columns, slug format and https-canonical CHECKs, unique `source_id`, `service → category` **RESTRICT**, `offer → service` **CASCADE**, unique `(parent, name)` offer names. Tests run the real constraint SQL.
* Write policy: all fields `content.edit`; `sourceId` server-only (importer). Nobody deletes through the API (disable/archive instead).
* **Proposed default (needs owner sign-off):** doc 05 says the variant is "editable by Publisher/SEO reviewer", but the permission matrix has no such capability, so editors set it. Changing the variant of a live service must route through re-approval (CMP-04) when the workflow exists (WFL-01). Not done here: unapproved price/duration detection in `engagementNote` (VAL-01), section presets (SCT-*), seed import (IMP-01).

## 10. Industry, technology, client and author in Payload (MOD-03, implemented)
* `Industry` uses `definePageCollection()`; `Technology`, `Client` and `Author` are plain collections (no route, no template, no SEO record). Pure rules in `packages/content-rules/src/proof-rules.ts`: `industryPublishBlockers` (conditional/validate tiers need `evidenceState = approved`), `clientVisibility` (named only with `named_approved` and unexpired permission; `anonymized_approved` shows "client name withheld"; everything else hidden), `renderableCredentials` (unverified credentials are never rendered).
* **Technology can never have a page:** not page-like, no route, `has_page` is server-only and pinned `false` by a CHECK.
* Migrations: `20261209_122212_mod_03_proof_entities` (Payload-generated; `down` hand-fixed to `DROP CONSTRAINT IF EXISTS`) and `20261209_123000_mod03_constraints` (hand-written): NOT NULL identity/tier/evidence columns, slug and canonical CHECKs, unique import key, `industry_live_needs_evidence` (a conditional/validate industry cannot be `scheduled`/`published` unless evidence is approved, whichever code path writes it), `technology_no_page`.
* **Draft saves live in the versions tables;** the main row is written when the publish workflow goes live (PUB-*). The CHECK therefore guards that write, and the publish validator must call `industryPublishBlockers` first for a readable error.
* **Proposed defaults (need owner sign-off; the matrix has no evidence rows):** editors choose an industry's tier at creation only; later tier changes, `evidenceState`, client `permission*` fields and author credential verification (`verifiedBy`/`verifiedAt`) need `review.content` (subject reviewer). So editors cannot approve their own proof (invariant 7). Subject reviewers can update only those fields; everything else they send is dropped and audited.
* Deferred: logos, icons and author photos (MED-01), rich-text bio (sanitising), seed import (IMP-01).


## 11. Case study, testimonial, article and generic page in Payload (MOD-04, implemented)
* `CaseStudy`, `Article` and `Page` use `definePageCollection()`; `Testimonial` is a plain collection (never a page). Pure rules in `packages/content-rules`: `visibleCaseResults` (a result renders only when `approvalState = approved`, it has a non-blank `source` and is unexpired), `caseClientDisplay` (the case's `isAnonymized` flag always wins → "client name withheld"; naming needs the case **and** the client record `named_approved` and unexpired; no client record → hidden), `testimonialShowable` (needs a case or client, approved, sourced, unexpired), `PAGE_KINDS`/`pageTemplateKey`.
* **Results are an array on the case study** (Payload table `case_study_results`), not a separate entity: this keeps `cms.entity_type` unchanged (audit hooks key off it). Each result needs `statement` and `source`; `approvalState` is reviewer-only.
* **Testimonial ties to a case or client:** app validation plus `testimonial_has_subject` CHECK; both foreign keys are `RESTRICT`, as are `case_study.client_id` and `article.author_id`/`reviewer_author_id`.
* **Page:** `pageKind` ∈ home/hub/company/contact/legal/campaign/system; `templateKey` is derived (`page-<kind>`, proposed naming) and overwritten on every write; `isSingleton` is server-only and `page_singleton_kind_uq` allows one singleton per kind.
* **Article:** author + reviewer byline, category, tags, https-only references (also a CHECK), `publishedAt` server-only (set by publishing), `contentUpdatedAt` editor-owned (drives sitemap lastmod).
* Migrations: `20261209_131201_mod_04_case_testimonial_article_page` (Payload-generated; `down` hand-fixed) and `20261209_131500_mod04_constraints` (hand-written).
* **Proposed defaults (need owner sign-off):** case `permissionState`, result and testimonial `approvalState` need `review.content`; Page template-key naming; `template_key` values `case-study-detail` / `article-detail`.
* Deferred: cover image/media (MED-01), the relation tables (done in MOD-05), sections (SCT-*), seed import (IMP-01).

## 12. Relationships and the impact report (MOD-05, implemented)
* **Typed join tables as Payload arrays** via `relationLinks()` (`apps/cms/src/fields/relationLinks.ts`): `service.industryLinks` (+ context note, priority, pinned), `service.technologyLinks`, `case_study.{serviceLinks,industryLinks,technologyLinks}`, `article.{serviceLinks,industryLinks,caseLinks}`: the eight join tables of the reference schema (each with a real FK column). A duplicate target in one array is rejected by `duplicateIds()` (`content-rules`).
* **Constraint migration** `20261209_132000_mod05_constraints` (generated `20261209_131733_mod_05_relations` precedes it): each join table gets target `NOT NULL`, `ON DELETE RESTRICT` toward the target, `UNIQUE (_parent_id, target)`, and an index on the target. The owner side stays `CASCADE`. `_v` history tables keep Payload's `SET NULL` so old versions never block a delete.
* **Single-value relations** (service→category, case→client, testimonial→case/client, article→author/reviewer, offer→parent service) are already RESTRICT (MOD-02/03/04), except offer→parent (CASCADE by design).
* **Drafts are not in the main tables** (see §10), so the FK protects published rows only. The impact report therefore queries drafts too.
* **Impact report:** `GET /api/admin/v1/:entityType/:id/impact` (`apps/cms/src/impact/`). The reference map is derived from the collection configs (`referenceFields()`), so a new relationship field is covered automatically (a unit test pins the eight join tables). Needs `read.content` and MFA; 404 for `users`, unknown types, non-UUID or missing ids. `routes`, `menus`, `sharedBlocks` are empty until RTE-01, NVG-01 and SCT-04 exist. `blocksDeletion` is true while anything refers to the entity. API deletion is denied to everyone anyway (matrix: archive instead); the report is what the admin UI shows before archiving/retiring.
* Deferred: related-content engine (REL-01), relation pickers/UI polish, seed import of relations (IMP-01).

## 13. Related-content engine (REL-01, implemented)
`relatedContent(subject, candidates, cap)` in `packages/content-rules/src/related-content.ts` (pure; the snapshot builder, PUB-01, is its only caller). Order: pinned (editor order) → automatic matches by score → editorial priority → recency (`updatedAt`) → id. Score = shared services × 2 + shared industries × 1 (**proposed weights**, no source defines them; exported constants). An automatic match must share a service or industry (never filler); unpublished candidates are never returned, even pinned; self and duplicates are dropped; the cap includes pinned; an empty result sets `suppress` so the section is omitted. Property tests (seeded, 200 runs) cover determinism, shuffle-invariance, bounds, uniqueness and published-only.

## 14. Route registry (RTE-01, implemented)
* Pure rules `packages/content-rules/src/route-rules.ts`: `routePathError` (validated, never silently fixed: lowercase, no trailing slash, no empty segments, no query/fragment, ≤200 chars), `canTransition` (reserved→live|retired; live→withdrawn|retired; withdrawn→live|retired; **retired is final**), `retiredStatusValid` (retired carries 404 or 410; others none).
* Database (migration `20261209_133000_rte01_route_rules`, mirrored in `db/reference-schema.sql` with 5 new assertions): `route_retired_status_ck`, path length CHECK, trigger `route_guard` (identity immutable; illegal transitions refused; `updated_at`), trigger `route_no_delete` (only a reservation can be deleted, so a retired path is never reused).
* Service `apps/cms/src/routes/registry.ts` over a `SqlRunner` (runs inside the caller's transaction): `reserveRoute` (path rules, global uniqueness, redirect-source collision, one active route per entity), `transitionRoute`, `resolvePath` (live → entity; retired → 404/410 intent; reserved/withdrawn → not served). Slug-change flow (atomic reserve + 301) is RTE-02.
* **Not decided here (FND-03 open):** which path pattern each entity type gets. Callers pass the path; nothing in this item invents URLs.

## 15. Workflow, revisions and hash-bound approvals (WFL-01, implemented core)
* **State machine** (`content-rules/src/workflow.ts`, doc 06 §2): `nextStatus(from, event)` returns the next status or `null`; nothing reaches `published` except via `approved`. `requiredApprovals` = content always, SEO when SEO fields/slug/links change, legal when flagged. `WORKFLOW_STATUSES` equals `cms.content_status` (unit test).
* **Revisions are an immutable ledger** (migration `20261209_134000_wfl01_revisions`, mirrored in the reference schema + 3 assertions): UPDATE/DELETE refused on `revision` and `approval`; `revision_no` contiguous per entity; 64-hex hash CHECKs; an approval's `content_hash` must equal its revision's; the revision author cannot approve it (trigger and service).
* **Hashes** (`apps/cms/src/workflow/hash.ts`): `content_hash` = sha256 of canonical JSON (sorted keys) of the whole document; `reviewed_fields_hash` = same over `reviewedView()` = the document minus bookkeeping (`REVIEW_EXCLUDED_FIELDS`: id, internalName, owner, reviewer, workflowStatus, sourceId, timestamps, actors). Exclusion-based on purpose: a new field is reviewed by default.
* **Stale-approval rule** (`approvalStatus`): an approval counts if made on exactly this content, or on content with the same `reviewed_fields_hash` (non-reviewed edit keeps approval); editing a reviewed field changes the hash and invalidates it. A rejection of the exact content blocks. The author never counts.
* **Service** (`apps/cms/src/workflow/revisions.ts`, over `SqlRunner`): `createRevision`, `recordApproval` (content/legal need `review.content`, seo needs `review.seo`; **legal → `review.content` is a proposed default**, the matrix has no legal capability), `revisionApproval`.
* **Not yet wired (follow-ups):** automatic revision creation from Payload saves and moving `workflowStatus` (server-only today) through `nextStatus` from endpoints; review-queue UI (WFL-02); autosave/optimistic concurrency (WFL-03); publish gating (PUB-02) must call `revisionApproval`. "Publisher ≠ sole approver of own edit" holds because approvals come only from reviewer roles.

## 16. Section registry and the `sections` field (SCT-01, implemented framework)
* **One folder per type** under `packages/sections/src/types/<type>/` calling `defineSection({type, schemaVersion, variants, schema (Zod), migrations, limits, fixtures})`, plus one line in `src/sections.ts`. `defineSection` fails at load for a bad type name, a version without its migration chain, or (via `createRegistry`) a duplicate type. Fixtures (`min/typical/max/longText`, extra keys allowed e.g. `missingImage`) are validated against the schema by a unit test for **every** registered type.
* **Registry API:** `validate(instance)` (common fields, known type, allowed variant, payload lazily migrated to the current version then parsed), `validatePage(list)` (adds unique anchors, unique positions, per-type `maxPerPage`), `migrate()`. `renderableSections(list, now)` is the single answer to "what renders": enabled and inside `[visibleFrom, visibleUntil)`, in position order; HTML, TOC, JSON-LD and related output must all derive from it (invariant 6).
* **Payload:** `apps/cms/src/fields/sectionBlocks.ts` generates a `sections` blocks field (added by `definePageCollection()` to all six page-like collections): one block per registry type with common fields (variant select, enabled, anchor, visibleFrom/Until, schemaVersion) and a `payload` JSON field **validated by the registry** (no hand-written duplicate). Whole-list rules run in the field-level `validate`. Per-field editing UI for each payload arrives with the composer (SCT-05).
* **Storage differs from the reference SQL:** Payload stores blocks in one table per block type, so the cross-type `section_anchor_uq` and `UNIQUE(owner, position)` of `cms.section_instance` cannot be plain indexes here. Position is the array order (`_order`), so clashes cannot occur; anchor uniqueness is enforced by `validatePage` on every write and again by the publish validator (VAL-01). The reference schema stays the contract for the published snapshot.
* **Example type:** only `challenges` (fully specified in doc 05 §2) is registered, to prove the framework. The v1 catalogue is SCT-02; service templates wait for FND-01. Migration: `20261209_135349_sct_01_sections` (Payload-generated).

## 17. Navigation items (NVG-01, implemented)
* **Collection `nav_item`** (`apps/cms/src/collections/NavItem.ts`): flat rows; `parent` (self relation) builds the tree, `position` orders siblings, `location` ∈ header/footer/utility, `targetType` ∈ group/internal/external, `target` is a **polymorphic relationship** to a routable entity (service_category, service, industry, case_study, article, page): never a URL (invariant 5). `autoSource` (service_categories | industries) is group-only (NAV-04 proposals; curation is NVG-02).
* **Pure rules** `content-rules/src/nav-rules.ts`: `isSafeExternalUrl` (https/mailto/tel; no credentials, whitespace or `javascript:`), `navItemIssues` (label 1–40, target/URL consistency, auto list only on groups, schedule window), `parentCycle`, `tooDeep` (**max depth 3, proposed**: the Requirements give none), `duplicateSiblingTargets`.
* **Server enforcement** (`beforeValidate`, REST and Local API alike): item shape, parent exists and shares the menu, no cycle (an item cannot go under itself or a descendant), depth ≤ 3, no sibling already linking the same page. DB CHECKs (`20261209_140700_nvg01_constraints`): label length, position ≥ 0, not its own parent, external URL scheme, auto-source on groups only, window order; `parent` is `ON DELETE CASCADE`; the links to pages are `RESTRICT`. "Internal needs a target" and the sibling rule cannot be a CHECK here (the target lives in Payload's `nav_item_rels`), so they are app rules, tested in `test/db/navigation.test.ts`.
* **Permissions:** `nav.edit` (editor) creates/updates/**deletes** items: removing a menu entry is a draft edit, not entity deletion. Publishing navigation stays `publish.global` (PUB-02). Items audit as entity type `navigation`.
* **Impact report:** polymorphic references are queried via `<path>.value` + `<path>.relationTo`, so a page shows the menu items that link to it and `blocksDeletion` is true.
* Deferred: tree-editor UI (ADMN/ADM), disable semantics, auto lists, empty-dropdown omission and previews (NVG-02), rendering (NVG-03).

## 18. Shared blocks (SCT-04, implemented)
* **Collection `shared_block`** (`apps/cms/src/collections/SharedBlock.ts`; reference `cms.shared_block`): `name` (unique), `type` (registry type; fixed after creation), `variant`, `payload` (validated by the registry), `schemaVersion` (server-stamped from the registry), `versionNo` (server-counted: 1 on create, +1 per save), `workflowStatus` (server-only). Editors (`content.edit`) write it; publishing shared blocks is `publish.global` (PUB-02). Not deletable (API: nobody; DB: RESTRICT while used).
* **Use on a page:** every section block has `sharedBlock` (must be a shared block of the same type) and `overrides`. With a shared block the section keeps no payload of its own. `SectionDefinition.overridable` lists the top-level payload fields a page may override (default none: shareable, not overridable). Rules live in `packages/sections` (`validate`, `resolveShared`): an undeclared override is rejected; overrides without a shared block are rejected; the resolved payload (shared + declared overrides) is re-validated against the type's schema, and again at publish (PUB-01/VAL-01).
* **Constraint migration** `20261209_141700_sct04_constraints`: NOT NULL/CHECKs on `shared_block`, and the function `cms.restrict_shared_block_fks()` which makes every live `<collection>_blocks_<type>.shared_block_id` FK `RESTRICT`. **Each new section type's migration (SCT-02+) must `SELECT cms.restrict_shared_block_fks();`** after Payload creates its tables (idempotent). `_v` history tables keep `SET NULL`.
* **Impact report:** block fields are walked by the derived reference map (`sections.sharedBlock`), so a shared block lists every page that uses it, and `routes` now returns the **live public paths** of the referring pages (RTE-01). `menus` and `sharedBlocks` remain empty until NVG-02 / PUB-01.
* Deferred: "preset has changed" banners and reset-with-diff (SCT-03), composer UI for choosing/overriding (SCT-05), snapshot resolution of shared content (PUB-01).

## 19. v1 section types (SCT-02, implemented: text/list types)
* **Registered (12 new, one folder each under `packages/sections/src/types/`):** `direct_summary`, `offering`, `outcomes`, `capabilities`, `approach`, `deliverables`, `scope_boundaries`, `who_its_for`, `tech_stack`, `comparison_table`, `engagement_models`, `use_cases` (plus `challenges` from SCT-01). Each has Zod limits from doc 05 §2, variants, min/typical/max/longText fixtures and `maxPerPage: 1` (proposed default). Shared limits helpers: `packages/sections/src/fields.ts`.
* **Plain text only.** Narrative fields are trimmed plain text until the sanitising rich-text pipeline exists; references (`proofRef`, `serviceRef`, technologies) are entity ids, never URLs.
* **Deliberately absent:** `approach` has no duration field and `engagement_models` no price (no approval mechanism yet: invariant 7). The "40–70 words" and past-tense-claim checks are validator warnings (VAL-01), not schema limits. `tech_stack` caps 24 technologies in total; `comparison_table` needs one cell per column.
* **Not yet registered:** media/diagram, CTA, form, FAQ, proof/testimonial, related-content and rich-text types (depend on MED-01, intake, proof wiring) and the 3 service templates (FND-01 open).
* Migration `20261209_143021_sct_02_section_types` (Payload tables per collection) ends with `cms.restrict_shared_block_fks()`.

## 20. Template presets (SCT-03, implemented: engine; wiring pending)
* **Pure engine** in `packages/sections/src/preset.ts`; presets in `presets.ts`. A preset lists entries `{type, rule: required|on|off|forbidden, variant?, max?}` plus optional `first`/`last` (hero first, CTA last). A type the preset does not list is not part of the template.
* `presetIssues()` (for VAL-01): missing / disabled-required / forbidden / not-in-template / too-many (min of preset `max` and the type's `maxPerPage`) / not-first / not-last.
* `instantiatePreset()` seeds required and default-on sections as **empty drafts** (no payload is ever fabricated). `planReset()` returns `{diff, next}` **without applying anything**: `diff` lists added types, removed sections (with reason; their content would be lost, so the UI must confirm), moved sections and re-enabled required sections; existing sections of allowed types keep their full content. Reset is idempotent.
* **Presets never mutate pages (CMP-04):** the functions are pure and return new data; a preset is only applied when an editor requests an instantiate/reset, and the result is stored as a new draft revision (SCT-05 UI, WFL-02 re-approval).
* Types not registered yet (hero, faq, cta_block, proof_strip, related_*) are listed in the preset but reported by `pendingTypes()` and not enforced until registered.
* **Only `industry-detail` is defined.** The three service presets are intentionally absent (FND-01 open); other kinds (case, article, home, company, contact, legal) are added with the section types they need.
* Deferred: storing `templateKey → preset` on save, the reset UI and confirmation dialog (SCT-05), preset validation at publish (VAL-01).

## 21. Publish validator (VAL-01, implemented: pure rules)
* `packages/content-rules/src/publish-rules.ts`: `validatePublish(facts) → Finding[]` and `canPublish(findings)`. The caller gathers `PublishFacts` (resolved from the database, the section registry's `validatePage`, the preset engine's `presetIssues`, `approvalStatus`, the route registry); the module decides. One implementation per rule (invariant 3).
* **Rules (doc 04 §3 IDs):** PUB-H1-001, PUB-META-001 (length = warning), PUB-BODY-001, PUB-TPL-001, PUB-SEC-001, PUB-ALT-001, PUB-LINK-001, PUB-ROUTE-001, PUB-APPR-001, PUB-PROOF-001/002, PUB-EVID-001, PUB-GATE-001, PUB-JSONLD-001 (blocking); SEO-DUP-001/002, PUB-LOWDEMAND-001, PUB-COPY-001 (warnings, never block).
* **Waiver model (A-03):** only `PUB-PROOF-002` and the **depth** part of `PUB-GATE-001` are waivable (keyword ownership and the 2-internal-links minimum are not). A waiver needs a reason and a named reviewer; a waiver for any other rule, or without those, adds a blocking `WAIVER-INVALID` finding so nobody believes a rule was bypassed.
* **Proposed defaults (owner to confirm):** meta title 20–65 and description 70–160 characters (warning only); placeholder words `lorem|ipsum|tbd|todo|placeholder|xxx`; the "repeated word" check ignores words of ≤3 letters.
* **Not yet fed:** image alt (MED-01), JSON-LD facts (SMD-01), keyword/depth/orphan facts (SMD-02, PUB-01) take their facts as input and find nothing when none are supplied. Gathering the facts and storing waivers is PUB-01/PUB-02 and the publish dialog (ADMN-01).

## 22. Snapshot builder (PUB-01, implemented: pure builder)
* `packages/snapshot-builder/src/build.ts`: `buildPageSnapshot(page, ctx) → { snapshot, unresolved }`. Pure and deterministic (caller passes `now`, entity lookup, shared blocks, related inputs); never mutates input. Preview will call this same function (doc 03).
* **One list, four outputs (invariant 6, T02):** sections, TOC, JSON-LD inputs and related cards all derive from `renderableSections(now)`. Disabled/scheduled-out sections are absent from every output and are not validated (a draft left disabled does not block a publish); an enabled invalid section throws `SnapshotError` (the publish batch must have passed VAL-01 first).
* **Sections:** shared blocks are resolved through `registry.resolveShared`; data is parsed by the section schema (defaults applied); every section gets a stable anchor (explicit, else `type-with-dashes`, de-duplicated).
* **TOC:** only when the template allows it, listing renderable sections whose definition has a `label` (new optional `SectionDefinition.label`).
* **Links (invariant 5):** a section definition declares `references(payload)`; the builder resolves them to `{path,title}` of **published** entities into `links`; the rest are returned as `unresolved` (the source of PUB-LINK-001 findings).
* **Related:** cards are built via `relatedContent()` only while a `related_*` section is renderable, from published candidates; empty ⇒ no entry (section suppressed).
* **JSON-LD inputs:** `{name, description, url, sections[]}` from renderable content only; SMD-01 builds the JSON-LD from these.
* **Contract:** `PageSnapshot` in `api/openapi.yaml` gained `links` and `related` (lints clean). The content hash and `publishedAt` are added by the publish step (PUB-02), not here.

## 23. Atomic publish (PUB-02, implemented: service + schema; endpoint/UI pending)
* **Service:** `apps/cms/src/publish/publish.ts` (`publishBatch`, `rollbackBatch`) and `schedule.ts` (`schedulePublish`, `cancelSchedule`, `runDueSchedules`). Pure orchestration over SQL; the entity-specific part (the PUB-01 snapshot body and the VAL-01 facts) is an injected `PublishSource`, so every entity type shares one code path.
* **Atomic (invariant 2, T03):** one transaction validates every item (VAL-01), supersedes the old snapshots, inserts the new ones, flips routes to `live`, writes the audit row and commits the batch. Any blocking unwaived finding or any error rolls everything back, so the previous snapshots stay live; a `failed` batch row (with the report or error) is written outside the rolled-back transaction. A transaction-level advisory lock serialises publishes so `seq` order = commit order (PUB-03 relies on it).
* **Idempotent:** a retry with the same `idempotencyKey` returns the committed batch (`replayed: true`); concurrent retries publish once (unique index).
* **Guards in SQL (migration `20261209_150000_pub02_publish`, also in `db/reference-schema.sql`):** `pub.snapshot` is immutable except current → not current; committed/failed batches are immutable (only committed → rolled_back); batches need a non-blank `reason`; a `rollback` batch must name its target; no deletes.
* **Permissions:** `publish` capability (publisher) is checked inside the service, REST and Local API alike; a reason is mandatory and stored on the batch and in the audit row, with any waived findings.
* **Scheduling (UTC):** `cms.scheduled_publish` (not in `pub`: the public role must not see the queue). Runs claim rows with `FOR UPDATE SKIP LOCKED` and publish with key `scheduled:<id>`, so a schedule fires once even with two runners or a crash between publish and bookkeeping. It re-validates at run time and re-checks the requester's **current** roles (a demoted publisher cannot publish); a failure marks the row `failed` with the error (notification: PUB-03/OPS-01). One pending schedule per entity.
* **Rollback = a NEW audited batch:** every entity the target batch published returns to the snapshot it replaced; an entity it published for the first time is withdrawn (route `withdrawn`; **proposed default**). It refuses (`superseded`) if an entity was published again since, and (`route_changed`) across a slug change (RTE-02). **Not yet re-validated:** the restored snapshot is a verbatim copy of an earlier validated one; re-running VAL-01 against today's state of its links is a follow-up.
* **Deferred:** the publish/schedule/rollback endpoints and dialog (ADMN-01), the `PublishSource` implementation per collection (wiring), workflow status updates on the documents (WFL-01 wiring), outbox + cache invalidation (PUB-03).

## 24. Workflow and publish endpoints (WFL-01 wiring + PUB-02 wiring, implemented)
* **Source:** `apps/cms/src/publish/pageSource.ts` is the `PublishSource` for page-like documents: it reads the immutable `cms.revision.content` (the document as Payload stores it, depth 0), the route, shared blocks and published link targets, builds the PUB-01 snapshot and the VAL-01 facts (approvals bound to the content hash, SEO-changed detection against the live revision, template preset, industry evidence tier, meta, links). Disabled sections are absent end to end (T02).
* **Endpoints** (`apps/cms/src/workflow/endpoints.ts`, Zod-validated bodies, `application/problem+json` errors, MFA-aware capability checks, all registered in `payload.config.ts`): `POST /api/admin/v1/:entityType/:id/submit-review`, `…/decisions`, `POST /api/admin/v1/publish`, `POST /api/admin/v1/publish/:batchId/rollback` (api/openapi.yaml updated: `reason` is required to publish, `PublishResult` carries `scheduleId` for a schedule, 400/409/422 documented).
* **State machine is the only writer of `workflowStatus`** (`workflow/service.ts`; the field stays server-only for the API): submit (draft → in_review, stores an immutable revision, returns the report minus PUB-APPR-001 since approvals are what review produces), decisions (hash-bound: a decision on stale content is 409; reviewer ≠ author; content/SEO by capability; all required approvals → approved, any rejection → changes_requested), publish (documents must be `approved`; committed batch → `published`).
* **Idempotency:** `Idempotency-Key` (16–80 chars) is required to publish. A retry with the same key and the same items returns the committed batch; the same key for a DIFFERENT request is `409 idempotency_conflict` (never a silent replay).
* **Limits (not yet done):** editing a `published` document does not yet move it back to draft (`edit_live`) — that and autosave/optimistic concurrency are WFL-03, so a republish of changed content needs it; the schedule runner (`runDueSchedules`) has no trigger yet (job/cron wiring with PUB-03/OPS-01); `scheduledFor` leaves the document `approved` until the job runs; entity types other than page-like collections are not publishable here (nav/settings/shared blocks arrive with NVG-02/SET-01); approved-proof counts and keyword ownership facts are not gathered yet (proof-required pages report 0 approved proof and so block unless waived).

## 25. Concurrency and edit state (WFL-03, implemented: server side)
* **Optimistic concurrency:** every page-like document has a server-owned `versionNo` (1 on create, +1 on every save, never client-writable). A save carries the version it was based on: `If-Match` on REST (required: missing → 428, malformed → 400), or `context.ifMatch` for internal callers that want the same protection. A stale value is **409** with `currentVersion` and merge guidance ("reload, copy your changes aside, re-apply; nothing was overwritten"). Pure rules: `content-rules/concurrency.ts` (`checkIfMatch`); hook: `workflow/edit-hooks.ts` (`trackVersionAndStatus`, in `definePageCollection`). Migration `20261209_180149_wfl_03_version_no`.
* **Edits move the state (invariant 2):** a reviewed-field edit sends an `approved` document back to `draft` (approval invalidated) and a `published` document to `draft` (a new draft revision; the live snapshot is untouched). Bookkeeping fields (`internalName`, owner, `versionNo`, `workflowStatus`, …; `REVIEW_EXCLUDED_FIELDS`) never do. Edits in `in_review` keep the status: the revision under review is immutable and publishing uses that revision, so late edits cannot slip into what was approved (they need a new submission after changes are requested).
* **Side effect to know:** the workflow's own status writes also bump `versionNo`, so an editor with a form open sees a 409 after a reviewer's decision and must reload.
* **Revision compare:** pure `diffDocuments(a, b)` (field-level, dotted paths) for "diff vs live" in the review queue (WFL-02).
* **Autosave:** enabled in the versions config (2 s interval); behaviour in the admin UI is **not verified** (no browser run yet). The unsaved-change guard and compare view are admin UI (WFL-02/SCT-05).

## 26. Cache invalidation outbox (PUB-03, implemented: sender + worker; receiver is apps/web)
* **Enqueue** is inside the publish and rollback transactions (`publish/outbox.ts` `enqueueInvalidation`): one `ops.outbox_event` (`topic='cache.invalidate'`, `idempotency_key='batch:<id>'`, payload `{batchSeq, tags}`). A committed batch therefore always has its event, a rolled-back or failed one never does, and an idempotent replay adds none. Tags only, never content (invariant 1): `page:<path>`, `entity:<type>:<id>`, `sitemap`; over 500 tags collapses to `*`.
* **Delivery** (`deliverDue`): claims due `pending`/`failed` rows and `in_flight` rows whose 60 s lease expired (crashed worker) with `FOR UPDATE SKIP LOCKED`; attempts count at claim. Failure → `failed` with backoff 5 s doubling, capped 60 s; after `max_attempts` (8) → `dead`, `onDead` fires. Cumulative retry window ≈ 4 min; longer outages dead-letter, alert, and `requeueDead` resets them. Proposed default, owner may tune.
* **Signing** (`packages/webhook`, shared by sender and the future receiver): `X-Enosis-Signature: t=<unix>,v1=<HMAC-SHA256 hex of "<t>.<body>">`, ±5 min tolerance, constant-time compare, replay guard consulted only after the signature is proven valid.
* **Alerts** (`checkAlerts` over `outboxStats`): any dead event, or oldest undelivered older than 5 min. **Reconcile** (`reconcileMissing`): a committed batch with no event gets a `reconcile:<id>` event tagged `*`.
* **Worker**: `pnpm --filter @enosis/cms worker [--once]` ticks schedules (`runDueSchedules`), delivery (needs optional `WEB_WEBHOOK_URL`; unset = events stay queued, nothing dropped), reconcile and alerts. Not run in this sandbox beyond tests; no real receiver exists yet (apps/web).

## 27. Slug / path change (RTE-02, implemented: service + endpoint `POST /api/admin/v1/:entityType/:id/path`)
`publish/slug.ts` `changeRoutePath`, one transaction serialised with publishing (publisher role + reason, audited as `route.change`):
* **Never published (reserved)**: the reservation moves; no redirect, no batch. **Withdrawn**: old retired, new reserved, no redirect (nothing was being served).
* **Live**: old route → `retired` (410 is the fallback if its redirect is ever removed); new path reserved; `cms.redirect` old→new **301**; every redirect that pointed at the old path is repointed to the new one, so there are never chains; the entity is republished at the new path in a new batch, then every live snapshot whose `links` mention it is republished from its own current revision (`publishPhases`: later phases resolve links against earlier ones), so internal links carry the new path. Sitemap is derived from current indexable snapshots, so it follows. One `cache.invalidate` event tags both old and new paths.
* **Rejected, nothing changed**: invalid path, unchanged path, path already a route (a retired path is never reused, so A→B→A is refused) or a redirect source, a republished page failing validation.
* `resolvePath` now answers `redirect` (one hop) before consulting the retired route. Route PATTERNS (what a path should look like per entity type) remain FND-03; this takes whatever valid path the publisher supplies.
* Not done: a pending slug change is not drafted/approved (it is an immediate publisher action); referrers are found via snapshot `links` only (menus resolve at API-01/NVG-02).

## 28. Redirect manager (RTE-03, implemented: service + endpoints `/api/admin/v1/redirects[/dry-run|/activate|/reject]`)
* **Rules** (`content-rules/redirect-rules.ts`, pure): CSV header `from,to,status,reason`, ≤5000 rows; statuses 301/302/308/410; every issue carries its CSV line. Rejected: external, protocol-relative, relative or non-canonical targets; self-redirects; duplicate sources; a source that is a live/reserved page; a target that is not a live page; a target that is itself redirected (**chain**, reported with its final destination) or gone; **loops** (also through existing redirects). A retired or withdrawn route path may be a source. Never auto-flattened.
* **Workflow** (doc 06): `redirect.create` (SEO reviewer) saves pending proposals in `cms.redirect_draft` (all or nothing; open proposals count in the chain check); `redirect.activate` (publisher) re-validates under the publish lock and upserts into `cms.redirect` with `approved_by`; the activator can never be the proposer (service check + DB CHECK, even for a user holding both roles). Rejected proposals stay on record. Activation queues a cache invalidation for the source paths.
* Gap: no UI yet (Redirects screen is part of the admin work); MIG-01 bulk import from the FND-03 manifest reuses this path once FND-03 closes.

## 29. Navigation publish (NVG-02, implemented: pure builder + service + endpoint `POST /api/admin/v1/navigation/publish`)
* `snapshot-builder/navigation.ts` `buildNavigation` (pure) → the resolved `NavigationSnapshot`. Per item: `enabled=false` hides it and its subtree (nothing deleted or reordered, so re-enabling restores the same label, position and children); schedule window `visibleFrom ≤ now < visibleUntil`; an internal item whose target is not published is dropped; a group lists explicit children, then `autoSource` entities (published service categories / industries, by title, de-duplicated by path), and is **omitted when empty** (NAV-05). Depth ≤ 3 (NVG-01 limit). Deterministic ordering (position, label, id).
* `publish/navigation.ts` `publishNavigation`: the menu is one singleton entity (`navigation`, fixed id). One transaction under the publish lock: resolve against current published snapshots, write a `cms.revision` (the draft items), a new `pub.snapshot` (`path` NULL, not indexable), audit `publish.navigation`, and a `nav` cache tag. It never writes a page snapshot, so page 200, canonical and the sitemap are untouched (invariant 6; T01-a/b).
* Capability `publish.global` (publisher). **Gaps / defaults:** no review/approval step for menus (hash-bound approvals are designed for page content); the menu is resolved when published, so publish it again after publishing or renaming pages it links to (automatic rebuild and the desktop/mobile preview are admin-UI work, NVG-03); `PublishResult` in the API reuses the existing schema.

## 30. Public Content API (API-01, implemented: `packages/content-api`; mounting in apps/web pending)
* `createPublicApi({ query }).handle(Request) → Response` serves `/api/public/v1`: `routes/resolve`, `navigation`, `sitemap`, `lists/{collection}`. The host connects `query` as **`enosis_public_ro`**; the package never imports Payload, pg or the CMS (layer rule `content-api-reads-only`). Tests run the whole API under `SET ROLE enosis_public_ro` and assert that role is denied `cms.*` and `ops.*`.
* Redirects and retired paths reach it through two views, `pub.redirect_map` and `pub.retired_path` (migration `api01_public_views`), so the role needs nothing in `cms`.
* **Resolve order**: redirect (one hop; 410 row → 410) → current snapshot (200, with `entityId`, `publishedAt`, `contentHash`, `ETag`, 304 on `If-None-Match`) → retired route (its 410/404) → 404. Reserved/withdrawn/draft paths are 404. Every response carries `X-Content-Batch` (highest committed batch) and `X-Request-Id`.
* **Failure**: any backend error ⇒ `503` + `Retry-After: 30` + `no-store`, never 404 (invariant 8). Errors are `application/problem+json` with `requestId`. Only GET/HEAD.
* **Gaps:** `site-settings` is served (SET-01, §34) and preview is §31; list filters (`category`/`industry`/`service`) return 400 until snapshots carry card facets; no request-id source other than the host's; cache headers (`s-maxage=30, stale-while-revalidate=60, stale-if-error=86400`) are a proposed default; contract testing is structural assertions, not Schemathesis (not installed).

## 31. Preview (PVW-01, implemented: tokens + endpoints; desktop/mobile toggle is admin UI)
* `@enosis/webhook` `signPreviewToken`/`verifyPreviewToken`: `<base64url claims>.<base64url HMAC-SHA256>` with `PREVIEW_SECRET`; claims `entityType, entityId, actorId, iat, exp`; default 15 min, **hard cap 30 min** enforced on mint and verify; constant-time compare.
* `POST /api/admin/v1/:entityType/:id/preview-token` (`read.content` + read access to the draft) and `GET /api/public/v1/preview/:token` in `preview/endpoints.ts`. The view renders the **live draft** through `pageSource.preview`, the same assembly `load` uses for publish (so preview cannot drift from publish); `?asOf=` shows scheduled sections at a date. `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`; **writes nothing** (no revision, snapshot, sitemap entry), which matters because the latest `cms.revision` is what approvals bind to. The actor is re-checked at use, so a user who loses access (or MFA enrolment) invalidates outstanding tokens.
* Defaults/gaps: the token is not single-use (reusable until expiry, by design for reload); a draft the builder rejects returns 422 with the reason; the preview host UI and the editor's ghosted-disabled-sections view are admin work (ADM-02).

## 32. Observability baseline (OPS-01, implemented: `packages/observability`, `publish/opsTick.ts`, worker wiring)
* **Request ids**: `requestIdOf` accepts an edge `X-Request-Id` only if it is a harmless token (`[A-Za-z0-9._-]{8,64}`), else mints a UUID; the workflow and preview endpoints use it for problem bodies and audit rows (no header-driven log injection).
* **Logs**: `createLogger` writes one JSON line per event (`time, level, service, msg` + fields; fixed keys cannot be spoofed by fields). `redact` removes values under password/secret/token/authorization/cookie/api key/email/phone/IP-hash/MFA keys at any depth and serialises errors without stacks (no PII or secrets in logs).
* **Metrics**: the doc 03 §6 list only (`publish.duration`, `publish.failed`, `outbox.lag_seconds`, `outbox.dead_count`, `crm.accepted_vs_delivered`, `web.snapshot_stale_seconds`, `cache.revalidate_failures`), typed counter/gauge, Prometheus text via `render()`. The worker sets the outbox gauges and `cache.revalidate_failures`; the others await their producers (publish timing, CRM, web).
* **Alerts** (`evaluateAlerts`, pure): dead-letter > 0 (critical), outbox lag > 300 s, publish failure in the last 15 min, 5xx rate > 2 % over ≥ 50 requests (404/410 are not errors), snapshot stale > 900 s, uptime probe failing. Thresholds other than the first two are PROPOSED defaults. **Routing**: `createAlertRouter` fans out to sinks (always a structured `kind:"alert"` log line; plus `ALERT_WEBHOOK_URL` when set), isolates a failing sink and de-duplicates a rule for 15 min.
* **Drill (acceptance)**: `test/db/outbox.test.ts` kills the receiver, ticks the worker on a simulated clock and asserts the dead-letter alert fires within 300 s, is logged, metered and routed, carries no PII, and clears after requeue.
* **Gaps**: no error-reporting vendor (Sentry-class is a third-party service: needs approval; the `ErrorReporter` port logs an exception line meanwhile); no HTTP `/metrics` endpoint, uptime probe, 5xx counters or OpenTelemetry exporter yet (hosting D-06 undecided); the alert gateway is a generic JSON webhook.

## 33. Media library (MED-01, implemented: `content-rules/media-rules.ts`, `collections/Media.ts`, migrations `media_01_media_collection` + `med01_constraints`)
* **Table**: Payload's `cms.media` (the reference schema's `cms.media_asset` is the design-time name; Payload owns the table per ADR-008). Server-only fields `kind` (from sniffed bytes), `sha256`, `scanStatus`; editor fields `usageRights` (owned/licensed/stock/client_permitted/public_domain, required), `rightsNote`, `owner` (required), `alt` (required unless `decorative`), `caption`, `transcript`. DB CHECKs: sha256 shape, alt-or-decorative, lowercase-safe filename.
* **Upload rules** (pure, `checkUpload`): type decided by **magic bytes**, not the client MIME or extension; allowed JPEG/PNG/WebP/AVIF/PDF; **SVG refused** (script risk); PDFs with active content (`/JavaScript`, `/Launch`, `/OpenAction`, embedded files) refused; caps 10 MB per image, 20 MB per PDF, 50 MP (header-only sharp metadata, so a decompression bomb is rejected without decoding). Filenames are rewritten to a safe slug (no traversal, no double extensions).
* **Derivatives**: 480/960/1600 px in WebP and AVIF via sharp (pinned 0.35.6, required by Payload for image sizes).
* **Access**: read `read.content`, create/update `content.edit`, delete `delete.referenced`; via `allow()`; audited with `auditHooks`.
* **Malware scan**: an optional scanner port; without one `scanStatus = unscanned` (honest, not "clean").
* **Proposed defaults / gaps**: size and pixel caps are proposals; no S3 adapter (a third-party dependency needing approval) so files use local storage; no public derivative delivery or CDN; originals are access-controlled only; the usage report is empty until hero/OG/logo fields reference media (SET-01 and section types).

## 34. Site settings (SET-01, implemented: `content-rules/settings-rules.ts`, `snapshot-builder/settings.ts`, `collections/SiteSettings.ts`, `publish/settings.ts`; migrations `set_01_site_settings` + `set01_constraints`)
* **Model**: `cms.site_settings` is a **singleton collection** (hook + unique index on `(true)`), not a Payload global, so access, audit (`auditHooks`) and the test harness are the same as every other collection. It holds the DRAFT: organisation names, logo variants (light/dark/mark), contacts, social links, default social image, notices, feature flags. Nothing is pre-filled: an empty value is absent from the snapshot (no invented contacts or links).
* **Rules** (pure, `settingsIssues`, one implementation used by the collection hook, the impact report and the publisher): email/phone shape; social links https-only, no userinfo, host must belong to the chosen network, one per network, max 8; notices ≤ 5, ≤ 240 chars, severity info/warning/critical, end after start; logos must be images (SVG/PDF refused); default social image JPEG/PNG/WebP at least 1200×630 (PROPOSED default).
* **Permissions** (no matrix change): editors (`content.edit`) edit general fields; **integration flags `chatbot` and `resourceGating` are Administrator-only** (`settings.system`; PROPOSED classification), enforced by field access (a denied write is silently dropped, like every denied field) and covered by tests; Administrator cannot edit general fields (no `content.edit`). Publishing is `publish.global` (publisher), with a required reason.
* **Publish** (`publishSettings`): builds the snapshot with `buildSiteSettings` (media → `{url, alt, width, height}` using the 960 px WebP derivative; alt falls back to the organisation name, never empty; disabled notices dropped; every flag an explicit boolean), re-validates, then in one advisory-locked transaction writes an immutable revision + batch + `pub.snapshot` (`entity_type='site_settings'`, no path, not indexable), an audit row and an outbox tag `site-settings`. Never touches a page snapshot, canonical or the sitemap.
* **Impact report** (`GET /admin/v1/site-settings/impact`, GLB-03): compares the draft's built snapshot with the live one (key-order independent) and lists the changed areas plus the published routes that will show them. Every area lives in the global header/footer/layout, so the scope is site-wide; the default social image is reported site-wide too because snapshots do not yet carry per-page social images (conservative, not guessed). An invalid draft returns `valid:false` with the reasons.
* **API**: `GET /api/public/v1/site-settings` serves the live snapshot, or safe defaults (all flags false) before the first publish. Notices carry their start/end so the site decides what is active at render time.
* **Media FKs are RESTRICT** (`set01_constraints`): media referenced by the settings cannot be deleted from under them.
* **Gaps**: media URLs are Payload's local file route (`/api/media/file/...`), so logos are not publicly deliverable until storage/CDN is decided (S3 adapter needs approval, D-06); the settings snapshot is not rebuilt automatically when a referenced media file changes (publish again); no admin UI yet (ADM-*); chatbot and resource gating are flags only, the features they would switch on do not exist yet.

## 35. Seed importer (IMP-01, implemented: `content-rules/import-plan.ts` (pure plan), `apps/cms/src/import/seed.ts` (runner), `pnpm --filter @enosis/cms import:seed [--apply] [--update]`)
* **Inputs**: `data/seed/*.json` (from the workbooks, doc 04 §5), validated with Zod at the boundary. Rows are matched **only** by `sourceId` (`SVC-nn`, `OFR-nn`, `IND-nn`). Categories have no id in the workbook, so their import key is `CAT:<slug>` (an internal key, not content).
* **Dry run** (default) reads only and prints counts that equal the Phase 0 generated report (8 categories, 36 services, 9 offers, 20 industries 6/7/7, variants, services per category); a unit test parses `docs/phase-0/generated/import-dry-run-report.md` and asserts equality (IMP-01 acceptance).
* **Apply** writes through the Local API as the importer (no user; access control bypassed on purpose so server-only `sourceId` can be set). Always `draft: true`; `workflowStatus` is never in the data, so nothing is above `draft`; industry `evidenceState` is always `unverified` (invariant 7); the seed's own `status` is ignored. Order: categories → services → offers → industries; relations are resolved by source id (a failed parent fails its children, reported). Each document write is audited by the collection hooks with the run's reason; a closing `import.seed` audit row carries the counts (the import log).
* **Idempotency/safety** (`planSeedImport`): unchanged rows are skipped (rerun = 0 creates); a row an editor changed is **drift**: reported, not overwritten, unless `--update` AND it is still a draft; rows past draft are never touched; imported rows missing from the seed are reported as unknown and never deleted; a seed slug already used by a non-imported row is a **conflict** (not created). Rows that break rules (bad slug, unknown category/variant/tier, a routed offer, orphan parent) are refused with the reason.
* **Mapping**: category (name, slug, order); service (name→title/internalName, slug, category, variant + derived template key, primary keyword, US SV, order within category); offer (name, order, enabled, parent; never a slug or route); industry (name, slug, tier, persona→`targetBuyer`, claim guardrails, keyword, suggested H1, draft SEO title/description).
* **Deliberately not imported (PROPOSED defaults, owner to confirm)**: (a) **no sections** are generated from the brief. Its `use_cases` and `faq_topics` are topics, not authored copy, and the registered `use_cases` section needs a title AND text per item; writing the text would invent claims. Editors author sections in the composer (CNT-01). (b) Evidence and demand columns with no field today (`evidence_strength`, `project_evidence`, `evidence_sources`, `deployment_decision`, `us_sv`/`global_sv`/`us_kd`, `ahrefs_parent_topic`, `business_objective`) are not stored; adding editor-only fields is a schema decision. (c) Service template variants are the provisional ones from the workbook (FND-01 open) and the service count is the seed's 36 (FND-02 open).
* **Gaps**: no admin UI for the report; not run against production; a partially failed apply is repaired by rerunning (each document is its own transaction).

## 36. Review queue (WFL-02, implemented: `apps/cms/src/workflow/queue.ts`, `GET /api/admin/v1/review-queue`, admin view `/admin/review`)
* **Contents**: every page-like document in `in_review` (read as drafts, `overrideAccess:false`, so a reviewer sees only what their role may read), oldest submission first. Each item carries the latest `cms.revision`, the diff against the live snapshot's revision (`diffDocuments`, flattened to readable leaves with noise fields removed; for a never-published document the whole submitted content with no Live column), recorded decisions with reviewer emails, the approval kinds still missing, rejected kinds, and `canDecide{content,seo,legal}`.
* **canDecide** is true only when the caller holds the capability, is not the submitter, has no decision on this revision, and the kind is still missing. The server enforces the same rules on `POST .../decisions`; the UI is a convenience.
* **Decisions** bind to the revision `contentHash` the reviewer saw; an edit after review produces a new hash and the decision is stale (409). **PROPOSED default:** a rejection requires a comment (400 otherwise).
* **UI**: server-rendered Payload view with nav link; the client form only POSTs the decision and refreshes. Checked in Chromium at 375 and 1440 px (reject without comment blocked; approve recorded). Not run: axe, dark mode.
* **Gaps**: no per-field comments, no stale-approval banner beyond the hash check, non-page singletons (navigation/settings) are not in the queue.

