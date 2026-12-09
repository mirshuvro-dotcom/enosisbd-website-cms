# ADR-004 — Flat detail routes, route registry, entity-reference links

**Status:** Proposed (routes lock after FND-03 URL audit) · **Date:** 2026-12-09

**Decision.** `/services/{slug}`, `/industries/{slug}`, `/our-work/{slug}`, `/insights/{slug}`; categories are organisational and have no route unless approved search intent exists. All internal links are entity references resolved at snapshot time; a `cms.route` registry guarantees global uniqueness; slug changes create a single-hop 301.
**Why.** Category moves never change URLs; no broken links on rename; collisions prevented in DB.
