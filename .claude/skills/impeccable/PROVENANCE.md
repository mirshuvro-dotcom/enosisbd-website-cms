# Provenance: impeccable (doc 11 §2 vetting)

* Source: https://github.com/pbakaus/impeccable, `plugin/skills/impeccable/` (SKILL.md, reference/)
* Pinned commit: bc91dceb9443dfa14e8c2f4b1e50cfeb30a8d382 (skill version 4.13.8)
* Licence: Apache-2.0 (LICENSE alongside)
* Reviewed: SKILL.md read in full; reference/*.md searched for injection/exfiltration/credential text (none found), not read line by line.
* **Deliberately NOT vendored:** `scripts/` (a launcher that downloads a prebuilt native engine binary from GitHub releases and the live-browser bundle), the plugin `hooks/` (they run that binary on every Edit/Write/Stop), and `agents/`. A downloaded closed binary cannot be reviewed under protocol step 2. SKILL.md has a "Launcher unavailable" path that works from PRODUCT.md/DESIGN.md directly.
* Precedence: advisory only. AGENTS.md (tokens only, no hex/px literals, anti-default checklist, design-lead gate) wins over any output of this skill.
* Update: re-review on any bump (protocol step 6).
