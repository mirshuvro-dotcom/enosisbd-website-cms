# 02 · CMS evaluation (buy / build) and final technology stack

## 1. Decision criteria (weighted)

Derived from non-negotiables in the Spec. Weight 1–5.

| # | Criterion | W | Why it matters here |
|---|---|---|---|
| C1 | Typed, versioned **block/section** model with per-block validation | 5 | Core of §4; editors compose, devs control. |
| C2 | Drafts, **revisions**, scheduling, preview with signed access | 5 | §8, §9. |
| C3 | Field-level RBAC, custom roles (6), server-enforced | 5 | §8 — e.g. only SEO reviewer edits canonical. |
| C4 | Extensibility for custom workflow (hash-bound approvals, atomic publish, snapshots) | 5 | The Spec's publish model is non-standard. |
| C5 | PostgreSQL + migrations + schema in code (git) | 4 | §2 rule: schemas, migrations in version control. |
| C6 | TypeScript end-to-end; shared validators with the frontend | 4 | "no duplicated business logic". |
| C7 | Licence & cost (self-hostable, no seat/record tax for 6 roles) | 4 | Ownership. |
| C8 | Admin UX quality, customisable | 3 | Marketing independence. |
| C9 | Ops simplicity (fewest deployables) | 4 | R-09. |
| C10 | Ecosystem maturity / bus-factor | 3 | 5-year maintainability. |

## 2. Options (scores 1–5, my assessment — to be confirmed by spike SPK-01..04)

| Option | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 | **Weighted /210** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Payload 3 (self-hosted)** | 5 | 4 | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 3 | **192** |
| Directus (self-hosted) | 3 | 3 | 4 | 3 | 3 | 3 | 3 | 4 | 4 | 4 | 141 |
| Strapi 5 | 4 | 4 | 3 | 3 | 3 | 4 | 3 | 4 | 4 | 4 | 150 |
| Sanity (hosted) | 5 | 4 | 3 | 3 | 1 | 4 | 2 | 5 | 5 | 4 | 150 |
| Custom-built CMS | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 2 | 2 | 1 | 177 |

Weighted = Σ(weight × score). Custom is the runner-up on raw fit (177 vs 192) but loses on admin UX, ops and ownership burden (building auth, rich text editor, media library, versioning UI, access UI = months of undifferentiated work).

### Findings behind the scores
- **Payload 3**: MIT licence; Next.js-native (admin and Local API run inside a Next app); Postgres via Drizzle adapter; `blocks` fields, drafts/versions/autosave, access control as functions down to field level, hooks, jobs queue, S3 storage adapter, official SEO / redirects / form-builder plugins. Gaps vs Spec (we build): hash-bound approvals, atomic batch publish into `pub.snapshot`, route registry, impact reports. [Payload releases](https://github.com/payloadcms/payload/releases) · [MIT announcement](https://dev.to/payloadcms/payload-is-now-completely-free-and-open-source-5ack). Version must be pinned at Phase 1 kickoff — search results I could retrieve did not give a verified "current" version.
- **Directus**: data-first/schema-in-DB model; polymorphic blocks (M2A) workable but clumsy for ordered typed sections; source-available **BSL 1.1** with a revenue/headcount grant whose thresholds the vendor has restated (reported as <$5M revenue and 25 vs 50 staff) — a licence-compliance item to verify, not a blocker. [Directus relicensing](https://directus.io/bsl-faq).
- **Strapi 5**: strong dynamic zones and draft/publish; I could not verify in this session which review-workflow/RBAC features sit behind its paid tier — **treat as unverified**; field-level RBAC and custom approval would need it.
- **Sanity**: best-in-class editor and structured content, but proprietary hosted datastore (not Postgres, content outside our DB/backup/RPO control, usage-priced) → conflicts with §2 "PostgreSQL" and portability rules.
- **Custom**: rejected: no requirement is un-meetable with Payload + extensions (Spec §16: "build custom only where requirements justify ongoing ownership").

## 3. Recommendation (ADR-001)

**Payload 3 as the admin/API engine, with Enosis-owned extensions for what the Spec requires beyond a CMS.** Extensions are small, isolated packages: `workflow` (approvals + publish batch), `routes` (registry/redirects), `snapshot-builder`, `outbox`. If Payload ever has to be replaced, the public contract (Snapshot JSON + `openapi.yaml`) and the `pub` schema do not change.

**Phase 0 exit spike (must pass before Phase 1 starts)** — 3 working days, throwaway branch:

| Spike | Pass criterion |
|---|---|
| SPK-01 | A `blocks` field with ≥6 section types validates payloads using a *shared* Zod schema from `packages/sections` and rejects bad variants. |
| SPK-02 | A `beforeChange`/custom endpoint publishes 3 entities in **one transaction** into `pub.snapshot`; a deliberately failing validator leaves previous snapshot live. |
| SPK-03 | Role matrix: Editor gets 403 on publish & `seo.canonical_override` via **REST and Local API**; SEO reviewer can edit canonical. |
| SPK-04 | Draft preview via signed token renders in the Next app with `noindex` + `no-store`; Payload version history shows diff of two revisions. |
Failure of SPK-02 or SPK-03 reopens the decision (fallback: Strapi 5 or custom on the same `pub` contract).

## 4. Final technology stack

| Layer | Choice | Justification / rejected alternative |
|---|---|---|
| Language | TypeScript 5.x strict, Node 22 LTS | Single language; shared validators. |
| Monorepo | **pnpm workspaces** (no Nx/Turborepo initially) | Few packages; add Turborepo only if CI time demands (R-09). |
| CMS/API | **Payload 3.x** (pin exact), Lexical rich text | See above. |
| Public site | **Next.js (App Router), React Server Components**, ISR + tag revalidation | Server-rendered HTML for AEO-04; `stale-if-error`. Alt: Astro (lighter, but second framework next to Payload's Next). |
| DB | **PostgreSQL 16**, Drizzle migrations (via Payload) + hand-written SQL for `pub`, `ops` | §2. |
| Validation | **Zod** schemas in `packages/sections`, `packages/content-rules` | One source for admin + publish + web. |
| Styling | **CSS Modules + CSS custom properties (design tokens)**, `@layer` order; *no* Tailwind, no component kit | Avoids default-framework look (DES-01); tokens are the contract; zero runtime CSS-in-JS. |
| Rich text | Lexical (Payload), allowlisted nodes; serialised to our own `RichText` JSON → rendered by one React component | Portable (no vendor HTML). |
| Media | S3-compatible object storage + `sharp` derivatives (AVIF/WebP) + CDN | §13. |
| Jobs/queue | Payload Jobs + `ops.outbox_event` (Postgres `FOR UPDATE SKIP LOCKED`) | No Redis/Kafka until measured need. |
| Search (MVP) | Postgres FTS over `pub.snapshot` | G-07. |
| Auth | Payload auth + **TOTP MFA**; OIDC/SSO adapter port (enterprise IdP later) | ADM-04. |
| Forms/CRM | Server-side only; `CrmPort` interface + adapter per vendor; bot challenge via provider-agnostic `ChallengePort` | Vendor TBD (D-04). |
| Consent/analytics | Self-built minimal CMP *or* vendor via `ConsentPort`; GA4 behind consent; events typed in `packages/analytics` | D-05. |
| Testing | Vitest (unit), Playwright (E2E, a11y via `@axe-core/playwright`, visual), pgTAP-style SQL tests, k6 (load), Lighthouse CI | Doc 09. |
| Quality | ESLint (+ `jsx-a11y`), Prettier, `tsc --noEmit`, `knip` (dead deps), `dependency-cruiser` (layer rules), `npm audit`/OSV, gitleaks | Enforces "no unnecessary dependencies". |
| Hosting | **Provider-neutral containers** (Docker): `web`, `cms`, Postgres, S3, CDN/WAF. Default proposal: managed Postgres + 2 container services + Cloudflare-class CDN | D-06; nothing in code is vendor-specific. |
| Observability | OpenTelemetry → structured JSON logs with request IDs, Sentry-class error reporting, uptime probes | §13. |

### Dependency policy
New runtime dependency requires: (1) a written reason in the PR, (2) no native stdlib/existing-dep equivalent, (3) maintained (release < 12 months), licence MIT/Apache/BSD/ISC, (4) `knip` clean. Target ≤ 25 direct runtime deps in `web`.
