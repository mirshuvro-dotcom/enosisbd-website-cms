# 08 · SEO, AEO, AIO, accessibility, security, performance, scalability — as architecture

Principle: each requirement is **owned by a mechanism** in the architecture and **verified by a gate** in CI or the publish validator. If a requirement has no mechanism it is not done. Targets are proposals to confirm (Spec §13), not measured results.

## 1. Technical SEO (SEO-01…05, §9)
| Requirement | Mechanism (where) | Verified by |
|---|---|---|
| Normalised routes; single-hop redirects; preferred HTTPS host | Route registry + `packages/content-rules/route.ts`; edge/middleware canonicalises host/slash/case in one hop | T04; crawl test (`e2e/crawl`) |
| Self-canonical on 200 indexable; override restricted | `packages/seo/metadata.ts`; `canonical_override` field access = SEO reviewer | unit + T06 |
| Sitemap = published ∧ canonical ∧ indexable ∧ 200; `lastmod` only on meaningful change | `snapshot.indexable`, `lastmod` set by `content_updated_at`/hash-of-reviewed-fields change, not by any save | T01/T04 sitemap diff |
| Robots by environment; CDN/WAF crawler access | `packages/seo/robots.ts`; staging/preview deny-all; allowlist search & retrieval bots by approved policy | CI: robots snapshot test; post-deploy bot-access check |
| Lifecycle (draft noindex, noindex-published, withdraw 404, retire 301/410, 503 on backend failure) | Route states + resolve endpoint contract | T03/T04/T05 |
| Keyword ownership, duplicate title/intent, orphan warnings | `SEO-DUP-*`, orphan check = no inbound link in current snapshot graph | publish validator unit tests |
| Noindex internal search/thin filters; no infinite crawl variants | Filters are query params → `noindex,follow` + canonical to hub; pagination via real links, `rel` not relied on | crawl test |
| Breadcrumbs, semantic H1–H3, descriptive links, HTML-rendered copy | Template layer + validator (single H1, heading order lint on rich text) | axe + HTML snapshot tests |

## 2. AEO / AIO (§10)
| Requirement | Mechanism | Verified by |
|---|---|---|
| AEO-01 answer-first summary | `direct_summary` is *required* in S/T/C/industry/case; 40–70 word warning | validator |
| AEO-02 semantic structure, no-JS readable | RSC server-rendered HTML; disclosure via `<details>`; accessible tables | `curl`-based E2E asserts H1, summary, FAQ text, links present in raw HTML |
| AIO-01 evidence, no fabrication | Proof model with approval/expiry/permission; claim guardrails; `PUB-PROOF-*`; author credentials only if verified | T07 |
| AIO-02 consistent entities | Services/industries/technologies are entities; names rendered from the entity, never retyped; relationship links from IDs | link-graph test |
| AIO-03 valid JSON-LD only for visible approved facts | `packages/seo/jsonld.ts` builds from the **same snapshot data** that renders; hidden sections excluded; Organization/WebSite global; BreadcrumbList, WebPage, Service, Article/BlogPosting; FAQPage optional | schema validation + "hidden section absent" test (T02) |
| AIO-04 retrieval access, training opt-outs distinguished | `robots.ts` policy object (per-bot allow/deny, reviewed by SEO/legal); log-based bot monitoring | post-deploy check; dashboard |
| AIO-05 measurement | GSC, GA4 events (ANA-01), AI-referral segment, conversions by `source` entity; stated as directional | dashboards (Phase 2/3) |
No special "AI schema", no llms.txt dependency, no claims of guaranteed AI placement (matches Google guidance referenced in Spec §10).

## 3. Accessibility (WCAG 2.2 AA target)
Mechanisms: tokens with asserted contrast; primitives with accessible names/focus/targets; `eslint-plugin-jsx-a11y`; **axe in Playwright on every template fixture and every route in the crawl**; validator rules for alt text, heading order, table headers, link text ("click here" blocklist); admin: Payload's accessible defaults + custom components held to the same tests. Manual: keyboard + SR walkthrough per release (T08). Not claimed until assessed.

## 4. Security (§13)
| Control | Mechanism |
|---|---|
| AuthN | Payload auth + TOTP MFA; SSO adapter port; session limits; lockout/rate limit; passkey-ready |
| AuthZ | Single permission matrix → Payload access fns (collection **and field**) → re-checked in custom endpoints; REST/Local API parity tests (T06) |
| Data isolation | 3 DB roles (doc 03); `pub` snapshot only for web; PII app-level encrypted; secrets never in `apps/web` (lint rule) |
| Injection/XSS | Lexical→allowlisted JSON; sanitise on write and render; React escaping; no `dangerouslySetInnerHTML` except the `RichText` component (lint-restricted); strict CSP (nonces), `Trusted Types` report-only first |
| CSRF/clickjacking | SameSite=Lax cookies + CSRF token for cookie-auth admin mutations; `frame-ancestors 'none'` (preview host allows CMS origin only) |
| SSRF/open redirect | External URL allowlist/validator for nav/CTA/redirects; redirects only to internal paths or allowlisted hosts |
| Uploads | Signed upload URLs, MIME sniff vs extension, size caps, image re-encode via sharp (strips payload/EXIF GPS), AV scan, private originals |
| Abuse | Rate limits (IP + fingerprint) on intake/login; honeypot + bot challenge via `ChallengePort`; payload caps; unknown-field rejection |
| Supply chain | Lockfile, pinned CMS version, OSV/`npm audit` + Dependabot/Renovate, gitleaks, SBOM in CI, provenance on build |
| Preview | Signed HMAC token ≤30 min, separate host, `no-store`, noindex, not in sitemap, bound to actor/revision |
| Audit | Append-only `ops.audit_log` (DB trigger), request IDs, PII redaction in logs |
| Backup/DR | Encrypted PITR backups; RPO ≤24 h (≤1 h target for `ops`), RTO ≤4 h; restore drill before launch and quarterly (T10) |

## 5. Performance (targets from Spec §13)
p75 field **LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1**. Architecture-level levers: SSG/ISR HTML from CDN; no CMS call on the cached path; **JS budget** (initial route ≤100 KB gz excluding framework baseline; most sections are server components with zero client JS; only menu, disclosure fallbacks, consent, forms hydrate); self-hosted subset fonts with preload; AVIF/WebP with explicit dimensions and `sizes`; LCP image `fetchpriority=high`, others lazy; no third-party scripts before consent; CSS per route via modules; Lighthouse CI budgets as a PR gate (lab, mobile profile), RUM (web-vitals → analytics, consent-aware) post launch.

## 6. Scalability & maintainability
Proposed capacity assumption (confirm, G-10): launch ≈ 36 services + 6–20 industries + ≈ 20 cases + ≈ 60 articles + ≈ 30 pages ≈ **≈ 150 routes**; test at **10× = 1,500 routes**, ≈ 50 concurrent editors-equivalent API load, and 200 rps public burst *served from CDN* (origin 20 rps). Mechanisms: indexed queries, bounded lists (limit ≤50, cursor), snapshot reads by unique index (`snapshot_current_path_uq`), tag-based invalidation (no purge-all), outbox workers with `SKIP LOCKED`, versioned schemas/APIs, forward-only migrations with rollback notes, schema-version migrations for sections. Tests: k6 scenarios (resolve, list, intake), publish of 100-item batch < 30 s, concurrent publish + purge-failure test.

## 7. Privacy & analytics (PRV-01, ANA-01, CRM-05)
Consent manager state is the only gate for non-essential tags (`packages/analytics` refuses to emit before consent); event schema typed and PII-free (lint + unit test that rejects keys like `email`, `message`); URLs scrubbed of query PII; CRM contact only on identified submissions; retention enforced by a nightly job on `ops.form_submission.retention_until`.
