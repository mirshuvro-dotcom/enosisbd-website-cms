# Enosis Website CMS

Headless, workflow-driven CMS and public website for the Enosis Solutions corporate site.
**Status: Phase 0 (architecture & design) — awaiting approval. No application code yet.**

Start at [`docs/phase-0/00-index.md`](docs/phase-0/00-index.md). Agent rules: [`AGENTS.md`](AGENTS.md), [`CLAUDE.md`](CLAUDE.md).

## Dev server (admin + REST)
```bash
docker compose up -d          # Postgres, MinIO, Mailpit (needs .env: cp .env.example .env)
cd apps/cms && pnpm db up     # apply migrations
ADMIN_BOOTSTRAP_EMAIL=you@example.com ADMIN_BOOTSTRAP_PASSWORD='a-long-passphrase' pnpm db create-admin   # PowerShell: set $env:... first
cd ../.. && pnpm dev          # http://localhost:3001/admin
```
Use `localhost` (not `127.0.0.1`). Payload's built-in "create first user" form is disabled on purpose (it would let anyone reaching an empty database become administrator); use `create-admin`. **MFA:** every non-analyst role must enrol TOTP before it holds any capability. After your first sign-in open **/admin/mfa** (a banner on the dashboard links to it), scan the QR code with an authenticator app and enter the 6-digit code. From then on the sign-in form's *Authentication code* field is required. Administrators manage users and roles; to create content, add a user with the Editor role (Users, then Create) and have them enrol too. After adding or changing custom admin components run `pnpm db importmap` from `apps/cms`.

