"""Generate the DSN-01 review pages from the workbook and corporate demo sources."""

import json
from html import escape
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "design/prototypes/phase-2"
DEMO = json.loads((OUT.parent / "public-demo/content.json").read_text(encoding="utf-8"))


def seed(name):
    return json.loads((ROOT / "data/seed" / f"{name}.json").read_text(encoding="utf-8"))


services = {row["source_id"]: row for row in seed("services")}
category = next(row for row in seed("service_categories") if row["slug"] == "core-software-engineering")
industry = next(row for row in seed("industries") if row["source_id"] == "IND-01")
draft = industry["brief"]


def panel(title, body):
    return f"<section class=\"panel\"><h2>{escape(title)}</h2>{body}</section>"


def gap(text):
    return f'<p class="gap">{escape(text)}</p>'


def outline(items):
    return '<ol class="sequence">' + "".join(f"<li>{escape(item)}</li>" for item in items) + "</ol>"


def facts(items):
    return '<dl class="facts">' + "".join(
        f"<div><dt>{escape(label)}</dt><dd>{escape(value)}</dd></div>" for label, value in items
    ) + "</dl>"


def listing(items, extra_class=""):
    return f'<ul class="rows {extra_class}">' + "".join(f"<li>{escape(item)}</li>" for item in items) + "</ul>"


def page(key, title, label, intro, body, action=""):
    heading = escape(title)
    logo = '<img src="../service-templates/assets/brand/enosis-logo.png" alt="Enosis Solutions" width="599" height="96">'
    brand = f'<a class="wordmark" href="index.html">{logo}</a>'
    navigation = '<a href="../public-demo/index.html">Corporate demo</a><a href="index.html">Design review</a>'
    cta = f'<a class="button" href="#content-review">{escape(action)}</a>' if action else ""
    (OUT / f"{key}.html").write_text(f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>{heading} | Enosis Solutions design review</title>
  <link rel="stylesheet" href="../../../packages/tokens/tokens.css">
  <link rel="stylesheet" href="concepts.css">
</head>
<body class="{key}">
  <a class="skip" href="#main">Skip to main content</a>
  <header class="review-mast"><div class="wrap masthead">{brand}<nav aria-label="Review navigation">{navigation}</nav></div></header>
  <main id="main" tabindex="-1">
    <div class="hero"><div class="wrap">
      <p class="eyebrow">{escape(label)}</p>
      <h1>{heading}</h1>
      <p class="lede">{escape(intro)}</p>
      {cta}
    </div></div>
    <div class="wrap content">{body}</div>
  </main>
  <footer class="shell"><div class="wrap masthead"><span>Enosis Solutions · Design review</span>
    <a href="index.html">Review all layouts</a></div></footer>
</body>
</html>
""", encoding="utf-8", newline="\n")


def review(text):
    return f'<aside class="panel review" id="content-review"><h2>Content needed before launch</h2><p>{escape(text)}</p></aside>'


quickstart = services["SVC-01"]
page("quickstart", quickstart["name"], quickstart["category"],
     "Review layout for a scoped assessment. The overview and engagement details are pending editorial approval.",
     f'<div class="split">{panel("What the assessment covers", gap("Add the approved answer-first summary, scope and deliverables."))}'
     f'{panel("At a glance", facts([("Scope", "Editorial review pending"), ("Deliverables", "Editorial review pending"), ("Client involvement", "Editorial review pending")]))}</div>'
     + panel("From fit to next steps", outline(["Buyer challenges and fit", "What’s included", "Deliverables", "Assessment steps", "What happens next"]))
     + review("Add reviewed FAQs and related services. Show duration and price after approval. Intake and consent are pending."),
     "Review enquiry placement")

technical = services["SVC-19"]
page("technical", technical["name"], technical["category"],
     "Review layout for technical evaluation, from capabilities and technology to delivery governance.",
     '<div class="technical-grid"><nav aria-label="On this page"><h2>On this page</h2><ul>'
     '<li><a href="#capabilities">Capabilities</a></li><li><a href="#delivery">Delivery and governance</a></li></ul></nav>'
     '<div><div id="capabilities">' + panel("Capabilities", gap("Add the reviewed overview, buyer challenges and capabilities."))
     + panel("Technology", gap("Add verified technologies and where each is used.")) + '</div><div id="delivery">'
     + panel("Delivery and governance", outline(["Delivery stages", "Security and quality controls", "Governance and reporting"]))
     + '</div></div></div>'
     + review("Confirm the technical copy, related services and FAQs. Evaluate the contents rail as a design proposal. Intake and consent are pending."))

engagement = services["SVC-32"]
page("engagement", engagement["name"], engagement["category"],
     "Review layout for buyers evaluating team structure, onboarding and delivery governance.",
     f'<div class="split">{panel("Team model", facts([("Roles", "Editorial review pending"), ("Ways of working", "Editorial review pending"), ("Client participation", "Editorial review pending")]))}'
     f'{panel("Onboarding", outline(["Agree the engagement model", "Confirm team structure", "Plan onboarding"]))}</div>'
     + panel("Delivery governance", gap("Add approved governance, confidentiality and reporting copy."))
     + review("Confirm the team model, supporting evidence, related services and FAQs. SLA figures require a source. Intake and consent are pending."))

members = [row["name"] for row in services.values() if row["category"] == category["name"]]
page("category", category["name"], "Service category",
     "Review layout for finding services within this category.",
     panel("Explore services", '<p>Workbook inventory for layout review.</p>' + listing(members, "service-list"))
     + panel("Buyer challenges and capabilities", gap("Add the reviewed category summary, challenges and capabilities."))
     + review("The live list will use published members of this category and their resolved routes. Add category FAQs and a resolved CTA."))

buyer_problem = "<p>" + escape(industry["buyer_problem"]) + "</p>"
page("industry", draft["suggested_h1"], industry["name"], draft["meta_draft"],
     f'<div class="split">{panel("Buyer priorities", buyer_problem)}'
     f'{panel("Use cases", listing(draft["use_cases"].split("; ")))}</div>'
     + panel("Questions from the brief", listing(draft["faq_topics"].split("; ")))
     + review("Approve the industry copy, case evidence, related-service links and FAQ answers before publication."),
     "Review enquiry placement")

project = DEMO["projects"][0]
scope = "<p>" + escape(project["scope"]) + "</p>"
page("case", project["title"], "Case study design review",
     project["summary"],
     f'<div class="split">{panel("Project scope", scope)}'
     f'{panel("Delivery at a glance", facts([("Technology", "React and PostgreSQL"), ("Product", "Research web application")]))}</div>'
     + panel("Project context", '<p>Researchers needed a web application to collect material and support review and analysis.</p>'
             f'<p><a href="{escape(project["source"])}">Read the public project listing</a></p>')
     + review("Verify the case narrative, outcome evidence and permissions before corporate publication."))

links = [
    ("quickstart", "A · Quick-Start", quickstart["name"]),
    ("technical", "B · Technical service", technical["name"]),
    ("engagement", "C · Engineering engagement", engagement["name"]),
    ("category", "D · Category landing", category["name"]),
    ("industry", "Industry", industry["name"]),
    ("case", "Case study", project["title"]),
    ("components", "Component sheet", "Typography, actions and structured content"),
]
index = '<ul class="review-list">' + "".join(
    f'<li><a href="{key}.html"><strong>{escape(label)}</strong><span>{escape(name)}</span></a></li>'
    for key, label, name in links
) + "</ul>"
page("index", "Public site design review", "Enosis Solutions",
     "Compare the four provisional service presets, an industry page and the evidence layout for a case study.",
     panel("Responsive concepts", index)
     + panel("Wireframes", facts([
         ("Quick-Start", "Hero → summary and glance panel → fit and scope → steps → enquiry"),
         ("Technical", "Hero → summary → contents rail with capabilities, technology and delivery → enquiry"),
         ("Engineering engagement", "Hero → summary → team model and onboarding → governance → enquiry"),
         ("Category landing", "Hero → summary → service directory → challenges and capabilities → next step"),
         ("Industry", "Hero → overview → buyer problems and use cases → approved proof and services → FAQ → enquiry"),
         ("Case study", "Hero → context and approved results → solution and delivery → related work → enquiry"),
         ("Article", "Title and byline → summary → contents and article body → citations and related reading"),
         ("Home", "Hero → approved proof → featured services and industries → selected work and insights → next step"),
         ("Hub", "Hero → overview → published listings → next step"),
         ("Contact", "Hero → contact details and office list → intake when approved"),
     ])))

page("components", "Component sheet", "Enosis Solutions design review",
     "Review the proposed type hierarchy, keyboard focus, native disclosure and structured content with the current tokens.",
     panel("Actions", '<p><a class="button" href="#disclosure">Review disclosure</a></p><p><a href="index.html">Back to the layouts</a></p>')
     + '<div id="disclosure">' + panel("Disclosure", '<details><summary>What is the source of the service list?</summary><p>The service inventory workbook supplies the service and category names used in this review.</p></details>') + '</div>'
     + panel("Structured content", facts([("Service", quickstart["name"]), ("Category", quickstart["category"])]))
     + panel("Content status", gap("Reserve this treatment for review copies with missing content.")))
