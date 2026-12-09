# ADR-006 — One implementation of every business rule

**Status:** Proposed · **Date:** 2026-12-09

**Decision.** Pure TypeScript packages (`sections`, `content-rules`, `snapshot-builder`, `seo`) own schemas, publish validation, related-content logic, route rules and JSON-LD. Admin UI, API, import and web all call them; none re-implement. dependency-cruiser enforces direction (apps → packages; web ↛ crm/payload/db).
**Consequence.** Rules are unit-testable without a DB; E2E proves wiring only.
