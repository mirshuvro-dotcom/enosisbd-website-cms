"""Single source for the backlog. Emits docs/phase-0/backlog.csv and 09-backlog.md; validates ids, deps (exists, acyclic, never forward-phase)."""
import csv, pathlib, sys, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]
# (id, phase, pri, epic, title, req_ids, deps, acceptance, tests, owner)
B = [
# ---------- Phase 0 close-out ----------
("FND-01","0","P0","Foundation","Service templates A/B/C/D derived from Service_Page_Templates.txt (doc 05 §4), provisional until sign-off","G-01,CMP-04","","Four service templates reviewed and section lists signed off by product + design.","Review sign-off; fixtures updated","Product"),
("FND-02","0","P0","Foundation","Resolve count mismatch (37 vs 36 services) and confirm service slugs (doc 01 G-02, A-06)","G-02","","36 (or 37) rows confirmed; slug list approved by SEO.","Seed dry-run diff = 0 issues of type 'Count mismatch'","Marketing/SEO"),
("FND-03","0","P0","Foundation","Existing URL inventory + GSC export + route manifest lock","G-04,SEO-01,T10","","Every live URL mapped to new route/redirect/410 with reason; manifest in `data/routes.manifest.json`.","Manifest validator: no chains/loops/collisions","SEO"),
("FND-04","0","P0","Foundation","Brand assets + approved design tokens (G3)","G-03,DES-01","","Logo, palette, type, imagery supplied; tokens.json updated; `check_tokens.py` passes.","scripts/phase0/check_tokens.py","Design lead"),
("FND-05","0","P0","Foundation","Spikes SPK-01..04 on throwaway branch (doc 02 §3)","ADR-001","","All four pass criteria met or ADR-001 reopened with fallback.","Spike report in docs/adr/","Eng"),
("FND-06","0","P0","Foundation","Decisions D-01..D-08 recorded (hosting, CRM, consent, SLA, owners)","G-05,G-09,G-10","","Each decision has owner, date, outcome in docs/phase-0/00-index.md.","Checklist complete","Product/Eng"),
# ---------- Phase 1: CMS core ----------
("PLT-01","1","P0","Platform","Monorepo scaffold: pnpm workspaces, tsconfig, lint, dependency-cruiser layer rules, CI (lint, type, unit, audit, gitleaks)","§2","FND-05","`pnpm ci` green on empty packages; layer-violation fixture fails CI.","CI self-test","Eng"),
("PLT-02","1","P0","Platform","Local dev stack (docker-compose: Postgres 16, MinIO, mail catcher) + env schema validation (Zod) + secrets handling","§13","PLT-01","`pnpm dev` boots both apps; missing env fails fast with named variable.","Unit: env schema","Eng"),
("DB-01","1","P0","Data","Migrations: cms/pub/ops schemas, roles, grants from `db/reference-schema.sql`; reconcile with Payload-generated tables","§5,§2","PLT-02,FND-05","Payload wired into apps/cms (users collection, schemaName cms, uuid ids, push off). Migrations up and down (newest first) on an empty DB. Baseline owns publishing/ops/routing/approvals/roles; remaining reference tables arrive with their collections (ADR-008).","`pnpm --filter @enosis/cms test:db` (8 integration tests; mutation-checked) in CI","Eng"),
("AUTH-01","1","P0","Security","Users, 6 roles, permission matrix module, access functions (collection+field) ","ADM-04,§8","DB-01","Matrix test generated from doc 06 §1 passes for REST and Local API.","T06 role-matrix suite","Eng"),
("AUTH-02","1","P0","Security","TOTP MFA, session policy, lockout, SSO adapter port","ADM-04","AUTH-01","MFA required for non-analyst roles; session idle 30 min; 5 failed logins lock 15 min.","E2E auth; unit lockout","Eng"),
("AUD-01","1","P0","Security","Audit log: actor/time/before-after/reason/request-id; append-only","ADM-04","AUTH-01","Every mutation + denial writes a row; UPDATE/DELETE on audit rejected.","SQL test; integration","Eng"),
("MED-01","1","P0","Media","Media collection: S3 adapter, signed upload, MIME/size/AV, derivatives, rights+owner required, usage report","§5 Media,§13","AUTH-01","Malicious/oversized/mismatched file rejected; AVIF/WebP derivatives produced; originals private.","Upload abuse suite","Eng"),
("MOD-01","1","P0","Content models","`pageBase()` + `seoRecord()` shared field groups with field-level access","§5","AUTH-01,DB-01","All six page-like collections reuse one definition (no copy-paste); canonical override only SEO reviewer.","Schema snapshot; T06","Eng"),
("MOD-02","1","P0","Content models","Service category, Service (+variant), Service offer (bundled, no route)","§6,A-08","MOD-01","Create service with variant; offers render only on parent; offer has no route/sitemap.","Unit + SQL (ref-test assertions: duplicate slug, duplicate offer, restrict-delete); T07","Eng"),
("MOD-03","1","P0","Content models","Industry (tier, evidence_state, guardrails), Technology (no pages), Client, Author","§6","MOD-01","Tier & evidence enforced; technology page impossible.","SQL (ref-test: technology has no page); unit","Eng"),
("MOD-04","1","P0","Content models","Case study + results + permission model; Testimonial; Article; generic Page kinds","§6,AIO-01","MOD-03","Result needs source+approval; anonymised flag; testimonial ties to case/client.","Unit; PUB-PROOF fixtures; SQL (ref-test: orphan testimonial)","Eng"),
("MOD-05","1","P0","Content models","Typed relationship tables + relation fields + restrict-delete + impact report endpoint","§7,ADM-04","MOD-02,MOD-03,MOD-04","Deleting referenced entity blocked with list of referrers.","Integration; API contract","Eng"),
("SEC-01","1","P0","Sections","Registry package: Zod schema/version/variants/limits/migrations/fixtures framework + Payload blocks generator","§4,CMP-01..06","MOD-01","Adding a section type = one folder; admin block config + validator + fixtures generated from it. Section constraints (anchor unique per page, deferrable positions) added in a migration.","SPK-01 test; unit; SQL (ref-test: anchor uniqueness, position swap)","Eng"),
("SEC-02","1","P0","Sections","Implement v1 section schemas for Service S/T/C, Industry, Case, Article, Home, Hub, Company, Contact, Legal (doc 05 §2)","§7,AEO-01","SEC-01,FND-01","Every type has min/typical/max/stress fixtures that validate.","Schema tests","Eng"),
("SEC-03","1","P0","Sections","Template presets + required/max/order rules + reset-to-preset with diff; presets never mutate existing pages","CMP-02,CMP-04,§7","SEC-02","Preset change leaves existing pages untouched; reset shows diff + confirm.","T02; unit","Eng"),
("SEC-04","1","P0","Sections","Shared blocks with impact report","CMP-05,GLB-03","SEC-01,MOD-05","Editing shared block lists affected routes; override only declared fields.","Integration","Eng"),
("SEC-05","1","P0","Sections","Section composer admin UI (add/duplicate/reorder incl. keyboard/hide/restore/schedule/variant picker/validation chips)","ADM-02,CMP-01","SEC-03","Editor can compose a Service C page without code; keyboard reorder works.","E2E + axe on admin","Eng"),
("REL-01","1","P0","Relationships","Related-content engine (pinned → deterministic: shared industry/service, priority, recency; cap, dedupe, exclude self, omit empty)","§7,CMP-06","MOD-05","Deterministic for fixed fixture; never returns unrelated filler; empty → section suppressed.","Property tests","Eng"),
("RTE-01","1","P0","Routing","Route registry: normalisation, uniqueness, reserve/live/withdraw/retire states","SEO-01,§9","MOD-01","Collision rejected; uppercase/trailing slash rejected; one active route per entity.","T04; SQL","Eng"),
("RTE-02","1","P0","Routing","Slug change: atomic reserve + 301 + link rewrite via refs + sitemap + invalidation","§9,A-09","RTE-01,PUB-02","Old → 1-hop 301 → new 200; collision/loop rejected.","T04","Eng"),
("RTE-03","1","P0","Routing","Redirect manager (CSV dry-run, loop/chain detection, approvals, 410)","G-11,§9","RTE-01","Chains/loops/unsafe targets rejected with line numbers.","Unit; T04","Eng"),
("NAV-01","1","P0","Navigation","Nav collections/tree editor: header/footer/utility, groups, internal/external, reorder, enable, schedule","NAV-01,NAV-02","MOD-05","Cycle/duplicate/unsafe URL rejected in UI and API.","Unit; SQL (ref-test: unsafe URL, self-parent, duplicate sibling target)","Eng"),
("NAV-02","1","P0","Navigation","Disable semantics + auto lists (categories, industries) + empty dropdown omission + desktop/mobile preview","NAV-03,NAV-04,NAV-05","NAV-01,PUB-02","Disable Insights header: article 200, canonical + sitemap unchanged, restore keeps order.","T01","Eng"),
("GLB-01","1","P0","Settings","Site settings (logo variants, contacts, social, default OG, notices, feature flags) with impact report","GLB-01..03","AUTH-01,MED-01","Integration flags Admin-only; change shows impacted routes.","Unit; T06","Eng"),
("WFL-01","1","P0","Workflow","State machine + immutable revisions + hash-bound approvals + stale-approval invalidation","§8","MOD-01,AUD-01","Editing reviewed field after approval invalidates it; non-reviewed edit does not.","State-machine tests","Eng"),
("WFL-02","1","P0","Workflow","Review queue UI: diff vs live, comments, approve/reject per kind; reviewer≠author","§8","WFL-01","Same user cannot approve own revision.","E2E","Eng"),
("WFL-03","1","P0","Workflow","Autosave, optimistic concurrency, unsaved-change guard, revision compare","ADM-02","WFL-01","Stale save → 409 with merge guidance; no silent overwrite.","E2E concurrency","Eng"),
("VAL-01","1","P0","Validation","`content-rules` validator: PUB-* and SEO-* rules (doc 04 §3) incl. waiver model","§4,§9,§10","SEC-02,REL-01,RTE-01,WFL-01","Every rule has pass+fail fixture; waivable vs non-waivable enforced.","Unit per rule","Eng"),
("PUB-01","1","P0","Publishing","Snapshot builder: resolve refs, filter disabled/scheduled sections, TOC, JSON-LD inputs, related cards","§2,AIO-02,AIO-03,CMP-01","VAL-01,SEC-02","Hidden section absent from HTML-input, TOC, JSON-LD, related.","T02","Eng"),
("PUB-02","1","P0","Publishing","Atomic publish batch (one tx), idempotency, failure leaves live intact, scheduling (UTC) + rollback batch","§2,ADM-03","PUB-01,AUD-01","Injected failure → previous snapshot live; schedule fires once; rollback is a new audited batch.","T03","Eng"),
("PUB-03","1","P0","Publishing","Outbox + signed webhook + retry/backoff + reconciliation + failure alerts; web self-heal via batch seq","§13,T05","PUB-02","Purge failure retried; convergence ≤5 min in test; dead-letter alerts.","T03/T05 chaos","Eng"),
("PRV-01a","1","P0","Preview","Signed preview tokens + preview host (noindex, no-store) + `asOf` + desktop/mobile toggle","§9,ADM-02","PUB-01","Token expiry/forgery rejected; no sitemap/indexing; same builder as publish.","T06","Eng"),
("API-01","1","P0","API","Public Content API per openapi.yaml + generated types + contract tests + `X-Content-Batch`","§2","PUB-02","Contract tests green; role cannot read cms/ops.","Schemathesis/contract; SQL role test","Eng"),
("IMP-01","1","P0","Import","Seed importer (dry-run + apply): services, offers, industries, briefs; idempotent by `source_id`; import log","§6","MOD-04,SEC-03","Rerun creates 0 duplicates; never above `draft`; report equals `generated/` dry-run.","Idempotency test","Eng"),
("ADM-01a","1","P0","Admin","Collection lists/filters/bulk draft ops/confirm bulk publish; dashboard; publish dialog with impact+validation","ADM-01","WFL-02,PUB-02","Bulk publish needs explicit confirmation listing impact.","E2E","Eng"),
("OPS-01","1","P0","Ops","Observability baseline: request IDs, structured logs, error reporting, metrics list (doc 03 §6), alert routing","§13","PLT-02","Synthetic failure raises alert within 5 min.","Ops drill","Eng"),
("QA-01","1","P0","Quality","Lifecycle automated suite T01–T06 in CI against seeded stack","§15","PUB-03,NAV-02,RTE-02,AUTH-01","T01–T06 green; Phase-1 exit criteria met.","T01–T06","QA"),
# ---------- Phase 2: Public MVP ----------
("DES-02","2","P0","Design","Wireframes → hi-fi (3 service templates + industry + case) with real content; component sheet; design-lead approval (G3)","DES-01","FND-04,FND-01","Approved Figma/PDF links recorded; real copy used.","Design review checklist","Design lead"),
("UI-01","2","P0","Frontend","`tokens` build + primitives + shell (header/footer/skip link/cookie UI)","§11,NAV-05","DES-02,API-01","Primitives pass axe + keyboard; visuals match approved spec.","axe; visual","Eng"),
("UI-02","2","P0","Frontend","Section components (all v1 types/variants) + fixture pages","§11,CMP,AEO-02","UI-01,SEC-02","Each fixture passes overflow/axe at 5 breakpoints; no empty gaps.","T08 automated part","Eng"),
("WEB-01","2","P0","Frontend","Router: resolve → render; ISR/tags; stale-if-error; 404/410/503 pages; trailing-slash/host canonicalisation","§9,T05","UI-01,API-01","CMS down → cached page or 503; never false 404.","T05","Eng"),
("WEB-02","2","P0","Frontend","Templates: Service S/T/C","§7","UI-02,WEB-01","Seeded draft services render in preview with correct template/variant.","Visual; raw-HTML test","Eng"),
("WEB-03","2","P0","Frontend","Templates: Industry, Case, Article, Home, Hubs, Company, Contact, Legal","§7","WEB-02","All Spec §7 templates render min/typical/max fixtures.","Visual; axe","Eng"),
("SEO-01a","2","P0","SEO","Metadata, canonical, OG, breadcrumbs, JSON-LD builders, sitemap, robots by env","SEO-01..03,SEO-05,AIO-03,AIO-04","WEB-01","Schema validates; sitemap = published∧indexable∧200; internal search/filter URLs noindex with no infinite variants; robots policy distinguishes retrieval vs training bots.","Crawl; schema tests","Eng"),
("SEO-02a","2","P0","SEO","Keyword ownership + duplicate/orphan warnings in editor","SEO-04","VAL-01,WEB-01","Duplicate primary keyword requires reviewer decision.","Unit; E2E","Eng"),
("NAV-03a","2","P0","Navigation","Header/footer rendering from nav snapshot; mobile menu a11y; empty dropdown suppression; fallback nav","NAV-05","UI-01,NAV-02","Keyboard/touch operable; matches T01 on both viewports.","T01; axe","Eng"),
("FRM-01","2","P0","Leads","Form definitions + Intake API: validation, rate limit, spam challenge, UUID, consent version, encrypted store, outbox","CRM-01,CRM-02","PUB-03,UI-01","Invalid/unknown fields rejected; response never echoes PII; accessible errors.","Intake suite","Eng"),
("CRM-01a","2","P0","Leads","CRM adapter (per D-04) with upsert identity policy, attribution/UTM mapping, idempotency, retry, DLQ, reconciliation report","CRM-03,CRM-04,CRM-05","FRM-01,FND-06","Duplicate submit → one lead; outage → retries then DLQ + alert; accepted vs delivered report.","T09","Eng"),
("PRV-02","2","P0","Privacy","Consent manager (3 categories), tag gating, revoke/change, versioned notice, record","PRV-01","UI-01,FND-06","No non-essential request before consent; revocation stops tags.","T09 consent cases","Eng"),
("ANA-01a","2","P0","Analytics","Typed events (page type, content ID, CTA, form start/success, download, case click) PII-free","ANA-01","PRV-02","Lint/unit rejects PII keys; events only after consent.","T09","Eng"),
("CNT-01","2","P0","Content","Author & approve MVP content: core service pages (per FND-01 launch tier), 6 core industries, hubs, company, contact, legal; real cases with permissions","§10,R1","WEB-03,IMP-01","Each page passes content release gate (PUB-GATE-001) and SME/SEO approval.","Validator; review","Marketing/SME"),
("MIG-01","2","P0","Migration","Redirect import from FND-03 manifest; staging crawl & diff","T10","RTE-03,FND-03,WEB-03","No orphans, chains or home-catch-all redirects.","T10 crawl","SEO/Eng"),
("PERF-01","2","P0","Performance","Lighthouse CI budgets, image pipeline tuning, font subsetting, RUM, JS budget gate","§13","WEB-03","Lab mobile LCP ≤2.5 s, CLS ≤0.1 on 6 representative pages.","Lighthouse CI","Eng"),
("SEC-06","2","P0","Security","CSP w/ nonces, security headers, rate limits, dependency/SBOM, pen-test checklist + fixes","§13","WEB-03,FRM-01","No critical/high findings open; XSS payload suite sanitised.","T06; ZAP baseline","Eng"),
("A11Y-01","2","P0","Accessibility","Manual keyboard + NVDA/VoiceOver walkthrough on 3 templates; report","§11,T08","WEB-03","No blocking issues; report committed.","T08 manual","QA/Design"),
("OPS-02","2","P0","Ops","Backups (encrypted, PITR), restore drill, runbooks (deploy, rollback, incident, DLQ), uptime probes","§13,T10","OPS-01","Restore completes ≤4 h in drill; RPO evidence recorded.","T10","Eng"),
("LOAD-01","2","P0","Performance","k6 load at 10× content, publish-under-load, purge-failure test","§13","WEB-03,PUB-03","Targets in doc 08 §6 met.","k6","Eng"),
("DOC-01","2","P0","Docs","Editor handbook, schema/data dictionary, route manifest, component registry docs, ADR index","§16","SEC-05","Handbook walkthrough executed by a non-developer editor.","Usability test","Eng/Marketing"),
("REL-02","2","P0","Release","Launch checklist + T07–T10 sign-off; named-owner exceptions","§15","CNT-01,MIG-01,PERF-01,SEC-06,A11Y-01,OPS-02,LOAD-01,CRM-01a,PRV-02,DOC-01,ANA-01a,SEO-01a,SEO-02a,NAV-03a","No unresolved critical defects.","T07–T10","Product"),
# ---------- Phase 3 ----------
("EXP-01","3","P1","Expansion","Publish 7 conditional industries (R2) as evidence approved","R2,§10","REL-02","Each has approved case, distinct keyword/intent; gate passes.","Validator; review","Marketing/SME"),
("EXP-02","3","P1","Expansion","Remaining approved services + expanded insights hub","R2","REL-02","Gate passes per page.","Validator","Marketing"),
("EXP-03","3","P1","Expansion","Campaign landing template (`/lp/{slug}`) + lead magnet (resource gating, CRM campaign mapping)","INT-01,§6","REL-02","Gating optional; consent + mapping verified.","T09 extension","Eng"),
("EXP-04","3","P1","Expansion","Scheduling enhancements, related-content tuning, reporting dashboards (GSC, conversions, AI referrals)","AIO-05,ADM-03","REL-02","Dashboards reconcile with GSC/CRM samples.","Report checks","Marketing/Eng"),
# ---------- Phase 4 ----------
("OPT-01","4","P2","Optimisation","Chatbot (business-approved): approved sources, handoff, consent","INT-01","REL-02","Privacy + performance sign-off; off by default.","Privacy review","Product"),
("OPT-02","4","P2","Optimisation","Advanced search; experiments; personalisation only if justified (no personalised SEO content)","§14","EXP-04","Business case approved.","Case review","Product"),
("OPT-03","4","P2","Optimisation","Validate 7 held industries (R3) and add approved pages","R3","EXP-01","Evidence approved per page.","Validator","Marketing/SME"),
]
# Backlog IDs must not collide with Spec requirement IDs (NAV-01, SEO-01, CRM-01, PRV-01, ...).
REN = {"NAV-01":"NVG-01","NAV-02":"NVG-02","NAV-03a":"NVG-03","GLB-01":"SET-01","PRV-01a":"PVW-01","PRV-02":"CNS-01","ANA-01a":"ANL-01",
       "FRM-01":"LEAD-01","CRM-01a":"LEAD-02","SEO-01a":"SMD-01","SEO-02a":"SMD-02","ADM-01a":"ADMN-01","SEC-01":"SCT-01","SEC-02":"SCT-02","SEC-03":"SCT-03",
       "SEC-04":"SCT-04","SEC-05":"SCT-05","SEC-06":"HRD-01","DES-02":"DSN-01"}
B = [tuple([REN.get(r[0],r[0])]+list(r[1:6])+[",".join(REN.get(d,d) for d in r[6].split(",") if d)]+list(r[7:])) for r in B]
PH = {"0":0,"1":1,"2":2,"3":3,"4":4}
ids = {r[0] for r in B}
assert len(ids)==len(B), "duplicate ids"
dep = {r[0]: [d for d in r[6].split(",") if d] for r in B}
for k,v in dep.items():
    for d in v:
        assert d in ids, f"{k} depends on unknown {d}"
        pk = next(r for r in B if r[0]==k)[1]; pd = next(r for r in B if r[0]==d)[1]
        assert PH[pd] <= PH[pk], f"{k} (phase {pk}) depends on later phase {d}"
# cycle check
state={}
def visit(n,path):
    if state.get(n)==1: raise SystemExit("cycle: "+" -> ".join(path+[n]))
    if state.get(n)==2: return
    state[n]=1
    for d in dep[n]: visit(d,path+[n])
    state[n]=2
for n in dep: visit(n,[])
H=["ID","Phase","Priority","Epic","Title","Requirement IDs","Depends on","Acceptance criteria","Test cases","Owner"]
with open(ROOT/"docs/phase-0/backlog.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(H+["Release status"]); [w.writerow(list(r)+["Not started"]) for r in B]
names={"0":"Phase 0 — Foundation close-out (P0)","1":"Phase 1 — CMS core (P0)","2":"Phase 2 — Public MVP (P0)","3":"Phase 3 — Expansion (P1)","4":"Phase 4 — Optimisation (P2)"}
L=["# 09 · Implementation backlog","","Generated by `scripts/phase0/build_backlog.py` — edit that file, not this one. Machine-readable: [`backlog.csv`](backlog.csv). Each phase delivers a working vertical slice; SEO, security and consent items are scheduled **inside** Phases 1–2, not after them. Release waves R1/R2/R3 = 6/7/7 industries (A-01).",""]
cnt=collections.Counter(r[1] for r in B); L.append(f"**{len(B)} items** — "+", ".join(f"Phase {k}: {v}" for k,v in sorted(cnt.items()))+"."); L.append("")
for ph in "01234":
    L+= [f"## {names[ph]}","","| ID | Epic | Title | Req IDs | Depends on | Acceptance criteria | Tests | Owner |","|---|---|---|---|---|---|---|---|"]
    for r in B:
        if r[1]==ph: L.append(f"| **{r[0]}** | {r[3]} | {r[4]} | {r[5]} | {r[6] or '—'} | {r[7]} | {r[8]} | {r[9]} |")
    L.append("")
L+=["## Phase exit criteria (from Spec §14)","","* **Phase 0:** FND-01..06 closed; architecture/design approved; representative service (S/T/C), industry and case prototypes validated.","* **Phase 1:** editor drafts, hides menu/section, previews and publishes without code; QA-01 (T01–T06) green.","* **Phase 2:** core approved services + 6 core industries launch-eligible; CRM delivery, search, visual and a11y QA pass; REL-02 signed.","* **Phase 3:** evidence approved; pages distinct and useful; integrations measured.","* **Phase 4:** business case, privacy, performance and measurement approved before activation.",""]
(ROOT/"docs/phase-0/09-backlog.md").write_text("\n".join(L))
print(len(B),"items OK; deps valid and acyclic")
