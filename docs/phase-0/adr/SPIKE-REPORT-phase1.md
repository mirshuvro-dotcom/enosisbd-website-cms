# Spike report — SPK-01..04 (backlog FND-05) · 2026-12-09

Environment: PostgreSQL 16.15, Payload **3.95.0** (+ db-postgres, richtext-lexical, next adapters 3.95.0), Next 16.5.1 (inside Payload's peer range `>=16.4.5 <17`), Zod 4.6.7. Source: `spikes/phase1/`. Result: **16/16 checks passed**.

| Spike | Criterion | Result | Evidence |
|---|---|---|---|
| SPK-01 | Blocks field with ≥6 section types validated by a **shared Zod registry**; bad variant/payload rejected | **PASS** | Blocks generated from one `REGISTRY` (6 types); invalid variant and a 2-pair `challenges` payload rejected by Payload field validation; valid 3-block doc accepted |
| SPK-02 | Multi-entity publish in **one transaction**; failing validator leaves previous snapshot live | **PASS** | Batch with 1 invalid item → 422, 0 snapshots; valid batch → 202, 2 current; replay with same key idempotent; later batch with 1 failing item → 422 and prior snapshots untouched |
| SPK-03 | Editor denied publish + `canonicalOverride` via **REST and Local API**; SEO reviewer allowed | **PASS** | REST `POST /publish` 403; native `_status=published` 403 (both APIs, via `beforeChange` hook); canonical write by editor is silently dropped by field-level access (REST 200, value not persisted); SEO reviewer persists it |
| SPK-04 | Signed preview in Next with noindex/no-store; revision diff | **PARTIAL** | Version history retains distinct revisions (diff source) ✔; HMAC token accepts valid, rejects forged/expired ✔. **Not yet tested:** rendering in the Next app with `X-Robots-Tag`/`no-store` headers → carried into PVW-01 acceptance |

## Findings that change the design
1. **Native publish is a back door.** Payload's own `_status: published` must be blocked for non-publishers (hook above). In production *all* publishing is forced through the Workflow API; the collection-level hook rejects direct `_status=published` from everyone except the publish endpoint's internal call. Added to AUTH-01 / PUB-02 acceptance.
2. **Field-level denial is silent** (value stripped, HTTP 200), not 403. Admin UI must hide such fields; tests assert non-persistence and an audit row; do not rely on a 403 for field denials.
3. **Our publish transaction uses the adapter's `pg` pool** (`payload.db.pool`), outside Payload's own transaction. Acceptable (snapshots are ours), but reads inside the batch must use the draft version explicitly (`draft: true`) — covered by test.
4. Payload logs a full stack at ERROR for expected 403s: set log levels/filters in OPS-01 so alerts don't fire on expected denials.

## Decision
ADR-001 moves **Proposed → Accepted** with Payload pinned to **3.95.0** (re-evaluate at each minor via the upgrade lane). SPK-04's rendering half remains an open acceptance item under PVW-01, not a blocker for scaffolding.
