@AGENTS.md

# Claude Code specifics

## Working agreement
* **Phase gate:** Phase 0 is approved; Phase 1 is in progress. Respect the open items in AGENTS.md (FND-01 service templates, FND-03 route lock, FND-04 brand) — do not build features that depend on them as if settled.
* Plan before implementing anything spanning >1 package; name the backlog ID(s) and acceptance criteria you are satisfying. Prefer small vertical slices.
* When requirements conflict or are missing (see "Open items" in AGENTS.md), **state the gap and propose a default** — do not silently invent content, services, claims or URLs.
* Prefer dedicated tools (Read/Grep/Glob/Edit) over shell for file work. Keep scratch files out of the repo.

## Commands that exist today (Phase 0)
```bash
python3 -I scripts/phase0/build_seed.py      # workbooks -> data/seed + dry-run report
scripts/phase0/validate_ddl.sh               # apply reference schema to throwaway PG16 + 22 assertions
python3 -I scripts/phase0/check_tokens.py    # WCAG contrast of tokens
python3 -I scripts/phase0/build_backlog.py   # validate + regenerate backlog.csv / 09-backlog.md
npx @redocly/cli@latest lint api/openapi.yaml
```
Run all five after touching the files they cover. 

## Commands that exist today (Phase 1)
```bash
pnpm install
pnpm run ci      # lint, prettier, tsc -b, vitest, layer rules (dependency-cruiser), knip
pnpm audit
```
After pulling code that adds migrations run `pnpm db up` (apps/cms) before opening the admin, otherwise views fail with "column ... does not exist".
Local services: `docker compose up -d` (Postgres 16, MinIO, Mailpit) after `cp .env.example .env`. All runtime settings go through `loadEnv()` in `@enosis/config` — never read `process.env` elsewhere. Database (run from `apps/cms`, needs `DATABASE_URI`; `.env` points at the docker stack on port 5433):
```bash
pnpm db up | down | reset | status | create <name>   # NOT `payload migrate*` — the stock CLI stalls here (ADR-008)
TEST_PG_ADMIN_URI=postgresql://postgres@localhost:5433/postgres pnpm --filter @enosis/cms test:db   # needs a superuser URI; creates/drops a temp DB
```
Dev server (Payload admin + REST on Next.js, port 3001): `pnpm dev` from the repo root (or `pnpm dev` in `apps/cms`); open **http://localhost:3001/admin** (use `localhost`, not `127.0.0.1`: Next blocks cross-origin dev resources). Create the first Super Admin with `pnpm db create-admin`; for local-only password login set `DEV_MFA_EXEMPT_EMAILS` in `.env` (refused outside dev/test + loopback, doc 04 §66) (the built-in first-user form is disabled). `apps/web` has no dev server yet. Next.js and `@payloadcms/next` are required by Payload 3's admin (doc 02); they are the only reason `next` is a dependency. The compose file is syntax-checked (`docker compose config -q`) but has not been run: this sandbox has no Docker daemon.

## Skills (see `docs/phase-0/11-skills-and-tooling.md`)
* Use `security-review` before closing any phase or auth/upload/intake/CSP change; `code-review` on branches; `simplify` after features; `run` to verify UI changes in a real browser (Chromium + Playwright are preinstalled — don't reinstall).
* Frontend-design/a11y/testing helper skills are **not installed**. Do not install or fetch any skill/plugin/MCP without user approval and the vetting protocol in doc 11 §2. Skills are advisory; `AGENTS.md` and the design-lead gate win.

## Verification habits
* Evidence over assertion: show test output; say plainly what was *not* run or verified (e.g. WCAG conformance is never "achieved", only "tests pass / target").
* Visual work: screenshot at 320/375/768/1024/1440 and compare to the approved design; test with real content and long/short extremes.
* Never create a PR unless asked; develop on the branch the session specifies.
