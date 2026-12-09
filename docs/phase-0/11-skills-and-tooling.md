# 11 · Skills, plugins and tooling — what was checked, what is proposed

## 1. What I found in this session (verified)
* Searched the account's claude.ai skills for *frontend design, accessibility, testing, playwright*: **no matches** — none of those are enabled.
* Built-in / available and **relevant**, to be used during development:
  | Skill | Use in this project |
  |---|---|
  | `security-review` | Required before each phase exit on the branch diff (auth, uploads, intake, CSP). |
  | `code-review` | Per PR/branch; `--fix` only with human review. |
  | `simplify` | After features, to catch duplicated logic/over-engineering. |
  | `anthropic-skills:ponytail` | YAGNI guard for scoping (matches "avoid overengineering"). Use sparingly — it must not override the architecture. |
  | `run` | Launch the app and verify a change in the real UI/browser. |
  | `anthropic-skills:xlsx`, `docx` | Reading/refreshing the source workbooks/specs. |
* Not suitable for production site code: `canvas-design`, `web-artifacts-builder` (artifact/poster tooling, not our stack). `claude-api` is irrelevant until the chatbot (OPT-01).
* A Chromium + Playwright install is pre-provisioned in the cloud environment; no extra browser install needed for E2E/screenshot work.

## 2. Proposed additions (NOT installed — need your approval)
Nothing was installed or downloaded during Phase 0. Candidates, with the vetting required first:

| Need | Candidate | Provenance | Notes |
|---|---|---|---|
| Distinctive frontend design | Anthropic's `frontend-design` skill (anthropics/skills repository) | Anthropic-published | Verify it is still present and its current text before adopting. Must be constrained by *our* tokens/anti-default checklist (doc 07) — it informs, never replaces, the design-lead gate. |
| Accessibility testing | `@axe-core/playwright` (Deque) + `eslint-plugin-jsx-a11y` | Established OSS | Libraries, not skills; in CI. |
| E2E / visual | Playwright (`@playwright/test`) — Microsoft | Established OSS | Already the test runner choice. |
| Performance | Lighthouse CI (Google Chrome Labs) | Established OSS | PR budgets. |
| Dependency hygiene | `knip`, `dependency-cruiser`, OSV scanner, gitleaks | Established OSS | Enforce "no unnecessary deps". |

**Vetting protocol for any third-party skill/plugin/MCP:** (1) pin to a commit SHA / exact version, never `latest`; (2) read `SKILL.md` and every bundled script — reject network exfiltration, shell side effects, credential access, prompt-injection text; (3) licence compatible; (4) maintained publisher; (5) vendor it under `.claude/skills/<name>/` via a reviewed PR with a `PROVENANCE.md` (source URL, SHA, reviewer, date); (6) re-review on update. Skills are advisory: **`AGENTS.md` rules and the design-lead/human review gates win** over any skill output (Spec §11: first-pass generated CSS is never final).

## 3. Local tooling shipped in Phase 0 (all runnable now)
| Command | Purpose |
|---|---|
| `python3 -I scripts/phase0/build_seed.py` | Dry-run mapper: workbooks → `data/seed/*.json` + `generated/import-dry-run-report.md` |
| `scripts/phase0/validate_ddl.sh` | Applies `db/reference-schema.sql` to a throwaway PG16 and runs 22 assertions |
| `python3 -I scripts/phase0/check_tokens.py` | WCAG contrast assertions for design tokens |
| `python3 -I scripts/phase0/build_backlog.py` | Validates + regenerates backlog (deps acyclic, phase-ordered) |
| `npx @redocly/cli lint api/openapi.yaml` | OpenAPI validation (valid; only advisory warnings) |
