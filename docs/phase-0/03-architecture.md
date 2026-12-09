# 03 · System architecture and project structure

## 1. Context

```mermaid
flowchart LR
  subgraph Editors
    E[Editor / Reviewer / Publisher / Admin]
  end
  subgraph Cloud[Enosis platform]
    CMS["apps/cms<br/>Payload admin + Workflow API + workers"]
    WEB["apps/web<br/>Next.js public site + Intake API"]
    DB[("PostgreSQL<br/>cms · pub · ops")]
    S3[("Object storage")]
    CDN[CDN / WAF]
  end
  V[Visitor / crawler] --> CDN --> WEB
  E -->|SSO+MFA| CMS
  CMS -->|read/write| DB
  WEB -->|"read-only role (pub.* only)"| DB
  WEB -->|"INSERT ops.* via intake role"| DB
  CMS --> S3
  CDN --> S3
  CMS -->|"signed webhook (cache tags)"| WEB
  CMS -->|outbox worker| CRM[(CRM)]
  WEB -.->|consented events| GA[Analytics]
```

Two deployables, one Postgres, three schemas, three DB roles:

| Role | Can touch | Used by |
|---|---|---|
| `enosis_cms` | `cms`, `pub` (write), `ops` | `apps/cms` |
| `enosis_public_ro` | `pub` (SELECT) | `apps/web` content reads |
| `enosis_intake` | `ops.form_submission`, `ops.outbox_event`, `ops.consent_record` (INSERT only) | `apps/web` intake route |

A compromised public site therefore cannot read drafts, PII, or CRM secrets (the CRM adapter lives only in `apps/cms` workers).

## 2. Publish pipeline (Spec §2 "Deployment unit")

```mermaid
sequenceDiagram
  participant P as Publisher
  participant API as Workflow API
  participant V as Validator (packages/content-rules)
  participant DB as Postgres
  participant W as Web (Next)
  P->>API: POST /publish {items, Idempotency-Key}
  API->>DB: BEGIN; lock entities; load revisions
  API->>V: validate(revision graph, approvals hash, routes, links, proof)
  alt any blocking finding
    API-->>P: 422 ValidationReport (live snapshot untouched)
  else ok
    API->>DB: build snapshots (resolve links, related cards, enabled sections, JSON-LD inputs)
    API->>DB: flip is_current, upsert routes, redirects, outbox(cache.invalidate) ; COMMIT
    API-->>P: 202 {batchId, tags}
    DB-->>W: outbox worker → signed webhook (tags)
    W->>W: revalidateTag(...)
  end
```
Guarantees: all-or-nothing (one transaction); idempotent (key + batch seq); a failed webhook is retried and reconciled — the **web app also self-heals** by comparing `batch.seq` from `/routes/resolve` headers (`X-Content-Batch`) with its cache, so a lost webhook is bounded by `revalidate: 300` (the Spec's 5-minute SLA).

## 3. Read path and failure behaviour (Spec T05)

1. CDN → Next route handler → `getSnapshot(path)` using `fetch(..., {next:{tags:[…], revalidate:300}})` against the Content API (or direct SQL via `enosis_public_ro` in-process — implemented behind `ContentSource` port; choice is a Phase 1 perf decision, contract identical).
2. Backend timeout/5xx → serve the **stale cached** page (`stale-if-error`); with nothing cached → **503 + Retry-After** (never 404).
3. Unknown path → check `redirect` (single hop, normalised) → else 404; retired → 410.
4. Menus/settings are snapshots too; header renders from `NavigationSnapshot` — if absent, a baked-in fallback nav (build-time) prevents a navigation-less site.

## 4. Preview

`/api/admin/v1/{type}/{id}/preview-token` → HMAC token (≤30 min, bound to revision & actor) → `https://preview.enosisbd.com/…` (separate host, no sitemap, `X-Robots-Tag: noindex`, `Cache-Control: no-store`, basic bot-trap disallow, not linked anywhere). The preview app shares `packages/ui` and the **same snapshot builder** used for publishing (one code path = what you preview is what you publish). Desktop/mobile toggle = iframe widths 1440/390.

## 5. Security architecture (summary; detail in doc 08)
RBAC enforced in Payload access functions *and* re-checked in custom endpoints (tested via REST + Local API). CSP with nonces; no inline `style` from content; rich text sanitised on write and on render; uploads signed + MIME sniffed + size-limited + AV-scanned (ClamAV or provider); external URL allowlist rules in nav/CTA validators; secrets only in env/secret manager, never in `apps/web` bundles (lint rule: `no-restricted-imports` for `packages/crm`).

## 6. Observability
Request ID middleware → every log line; `publish.duration`, `publish.failed`, `outbox.lag_seconds`, `outbox.dead_count`, `crm.accepted_vs_delivered`, `web.snapshot_stale_seconds`, `cache.revalidate_failures`. Alerts: dead-letter > 0, outbox lag > 5 min, publish failure, 5xx rate (404/410 excluded), uptime.

## 7. Environments
`dev` (docker-compose: Postgres + MinIO + mailhog) · `staging` (production-like, SSO, basic-auth + noindex) · `production`. Robots policy generated per environment; staging/preview deny-all.

## 8. Deliberately not included (overengineering guard, R-09)
GraphQL · microservices · Kafka/Redis · headless-commerce · a visual page builder · per-page custom CSS · Kubernetes requirement · separate search service · i18n routing. Each can be added behind an existing port when a measured need appears.

## 9. Project structure

```
enosisbd-website-cms/
├─ CLAUDE.md  AGENTS.md  README.md
├─ apps/
│  ├─ cms/                    # Payload config, admin customisation, workflow endpoints, workers
│  │  └─ src/{collections,globals,access,endpoints,workers,admin}/
│  └─ web/                    # Next.js App Router public site + intake route handlers
│     └─ src/{app,templates,lib}/
├─ packages/
│  ├─ sections/               # Component registry: Zod schema + version + migrations per section type
│  ├─ content-rules/          # Publish validators, related-content algorithm, route/slug rules (pure TS)
│  ├─ snapshot-builder/       # revision graph → PageSnapshot (resolve links, filter sections, JSON-LD)
│  ├─ seo/                    # metadata, JSON-LD builders, sitemap/robots generation
│  ├─ ui/                     # React components + CSS Modules, consume tokens only
│  ├─ tokens/                 # tokens.json → CSS variables build (single source)
│  ├─ crm/                    # CrmPort + vendor adapters (server-only)
│  ├─ analytics/              # typed events, consent gate
│  └─ config/                 # eslint, tsconfig, dependency-cruiser rules
├─ db/                        # reference-schema.sql (Phase 0), migrations/ (Phase 1+), pub/ops SQL
├─ api/openapi.yaml           # contract; generated client types in packages/api-types
├─ data/seed/                 # derived seed JSON (from docs/source workbooks)
├─ docs/{phase-0,source,adr,editor-guide,runbooks}/
├─ e2e/                       # Playwright: lifecycle, a11y, visual, crawl
├─ scripts/                   # import, validation, tooling
└─ .github/workflows/         # ci.yml, security.yml, lighthouse.yml
```

**Dependency rules (enforced by dependency-cruiser):**
`apps/*` → `packages/*`; `ui` → `tokens`, `sections` (types only); `content-rules`, `sections`, `snapshot-builder`, `seo` are **pure** (no I/O, no React) and are the only home of business rules; `apps/web` may not import `crm`, `payload`, or `db`; `ui` never imports `apps`.
