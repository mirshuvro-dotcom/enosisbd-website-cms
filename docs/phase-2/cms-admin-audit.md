# CMS admin redesign: audit and plan (draft for approval)

Scope: the Payload admin (`apps/cms`), Payload 3.95. Read-only audit; no behaviour changed by this document.
Read: `payload.config.ts`, `access/permissions.ts`, `access/payload.ts`, `auth/*`, `collections/*`, `admin/*`, doc 06, `packages/sections` (preset/instance/form-model).

## 1. Findings by class

### 1.1 Already working (keep)
* **Section visibility exists.** Every section instance has `enabled` plus `visibleFrom`/`visibleUntil` (`packages/sections/src/instance.ts`); the composer row label shows hidden state; the snapshot builder drops disabled sections from HTML, TOC, JSON-LD and related output (invariant 6); required sections cannot be disabled (`preset.ts`).
* **Menu visibility ≠ publication ≠ indexing** are separate fields (nav items `enabled`; route state; `robotsDirectives` in `seoRecord.ts`).
* **Nav items** have `enabled`, entity-reference targets and server-side rules.
* Review queue, publish screen, drafts, publish history/rollback, dashboard counts, audit log, MFA enrolment, lockout.
* Permission matrix is one pure file, enforced by `allow()`/`allowField()` and a drift test against doc 06.

### 1.2 Needs UI/UX work (no behaviour change)
* **No navigation grouping:** no collection sets `admin.group`, so the sidebar is one flat list of ~16 collections; the dashboard repeats the same list as cards.
* **No admin theme:** no custom CSS; only a few CSS modules for custom screens (`review/forms/composer.module.css`). Default Payload look.
* Technical names in the sidebar (`SharedBlock`, `ServiceOffer`, `NavItem`…): need friendly labels.
* Custom screens (`/admin/review`, `/publish`, `/drafts`, `/history`) are reachable by one extra nav link only; there is no "My work" entry point.
* Rich text: stock `lexicalEditor()` with default toolbar, no typography tuning.

### 1.3 Needs functional change
* **Role model** (see §2): no role can do more than one stage. An Administrator holds only `users.manage`, `settings.system`, `leads.read` and read access, so cannot edit, review, SEO-review or publish.
* **Dev 2FA:** TOTP is enforced for every enrolled MFA role at login (`auth/login-gate.ts`); there is no local-development path. Each fresh login needs a code.

### 1.4 Redundant
* Dashboard collection cards duplicate the sidebar.
* Submit/Preview controls and `/admin/drafts` + `/admin/review` + `/admin/publish` partially overlap (three queues for one pipeline).
* Not confirmed redundant until usage is checked: `Technology` (never a page), `ServiceOffer` (never routed). Both have purposes (docs 04/05); leave them.

### 1.5 Genuinely missing
* A single "Visibility" control surface: page-level state, nav, indexing and per-section toggles exist but live in different places. A summary panel on each document (Published? In nav? Indexed? Sections hidden: N) is missing.
* Homepage sections exist as section types; whether every homepage section above (stats, FAQs…) is a section instance or hard-coded in `packages/ui/src/homepage.ts` is **not yet verified**. Any hard-coded block needs a section instance before it can be toggled (follow-up audit step).
* Dev-only 2FA exemption and its tests.

## 2. Decision needed before I touch permissions

The request asks that Administrator/Super Admin can edit, review, SEO-review, approve and publish from one account. The current, accepted design (doc 06 §1, ADR-001 era) says the opposite: **"No role is 'super'; Administrator cannot bypass approval"**, with 4-eyes enforced in SQL too (`cms.approval` insert triggers: reviewer ≠ author, hash-bound). AGENTS.md lists "altering roles/permissions" under *ask first*.

Options:
* **A (recommended): inherit capabilities, keep 4-eyes.** Add a `superadmin` role holding all capabilities and make `administrator` hold content, review, SEO, publish and nav capabilities, minus protected security ones (`users.manage` for other admins, MFA reset, `settings.system` integrations). One person can do every stage in one session, but never approve their *own* revision (DB trigger unchanged). A sole-author Admin uses an explicit, audited **override** (reason required, logged as `workflow.override`, flagged in the review queue and publish history).
* **B: also relax 4-eyes for Admin/Super Admin** with the same audited override. Needs a new migration changing the DB trigger. Larger governance change.
* **C: leave roles as is**, add only a "Act as role" shortcut. Rejected: it is the role-switching the brief wants removed.

Changes under A: `permissions.ts` rows, doc 06 §1 table, the drift test, user role select options (a migration only if the role enum is a DB type; to be checked), override action + audit event, UI that shows only actions the effective permissions allow.

## 3. Dev-friendly 2FA design (proposal, nothing built)
Preferred: **persist the verified session** (Payload token already lasts 30 min idle per doc 06; extend the *refresh* so a verified session is not asked again within its lifetime, in dev and prod alike, no relaxation of the per-login code).

If still needed, a dev exemption only when **all** hold: `NODE_ENV` is `development` or `test`; `DEV_MFA_EXEMPT_EMAILS` (comma list, default empty) is set in a local `.env`; the account email is in that list; the DB host is `localhost`/loopback; `loadEnv()` refuses to boot if the flag is set with `NODE_ENV=production` or a non-loopback `SERVER_URL`. The decision is made server-side only (no header/cookie/param), failure to verify ⇒ normal MFA, each use audited. Tests: production env with the flag set ⇒ boot fails; non-listed account ⇒ code still required; non-loopback host ⇒ code required.

## 4. Implementation plan (small vertical slices, each with tests and a doc update)
1. **Admin design system:** one CSS file (tokens only, light default, dark readable), loaded via `admin.components`/custom CSS; typography, spacing, buttons, focus states. Friendly labels and `admin.group` for the sidebar: *Content · Website structure · Library · Governance · Administration*. Remove dashboard card duplication; role-aware dashboard ("Needs my attention", "Recent"). No schema change.
2. **Dev 2FA** (§3) with tests.
3. **Role model** per decision in §2, with audited override and permission-aware buttons.
4. **Workflow screen consolidation:** one "Workflow" area (My drafts · Review · Ready to publish · History) and one primary action per status, with the next step stated.
5. **Editor ergonomics:** Lexical toolbar organisation and editing-area typography; tabs/collapsibles for advanced SEO/technical fields in `definePageCollection`; field descriptions.
6. **Visibility summary panel** per page, and the homepage-section audit from §1.5 (any hard-coded section becomes a registry section; needs a migration/import step and your approval).
7. **Verification:** role matrix tests (Admin/Super Admin/editor/SEO), direct-URL/API denials, section-disable renders no empty containers, sitemap/robots/canonical/JSON-LD unchanged, axe on changed admin views, screenshots at 1440/1024/768.

## 5. Not done / unverified
Nothing in §4 is implemented yet. The screenshots mentioned in the brief were not attached to the session, so this audit is from code only. The admin has not been run in this session; Payload's admin DOM/CSS class names must be confirmed in a browser before styling.
