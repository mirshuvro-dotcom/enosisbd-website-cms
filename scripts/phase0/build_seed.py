"""Phase 0 dry-run mapper: workbooks -> draft seed JSON + report. Read-only on sources.
Usage: python3 -I scripts/phase0/build_seed.py
Not the production importer (that is backlog IMP-01); it proves the mapping rules."""
import json, re, sys, collections, pathlib
import openpyxl
ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT/"docs/source"; OUT = ROOT/"data/seed"; REP = ROOT/"docs/phase-0/generated"
OUT.mkdir(parents=True, exist_ok=True); REP.mkdir(parents=True, exist_ok=True)

def rows(ws, header_row_idx):
    data = [r for r in ws.iter_rows(values_only=True)]
    hdr = None; out = []
    for r in data:
        if hdr is None:
            if r and any(str(c).strip() == header_row_idx for c in r if c is not None): hdr = [str(c).strip() if c else "" for c in r]
            continue
        if any(c is not None for c in r): out.append(dict(zip(hdr, r)))
    return out

def slugify(s):
    s = s.lower().replace("&", " and ").replace("/", " ")
    s = re.sub(r"\(.*?\)", lambda m: " " + m.group(0)[1:-1] + " ", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s

# Provisional template variant (service_template_variant) -- see docs/phase-0/05
TECH = {"AI Agent Development","AI Model Integration","Data Engineering and Analytics","Legacy Application Modernization",
        "Cloud Infrastructure and Engineering","DevOps Engineering","Test Automation","AR/VR Development",
        "Embedded Software Development","IoT Development","Blockchain Development","API Development and Integration"}
CONV_CATS = {"Quick-Start Services","Long-Term Engineering Partnerships"}
def variant(cat, name):
    if cat in CONV_CATS: return "conversion"
    return "technical" if name in TECH else "standard"

wb = openpyxl.load_workbook(SRC/"Enosis_Updated_Final_Service_List.xlsx", data_only=True)
svc = rows(wb["Services"], "SL")
issues = []
cats = collections.OrderedDict(); services = []; offers = []
for r in svc:
    if not isinstance(r.get("SL"), int): continue
    cat, name = r["Service Category"].strip(), r["Service"].strip()
    cats.setdefault(cat, {"name": cat, "slug": slugify(cat), "order": len(cats)+1})
    sv = r["US Monthly SV"]
    s = {"source_id": f"SVC-{r['SL']:02d}", "name": name, "slug": slugify(name), "category": cat,
         "primary_keyword": r["Proposed Primary Keyword"], "us_monthly_sv": sv,
         "ahrefs_parent_topic": None if r["Ahrefs Parent Topic"] in (None,"Not available") else r["Ahrefs Parent Topic"],
         "business_objective": r["Business Objective"], "template_variant": variant(cat, name), "status": "draft"}
    services.append(s)
    b = r.get("Bundled Offers (No Separate Page Initially)")
    if b:
        for o in str(b).split(";"):
            offers.append({"source_id": f"OFR-{len(offers)+1:02d}", "name": o.strip(), "slug": slugify(o.strip()), "parent": s["source_id"], "has_route": False})
    if sv is not None and sv < 100: issues.append(("Low demand", f"{s['source_id']} {name}: US SV {sv} — page is justified by commercial intent, not search demand; thin-content gate applies."))
slugs = collections.Counter(s["slug"] for s in services)
for k,v in slugs.items():
    if v>1: issues.append(("Duplicate slug", k))
kw = collections.Counter(s["primary_keyword"] for s in services)
for k,v in kw.items():
    if v>1: issues.append(("Duplicate primary keyword", k))
declared = re.search(r"(\d+) candidate landing-page themes; (\d+) bundled", str([c for row in wb["Services"].iter_rows(values_only=True) for c in row if c and "candidate landing-page" in str(c)][0]))
if int(declared.group(1)) != len(services): issues.append(("Count mismatch", f"Workbook header says {declared.group(1)} candidate themes; {len(services)} service rows exist."))
if int(declared.group(2)) != len(offers): issues.append(("Count mismatch", f"Header says {declared.group(2)} bundled offers; parsed {len(offers)}."))
# long slugs
for s in services:
    if len(s["slug"])>45: issues.append(("Long slug", f"{s['slug']} ({len(s['slug'])} chars)"))

wb2 = openpyxl.load_workbook(SRC/"Enosis_Industry_Development_Roadmap.xlsx", data_only=True)
ind = [r for r in rows(wb2["Page Roadmap"], "ID") if isinstance(r.get("ID"), int)]
briefs = {r["Industry"]: r for r in rows(wb2["Content Briefs"], "ID") if isinstance(r.get("ID"), int)}
industries = []
tier_map = {"Must Have":"core","Should Have":"conditional","Validate First":"validate"}
for r in ind:
    name = r["Industry / menu label"]; url = r["Proposed URL"]
    t = tier_map[r["Priority"]]
    d = {"source_id": f"IND-{r['ID']:02d}", "name": name, "route_proposed": url, "slug": url.rsplit("/",1)[-1],
         "tier": t, "evidence_strength": r["Evidence strength"], "primary_keyword": r["Primary keyword"],
         "us_sv": r["US SV/mo"], "global_sv": r["Global SV/mo"], "us_kd": r["US KD"],
         "project_evidence": r["Project evidence / limitation"], "buyer_problem": r["Buyer problem / necessity"],
         "deployment_decision": r["Deployment decision"], "claim_guardrails": r["Cannibalization & claim guardrails"],
         "evidence_sources": [r["Evidence source"]], "publication_evidence_state": "unverified", "status": "draft",
         "brief": None}
    b = briefs.get(name)
    if b:
        d["brief"] = {"persona": b["Buyer persona"], "use_cases": b["Use cases / solution scope"], "related_services_hint": b["Related service links (map to actual routes)"],
                      "faq_topics": b["FAQ / direct-answer topics"], "suggested_h1": b["Suggested H1"], "draft_seo_title": b["Draft SEO title"], "meta_draft": b["Meta description draft"],
                      "cta": b["Primary CTA"], "gate": b["Publication gate"]}
        if b["Suggested H1"].endswith("Software Engineering") and name.split()[-1] in b["Suggested H1"].split()[:-2]:
            pass
        if re.search(r"Discuss [a-z]+ [a-z]+ and your", b["Meta description draft"]) and "media crm" in b["Meta description draft"]:
            issues.append(("Brief copy", f"{d['source_id']}: meta description contains lowercase use-case fragment ('media crm'): template-generated text needs editorial rewrite."))
    else:
        issues.append(("Missing brief", f"{d['source_id']} {name}: no content brief (tier={t}); expected for validate-first tier."))
    if r["US SV/mo"] is None: issues.append(("Missing keyword data", f"{d['source_id']} {name}: primary keyword has no Ahrefs data (not zero)."))
    industries.append(d)
tc = collections.Counter(i["tier"] for i in industries)
for i in industries:
    if i["route_proposed"].split("/")[-1] == "healthcare": pass
# H1 template issue
bad_h1 = [i["source_id"] for i in industries if i["brief"] and "Software & SaaS Software" in i["brief"]["suggested_h1"]]
if bad_h1: issues.append(("Brief copy", "H1/title pattern '<Industry> Software Engineering' yields awkward text for 'Software & SaaS' (doubled 'Software')."))
# phase naming conflict
issues.append(("Phase naming", "Roadmap numbers industry waves as Phase 1/2/3 (6/7/7); the requirements doc uses CMS Phases 2/3/4. Backlog uses release waves R1/R2/R3 to avoid collision."))

(OUT/"service_categories.json").write_text(json.dumps(list(cats.values()), indent=2, ensure_ascii=False))
(OUT/"services.json").write_text(json.dumps(services, indent=2, ensure_ascii=False))
(OUT/"service_offers.json").write_text(json.dumps(offers, indent=2, ensure_ascii=False))
(OUT/"industries.json").write_text(json.dumps(industries, indent=2, ensure_ascii=False))

vc = collections.Counter(s["template_variant"] for s in services)
catc = collections.Counter(s["category"] for s in services)
L = ["# Import dry-run report (generated)", "", "Generated by `scripts/phase0/build_seed.py` from `docs/source/*.xlsx`. Do not edit by hand.", "",
     f"- Service categories: **{len(cats)}**", f"- Services (indexable page candidates): **{len(services)}**", f"- Bundled offers (no route): **{len(offers)}**",
     f"- Industries: **{len(industries)}** (core {tc['core']}, conditional {tc['conditional']}, validate {tc['validate']})",
     f"- Provisional service template variants: {dict(vc)}", "", "## Services per category", ""]
L += [f"- {k}: {v}" for k,v in catc.items()]
L += ["", "## Provisional template assignment", "", "| ID | Service | Category | Variant |", "|---|---|---|---|"]
L += [f"| {s['source_id']} | {s['name']} | {s['category']} | {s['template_variant']} |" for s in services]
L += ["", "## Issues and decisions needed", "", "| # | Type | Detail |", "|---|---|---|"]
L += [f"| {n+1} | {t} | {d} |" for n,(t,d) in enumerate(issues)]
(REP/"import-dry-run-report.md").write_text("\n".join(L)+"\n")
print(len(cats), len(services), len(offers), dict(tc), dict(vc)); print(*[f"{t}: {d}" for t,d in issues], sep="\n")
