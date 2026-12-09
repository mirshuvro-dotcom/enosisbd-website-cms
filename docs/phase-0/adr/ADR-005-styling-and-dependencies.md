# ADR-005 — CSS Modules + tokens, minimal dependencies

**Status:** Proposed · **Date:** 2026-12-09

**Decision.** CSS Modules over CSS custom properties generated from `tokens.json`. No Tailwind, no component library, no runtime CSS-in-JS, no GraphQL, no Redis/Kafka at launch. Dependency policy in doc 02 §4.
**Why.** DES-01 forbids default-framework look; zero-runtime CSS helps INP/LCP; fewer deps reduce supply-chain and maintenance surface.
**Revisit when:** measured need (e.g., queue throughput, search quality) is evidenced in a PR.
