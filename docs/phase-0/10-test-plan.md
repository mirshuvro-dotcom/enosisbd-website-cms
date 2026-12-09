# 10 · Test strategy and case catalogue

Pyramid: **unit** (pure packages: rules, sections, seo, snapshot-builder — the bulk) → **integration** (Postgres + Payload Local API, outbox, publish tx) → **E2E** (Playwright, seeded stack) → **non-functional** (axe, Lighthouse CI, k6, ZAP baseline). Rule: a business rule has exactly one implementation (in `packages/*`) and is tested there; E2E proves wiring, not logic. Real content fixtures (from `data/seed`), not lorem ipsum.

Environments: CI per PR (ephemeral Postgres, MinIO, mock CRM server with fault injection, fake clock). Nightly: crawl + load + visual full matrix.

## Spec acceptance tests expanded (T01–T10)

| ID | Level | Setup | Steps | Expected (pass/fail oracle) | Backlog |
|---|---|---|---|---|---|
| T01-a | E2E | Insights published, 3 articles, header+footer items | Editor disables header item → Publisher approves+publishes | Desktop+mobile header lacks Insights; footer link intact; article `200`, self-canonical, in sitemap; sitemap diff = ∅ | NVG-02 |
| T01-b | E2E | after T01-a | Re-enable | Same label, order, children (DB row identical except flag) | NVG-02 |
| T01-c | unit | parent disabled | build nav snapshot | Descendants hidden only in that location; empty dropdown omitted | NVG-02,NVG-03 |
| T02-a | unit+E2E | Service S with FAQ+case_cards | Disable both | Raw HTML, JSON-LD, TOC, related output contain neither; no empty heading/gap (DOM assertion: no `section` with no content; bounding boxes contiguous) | PUB-01,UI-02 |
| T02-b | unit | disable required `challenges` | publish validate | Blocked `PUB-TPL-001` | VAL-01 |
| T02-c | E2E | restore | re-enable | Payload identical (hash equal) | SCT-03 |
| T03-a | E2E | live page | Save edit (draft); fetch public | Public hash unchanged | PUB-02 |
| T03-b | E2E | approved | Publish | New snapshot visible ≤5 min (assert ≤60 s in CI with fake purge) | PUB-02,PUB-03 |
| T03-c | integration | inject validator failure on 2nd of 3 items | Publish batch | 422; **no** snapshot changed; `publish_batch.status=failed` | PUB-02 |
| T03-d | chaos | webhook endpoint down | Publish | Outbox retries w/ backoff; reconciled via batch seq; alert raised | PUB-03 |
| T03-e | integration | two concurrent publishes of same entity | run | One wins; other 409/serial; no torn state | PUB-02 |
| T04-a | E2E | live service | Change slug | Old → single 301 → new 200; canonical new; sitemap old removed/new added; referrers' links updated | RTE-02 |
| T04-b | unit | existing path | slug collision / loop | Rejected with message | RTE-01,RTE-03 |
| T04-c | E2E | retire w/o successor | Retire | 410 (or approved 404); removed from menus/related/sitemap; never redirect to home | RTE-03 |
| T05-a | E2E | stop CMS/DB | request cached page | Served stale `200` | WEB-01 |
| T05-b | E2E | stop CMS/DB, cold cache | request | `503` + `Retry-After` — **never 404**; log+alert | WEB-01,OPS-01 |
| T06-a | API | Editor token | `POST /publish`, patch `canonical_override`, settings | 403 on REST **and** Local API; audit rows written | AUTH-01 |
| T06-b | E2E | no/forged/expired preview token | open preview | 401; valid → noindex, `no-store`, not in sitemap | PVW-01 |
| T06-c | integration | XSS corpus in rich text, alt, nav label, CTA URL (`javascript:`) | save → render | Sanitised/rejected; CSP report-only clean | HRD-01 |
| T06-d | SQL | public role | read `cms.*`, `ops.*` | Denied (in `reference-schema.tests.sql` today) | DB-01 |
| T07-a | E2E | new service with industry link | publish | Appears on hub in right category; metadata, JSON-LD, related, canonical correct | WEB-02,SMD-01 |
| T07-b | unit | proof without approval / expired / client denied | publish | Blocked `PUB-PROOF-001` | VAL-01 |
| T07-c | unit | industry `validate` tier, evidence unverified | publish | Blocked `PUB-EVID-001` | VAL-01 |
| T07-d | unit | duplicate primary keyword | publish | Reviewer decision required (`SEO-DUP-*`) | SMD-02 |
| T08-a | Playwright | each template × {min,typical,max,stress} × {320,375,768,1024,1440} | load | `scrollWidth ≤ innerWidth`; axe 0 serious/critical; no empty sections | UI-02,WEB-03 |
| T08-b | manual | 3 templates | keyboard + NVDA/FF + VO/Safari | Checklist in doc 07 §5 passed | A11Y-01 |
| T08-c | visual | baseline from approved design | diff | ≤0.1 % pixel budget | DSN-01,UI-02 |
| T09-a | E2E+mock CRM | form with consent + UTM | submit | Lead mapped (fields, landing URL, UTM, referrer, submission ID); dedupe on repeat | LEAD-01,LEAD-02 |
| T09-b | fault injection | CRM 500/timeout | submit | Retries w/ backoff → DLQ → alert; UI says "received", never "delivered" until confirmed | LEAD-02 |
| T09-c | E2E | consent denied/revoked | browse + submit | No analytics/marketing requests; events stop on revoke; no PII in any analytics call | CNS-01,ANL-01 |
| T10-a | crawl | staging & prod | crawl all | Status/canonical/robots/sitemap consistent; no orphan indexable page; no redirect chains | MIG-01 |
| T10-b | ops | prod-like | restore backup in clean env | RTO ≤4 h; row counts + checksum match | OPS-02 |
| T10-c | k6 | 10× content | load | Targets doc 08 §6 | LOAD-01 |

## Additional suites (derived from this design)
| ID | What | Why |
|---|---|---|
| X01 | Registry contract: each section fixture validates; migration vN→vN+1 preserves fixtures | CMP-05 safe evolution |
| X02 | Preset change does not mutate existing pages; reset shows diff | CMP-04 |
| X03 | Related-content determinism (property-based) and "no filler" | CMP-06 |
| X04 | Seed idempotency: import ×2 ⇒ identical DB; never > draft | IMP-01 |
| X05 | OpenAPI contract tests against running API (+ fuzz on intake) | API-01 |
| X06 | Optimistic concurrency: two editors save same entity | WFL-03 |
| X07 | Approval invalidation: reviewed vs non-reviewed field edit | WFL-01 |
| X08 | Raw-HTML (no-JS) assertion: H1, summary, FAQ text, links, evidence present via `curl` | AEO-02/AIO-04 |
| X09 | JSON-LD only from visible approved facts; validates | AIO-03 |
| X10 | Dependency-cruiser layer rules; `apps/web` cannot import `crm`/`payload` | Architecture |

## Gates
PR: lint, types, unit, integration, X-suites touched, axe on changed templates, bundle budget. Main: full E2E T01–T09 subset, visual diff. Nightly: crawl, Lighthouse, load. Release: T01–T10 + manual a11y + restore drill.
