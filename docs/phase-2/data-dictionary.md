# CMS data dictionary

Use the [implemented data model](../phase-0/04-data-model.md), [database reference schema](../../db/reference-schema.sql) and [Payload migrations](../../apps/cms/src/migrations/index.ts) when investigating storage. The database reference describes the logical contract. The migrations define how the current Payload deployment stores its collections.

| Record | What it owns | Key fields and references |
| --- | --- | --- |
| Page-like entities | Identity, template and editorial state | Internal name, title, H1, slug, template key, workflow status, version number, owner and SEO fields. The section registry owns the narrative and its field limits. |
| Services and categories | Catalogue identity and grouping | Service category, service variant and approved relationships. Bundled offers belong to a parent service. |
| Industry, case and testimonial | Evidence and client permissions | Industry tier and evidence state. Case sources, permission, anonymization and result approvals. Testimonials are linked to their case and client. |
| Article and author | Insight content and contributor identity | Section content, verified author credentials, source and reviewer metadata. |
| Media and shared blocks | Reusable assets and sections | Rights, alt text, media metadata, and versioned section payloads. Shared section overrides apply only where allowed by the registry. |
| Navigation and site settings | Global links and company information | Navigation location, target reference, enabled and scheduling fields. Settings cover contact details, branding references and feature flags. |
| Route and redirect | Canonical path and retirement behavior | Entity reference, current path, state and redirect destination or retirement status. |
| Revision and approval | Review history | Submitted content hash, author, reviewer decision, dates and comments. |
| Snapshot and publish batch | Data available to the public app | Published content, path, versioned batch sequence and snapshot metadata. |
| Audit and outbox | Operational history and delivery | Audited actor, action and request ID, plus invalidation event status and retry information. |

## Component registry

The [section registry](../../packages/sections/src/index.ts) provides the schema, variants, limits and fixtures that back the admin composer. The [section catalogue](../phase-0/05-content-models-and-templates.md) describes editorial use and preset order. The four service presets are provisional until their owners sign off.

## Route inventory and local example

The local About page has the reserved path `/about`. Its CMS slug is `about-enosis-solutions`. This example describes the local database used for the demo. The production route manifest remains pending FND-03.

For each legacy URL, record the normalized old path, its destination or retirement status, the related CMS entity if applicable, the reason, and the SEO reviewer. Verify that every redirect has a single hop, resolves to the intended page, and creates no collision or loop. Only the approved inventory belongs in the production manifest. See [ADR-004](../phase-0/adr/ADR-004-routes-and-urls.md) and [T10](../phase-0/10-test-plan.md).
