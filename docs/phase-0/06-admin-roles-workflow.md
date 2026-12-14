# 06 · CMS administration: screens, permissions, workflow, navigation, section customisation

## 1. Role × capability matrix (server-enforced; single source `apps/cms/src/access/permissions.ts`)

`✔` allowed · `own` own drafts only · `—` denied. Spec §8. **Super Admin** holds everything, including users/MFA reset, system settings and lead data. **Administrator** holds every content, review, SEO and publishing capability (no role switching) but not the protected security/system ones. Nobody bypasses approval silently: any user who holds the review capability for a kind may approve or reject their own revision (owner decision 2026-12-14, four-eyes is no longer enforced). Such a decision is flagged as an **override** on the approval row (`cms.approval.override`, optional `override_reason`, no minimum length), audited as `workflow.approval_override`, and shown in the review queue and audit log.

| Capability | Super Admin | Admin | Editor | SME reviewer | SEO reviewer | Publisher | Analyst |
|---|---|---|---|---|---|---|---|
| Users, roles, MFA reset | ✔ | — | — | — | — | — | — |
| System/integration settings (CRM, webhooks, feature flags) | ✔ | — | — | — | — | — | — |
| Create/edit drafts (content, sections, media) | ✔ | ✔ | ✔ | — | — | — | — |
| Reorder/hide/restore sections, reset to preset (with preview) | ✔ | ✔ | ✔ | — | — | — | — |
| Edit navigation drafts | ✔ | ✔ | ✔ | — | — | — | — |
| Submit for review | ✔ | ✔ | ✔ | — | — | — | — |
| Approve/reject **content & claims** (bound to hash) | ✔ | ✔ | — | ✔ | — | — | — |
| Approve/reject **SEO** (URL, intent, metadata, redirects, internal links) | ✔ | ✔ | — | — | ✔ | — | — |
| Edit `canonical_override`, `robots` directives, slug of live page | ✔ | ✔ | — | — | ✔ | — | — |
| Create redirect (draft) / activate redirect | ✔ / ✔ | ✔ / ✔ | — | — | ✔ / — | — / ✔ | — |
| Publish, schedule, unpublish, rollback | ✔ | ✔ | — | — | — | ✔ | — |
| Publish nav / global settings / shared blocks | ✔ | ✔ | — | — | — | ✔ | — |
| Retire permanently (410) | ✔ (+SEO approval) | ✔ (+SEO approval) | — | — | — | ✔ (+SEO approval) | — |
| Waive a waivable finding | ✔ with reason | ✔ with reason | — | — | — | ✔ with reason | — |
| Delete referenced entity | — | — | — | — | — | — (impact report; archive instead) | — |
| Read content, reports, audit log | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ (no PII) |
| Approve and publish in one step (own work included) | ✔ | ✔ | — | — | — | — | — |
| Read lead data (`ops.*`) | ✔ (restricted) | — | — | — | — | — | aggregate only |

Rules: reviewer ≠ author of the revision (4-eyes); Publisher ≠ sole approver of own edit; all denials return 403 and are audited; field-level access hides restricted fields in the UI *and* the API. MFA mandatory for all but Analyst; sessions 8 h idle 30 min; no shared accounts.

## 2. Workflow (state machine)

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> InReview: Editor submits (non-blocking warnings shown)
  InReview --> ChangesRequested: reviewer rejects + comment
  ChangesRequested --> Draft: editor revises (approvals invalidated)
  InReview --> Approved: all required approvals match content_hash
  Approved --> Draft: reviewed field edited (hash changes)
  Approved --> Scheduled: Publisher sets UTC time
  Approved --> Published: Publisher publishes (validator passes)
  Scheduled --> Published: job (idempotent)
  Scheduled --> Approved: cancelled / validation failed at run time (notify)
  Published --> Draft: edit creates NEW draft revision; live unchanged
  Published --> Archived: unpublish (withdraw 404 / retire 301|410)
  Archived --> Draft: restore
```
Required approvals are computed from what changed: content always; SEO when SEO fields/slug/links to indexable pages change; legal when `legal_review` flagged (privacy/legal pages). Scheduled publish stores UTC, displays the viewer's timezone, re-validates at run time, notifies on failure. Rollback = pick a previous batch → creates a new audited batch after validation.

## 3. Admin screens (information architecture)

Left rail (Payload admin, customised): **Dashboard · Content ▸ (Pages · Services · Industries · Case studies · Insights · Authors · Shared blocks) · Navigation · Media · Forms & Leads · SEO ▸ (Redirects · Keyword ownership · Audit) · Publishing ▸ (Review queue · Schedule · Batches) · Settings · Users & roles · Audit log.**

| Screen | Key behaviours (IDs) |
|---|---|
| **Dashboard** | My drafts, awaiting my review, scheduled, failed jobs/outbox dead-letters, content-gate warnings. Role-filtered. |
| **Collection lists** | Search + filters (type, category, status, owner, reviewer, tier, last updated); pagination; bulk **draft-only** ops; bulk publish/unpublish → confirmation modal listing impact (ADM-01). |
| **Entity editor** | Three panes: *Fields* · *Sections composer* · *Preview/SEO side panel*. Autosave, optimistic-concurrency banner, unsaved-changes guard, per-field errors, revision compare (ADM-02). |
| **Section composer** | Add (only types allowed by template, with max counts), duplicate, drag-reorder (+ keyboard "move up/down"), hide/restore, anchor, variant picker with thumbnail, schedule visibility, shared-block link with "impact" count; **Reset to template** with diff + confirm; live validation chips per section (CMP-01..06). |
| **Preview** | Signed link; desktop/mobile toggle; "as of" date for scheduled content; shows disabled sections ghosted *in editor only*. |
| **SEO panel** | Title/description SERP preview with pixel width, OG card preview, keyword ownership checker (duplicates, competing intent, orphan warning), JSON-LD preview, indexability badge (SEO reviewer actions). |
| **Review queue** | Diff vs live, comments, approve/reject per kind; shows which approvals are stale. |
| **Publish dialog** | Validation report (blocking vs warnings), impact report (routes, menus, links, redirects to be created, caches), reason, schedule. |
| **Navigation manager** | Tree editor per location (header/footer/utility); group/internal/external items; toggle enabled; schedule; auto-list sources (service categories, industries) with exclude/curate/order; desktop & mobile preview; validation (no cycles/dupes/unsafe URLs/empty dropdowns); **"Disable Insights" = one toggle** that leaves article routes/sitemap untouched (NAV-03). |
| **Media library** | Upload with MIME/size/AV checks, rights + owner required, contextual alt prompted at usage site, decorative flag, usage report, focal point. |
| **Forms & leads** | Form builder from approved field types; consent notice version; CRM mapping key; submissions list (admin-only, redacted preview), delivery status (accepted vs delivered), dead-letter retry. |
| **Redirects** | List/import CSV with dry-run (loops, chains, collisions), reason + approval required. |
| **Settings** | Logo variants, contacts, location, social, default SEO/OG, notices, feature flags (integration-related = Admin only) with impacted-routes report (GLB-01..03). |
| **Audit log** | Actor, time, before/after, reason, request ID; filter/export; immutable (DB trigger). |

## 4. Navigation model behaviours (NAV-01..05)
* Targets are **entity references**, resolved to canonical path at snapshot time; draft/archived/invalid targets are filtered out.
* Disabling a parent hides its descendants in that menu only; empty dropdown omitted; header/footer independent.
* Auto lists produce a *proposal* (published only) that an editor curates; excluded items stored explicitly so new records don't appear unannounced unless "auto-include new" is on.
* Menu visibility ≠ publication ≠ indexing — three separate fields, never conflated in UI copy.

## 5. Section-level customisation guardrails
Editors choose **type → variant → content**; cannot enter HTML/CSS/JS; limits shown inline (e.g., "FAQ 4–6"); required sections can't be deleted (disable disallowed), optional ones can be hidden; hiding never deletes data; presets updated by developers never mutate existing pages (a "preset has changed" banner offers a reviewed diff). New types/variants require a developer PR (registry), a design sign-off, fixtures and a migration.

## Authentication mechanics (AUTH-02, implemented)
* **Lockout:** 5 failed password logins lock the account 15 min (Payload). A separate counter applies to the TOTP code (5 wrong codes → 15 min); it is atomic in SQL because Payload resets its own counter *before* `beforeLogin` runs, so a second factor checked there would allow unlimited guessing.
* **Session:** token lifetime 30 min (refreshed by the admin UI while active; unverified until the admin UI exists).
* **MFA:** TOTP (RFC 6238, SHA-1, 6 digits) for every role except a lone Analyst. Enrolled accounts must send the code as `totp` in the login data (Local API) or the `x-totp-code` header (REST: Payload's login handler forwards only email and password from the body, so the admin login screen uses the header); failures return the same generic 401 as a bad password. Codes are single-use (replay refused, also under parallel requests). Secrets are AES-256-GCM sealed with a key derived from `PAYLOAD_SECRET` — rotating it forces re-enrolment.
* **Unenrolled accounts** may sign in with a password but hold **no capabilities** (`canWithMfa`) until `POST /api/users/mfa/enrol` + `/mfa/confirm {code}` succeed. Administrators reset MFA with `POST /api/users/:id/mfa/reset`. MFA fields cannot be written through the generic API.
* **Password reset by email is disabled** (it mints a session around the second factor); administrators reset passwords.
* **First administrator:** `pnpm db create-admin` (from `apps/cms`) with `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars) set for that one run. It refuses once any administrator exists. The account is powerless until it enrols MFA.
* **SSO port:** `apps/cms/src/auth/sso.ts` defines `SsoProvider.verify()` and a tested policy (`resolveSsoUser`): pre-provisioned users only, verified email required, never auto-creates users, never bypasses MFA/permissions. No provider is wired (open decision).
* **Admin screens (implemented):** custom login view with an authentication-code field (`src/admin/LoginView.tsx`), `/admin/mfa` enrolment page with QR code (`MfaEnrolView`/`MfaEnrolForm`; `qrcode` renders a PNG data URL in the browser, the secret only travels between that browser and our API), and a dashboard banner for accounts that must enrol. Verified end to end in a real browser against a scratch database (wrong code refused, enrol, collections unlocked, sign-in without a code refused, sign-in with a code accepted). Not automated in CI yet (needs an app server: E2E suite, T-series).
* **Not yet covered:** HTTP-level (REST) login tests in CI.

### Security review notes (AUTH-02, manual; the `security-review` skill could not run: no `origin/HEAD` in this clone)
* **Fixed during review:** an MFA reset now also ends the target's sessions (test: old token rejected after reset).
* **Known limitations (open):** (1) a brand-new MFA-role account is exposed between creation and first enrolment: whoever holds its initial password can enrol their own authenticator, so hand initial passwords over out-of-band and enrol at first login; (2) no password-strength rule yet for admin-created users (only the bootstrap admin gets 12+ chars); (3) custom endpoint routes `/users/mfa/enrol`, `/mfa/confirm`, `/:id/mfa/reset` are tested as handlers, not over HTTP, so route precedence against Payload's `/users/:id` is unverified; (4) the second-factor path does extra work for enrolled emails, so timing could hint that an email exists; (5) Payload's own "account locked" message for the password lockout reveals the account exists (stock behaviour).

## Audit log mechanics (AUD-01, implemented)
* **Table:** `ops.audit_log` (actor, roles, action, entity, reason, before/after JSON, request id). UPDATE, DELETE and TRUNCATE are rejected by DB triggers. The application's DB user owns the table and could drop a trigger, so tamper-resistance against a compromised app credential needs the OPS-01 split (separate owner role); this is not claimed yet.
* **Mutations:** every collection must spread `auditHooks` (`src/audit/hooks.ts`); the audit-coverage unit test fails CI for a collection without them. The row is written inside the request's transaction: a rolled-back mutation leaves no row, a committed one always has its row.
* **Stored payload:** changed fields only, credential-like keys redacted by pattern (`password|secret|token|hash|salt|sessions|apikey|...`), long values and oversized payloads truncated. Failed logins store a SHA-256 of the identity, never the email. Action names are `<collection>.<create|update|delete>`, `auth.*` and `access.denied`; `entity_type` is set only for content entities in `cms.entity_type`.
* **Denials:** `allow()` / `allowField()` / `forbidDirectPublish` write `access.denied` rows (capability, kind, method, path) on a separate connection so they survive the rejected request. **Anonymous (401) requests are deliberately not audited**: otherwise anyone could grow the table; use edge rate-limiting/access logs for those. If the audit write itself fails, the request is still denied and the failure is logged without PII.
* **Request id and reason:** `x-request-id` (8–64 safe characters) is honoured, else a UUID is generated once per request; `x-audit-reason` or `context.auditReason` fills `reason` (max 500 chars). Publish/waive/retire flows must supply one (WFL/PUB items).
* **Known limits:** `afterError` (failed password / locked account rows) only fires on REST/GraphQL, not the Local API, and is tested by invoking the hook, not over HTTP. Field-level denials are logged only when the field is submitted. Reading the audit log through the API/admin UI (doc 06 "Audit log" screen) is not built yet.
