# ADR-002 — Public site reads immutable published snapshots only

**Status:** Proposed · **Date:** 2026-12-09

**Context.** Spec §2: public frontend reads published snapshots; draft saves don't change the site; failed validation leaves previous revision live; CMS not on the critical path.
**Decision.** A publish batch validates then writes fully-resolved JSON snapshots to `pub.snapshot` in one transaction (`is_current` flip). Web reads via `enosis_public_ro` (Content API or direct SQL behind a `ContentSource` port). Rollback = new batch.
**Alternatives.** Query live CMS tables per request (couples availability and leaks draft surface); static export of files to object storage (viable later; adds a second store).
**Consequences.** (+) Atomicity, simple 503/stale logic, trivial rollback, DB-level isolation. (−) Snapshot builder must be kept in sync with templates — mitigated by one builder shared with preview.
