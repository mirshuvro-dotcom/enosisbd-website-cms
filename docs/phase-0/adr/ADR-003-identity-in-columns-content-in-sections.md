# ADR-003 — Identity in columns, content in sections

**Status:** Proposed · **Date:** 2026-12-09

**Decision.** Routable entities hold identity/relations/gating state as columns. Presentational and narrative content (challenges, outcomes, capabilities, FAQs…) lives only in typed section instances validated by the registry. Exceptions: data that is joined, filtered, gated or fed to schema.org (case results, permissions, keyword, tier, evidence state).
**Why.** Prevents duplicated fields and duplicated validation; template differences become presets; disabling a section removes all its outputs (HTML, TOC, JSON-LD).
**Consequence.** Spec §6 'required fields' become template-required section types (PUB-TPL-001).
