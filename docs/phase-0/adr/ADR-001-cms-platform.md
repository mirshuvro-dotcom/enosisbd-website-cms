# ADR-001 — Payload 3 as CMS engine (extend, don't build)

**Status:** Accepted 2026-12-09 — spikes SPK-01..03 pass, SPK-04 partial (see SPIKE-REPORT-phase1.md); Payload pinned to 3.95.0 · **Date:** 2026-12-09

**Context.** Spec §2/§16: evaluate headless CMS first, build custom only where justified.
**Decision.** Self-hosted Payload 3.x on PostgreSQL inside a Next.js app, plus Enosis-owned extension packages (workflow, routes, snapshot-builder, outbox).
**Alternatives.** Directus (BSL licence terms to verify, weaker typed-block model), Strapi 5 (RBAC/workflow tier unverified), Sanity (hosted proprietary store, not Postgres), custom (months of undifferentiated admin work). Scores: doc 02 §2.
**Consequences.** (+) Typed blocks, field-level access, TS end-to-end, MIT. (−) Fast-moving framework → exact pin + upgrade lane; our publish contract is CMS-independent so replacement cost is bounded to `apps/cms`.
**Reopen if:** SPK-02 (atomic snapshot publish) or SPK-03 (REST+Local API role parity) fail.
