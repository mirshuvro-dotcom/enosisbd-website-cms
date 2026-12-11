# Lead intake and CRM integration

The website has no CRM provider. The existing OpenAPI contract defines `POST /api/intake/v1/forms/{formKey}/submissions`. A `202` will mean the server accepted and durably stored the submission. The response returns a submission UUID. The current demo uses the Contact page to show contact details. Live form intake, storage and consent are pending.

The server-only `CrmPort` in `packages/crm/src/index.ts` is the handoff to a future provider adapter. The delivery worker will look up the encrypted submission by UUID, check its consent evidence, apply the approved field mapping and pass the existing idempotency key to the adapter. The adapter must return a provider record ID for confirmed delivery. The `ops.crm_delivery` receipt records this outcome. Retryable failures follow the outbox retry policy and permanent failures go to the dead-letter flow. The outbox, logs and analytics carry identifiers and status only.

When a provider is selected, record the field mapping, account and contact matching rules, retention, consent notice, and the approved retry behavior before enabling delivery. Use synthetic data to verify repeat delivery, a temporary provider failure, permanent rejection, reconciliation and the distinction between acceptance and confirmation.
