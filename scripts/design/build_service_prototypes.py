"""Generate the static service-template prototypes (design review artifacts, not apps/web).
Usage: python3 -I scripts/design/build_service_prototypes.py
Output: design/prototypes/service-templates/{index,service-standard,service-technical,service-conversion}.html

* Names, slugs and categories come from data/seed (import authority). Narrative copy is ILLUSTRATIVE placeholder
  text written for layout review; it makes no client, metric, price, duration or credential claims.
* JSON-LD is generated from the same Python values that render the visible HTML (AIO-03); check_prototypes.py
  verifies every JSON-LD string appears in the visible text.
* Internal hrefs to non-prototype pages are PROVISIONAL root-relative routes (FND-03 route lock is open)."""
import html
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "design/prototypes/service-templates"
SEED = ROOT / "data/seed"
SITE = "https://enosisbd.com"  # AGENTS.md: corporate site domain
ORG = "Enosis Solutions"
SVC = {s["source_id"]: s for s in json.loads((SEED / "services.json").read_text())}
OFR = {o["source_id"]: o for o in json.loads((SEED / "service_offers.json").read_text())}

e = html.escape


def route(sid: str) -> str:
    return f"/services/{SVC[sid]['slug']}/"  # provisional (FND-03)


NAV = [("Services", "/services/"), ("Industries", "/industries/"), ("Insights", "/insights/"), ("About", "/about/"), ("Contact", "/contact/")]
FOOT = {
    "Services": [(SVC[i]["name"], route(i)) for i in ("SVC-01", "SVC-11", "SVC-12", "SVC-13")],
    "Company": [("About", "/about/"), ("Careers", "/careers/"), ("Contact", "/contact/")],
    "Legal": [("Privacy policy", "/privacy/"), ("Terms", "/terms/"), ("Accessibility", "/accessibility/")],
}


def chrome_top(current: str, title: str) -> str:
    desk = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if n == "Services" else ""}>{n}</a></li>' for n, h in NAV)
    mob = "".join(f'<li><a href="{h}">{n}</a></li>' for n, h in NAV)
    return f"""<a class="skip" href="#main">Skip to main content</a>
<div class="notice" role="note"><div class="wrap"><strong>Prototype</strong><span>Illustrative copy for layout review. Not published, not indexed, not approved content.</span></div></div>
<header class="site-header"><div class="wrap"><div class="bar">
<a class="wordmark" href="/"><img src="assets/brand/enosis-logo.png" alt="{ORG}" width="150" height="24"></a>
<nav class="nav-desktop" aria-label="Primary"><ul>{desk}</ul></nav>
<a class="btn btn--accent header-cta" href="/contact/">Talk to us</a>
<details class="nav-mobile"><summary>Menu</summary><nav aria-label="Primary mobile"><ul>{mob}</ul></nav></details>
</div></div></header>"""


def chrome_bottom() -> str:
    cols = "".join(
        f'<div><h2>{k}</h2><ul>{"".join(f"<li><a href=\"{h}\">{e(n)}</a></li>" for n, h in v)}</ul></div>' for k, v in FOOT.items()
    )
    return f"""<footer class="site-footer"><div class="wrap"><div class="footer-cols">
<div><img class="footer-logo" src="assets/brand/enosis-logo-light.svg" alt="{ORG}" width="150" height="31"><p class="muted measure">Software engineering and AI delivery for product teams. Footer content is a layout placeholder.</p></div>{cols}</div>
<p class="legal">&copy; {ORG}. Prototype footer; legal pages and contact details are provisional.</p></div></footer>"""


def faq_html(faq):
    items = "".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in faq)
    return f'<div class="faq">{items}</div>'


def sec(sid, kicker, title, body, intro=""):
    i = f"<p>{e(intro)}</p>" if intro else ""
    return f'<section class="sec" id="{sid}" aria-labelledby="{sid}-h"><div class="sec-head"><span class="sec-kicker">{e(kicker)}</span><h2 id="{sid}-h">{e(title)}</h2>{i}</div>{body}</section>'


def cards(items, numbered=False, steps=False):
    cls = "cards steps" if steps else "cards"
    out = []
    for n, (t, d) in enumerate(items, 1):
        num = f'<span class="num" aria-hidden="true">{n}</span>' if numbered else ""
        out.append(f"<li class=\"card\">{num}<h3>{e(t)}</h3><p>{e(d)}</p></li>")
    return f'<ol class="{cls}">{"".join(out)}</ol>' if steps else f'<ul class="{cls}">{"".join(out)}</ul>'


def checklist(items):
    return '<ul class="checklist">' + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul>"


def related(ids):
    return '<ul class="linklist">' + "".join(
        f'<li><a href="{route(i)}"><span>{e(SVC[i]["name"])}</span><small>{e(SVC[i]["category"])}</small></a></li>' for i in ids
    ) + "</ul>"


def table(caption, head, rows):
    th = "".join(f'<th scope="col">{e(h)}</th>' for h in head)
    body = "".join("<tr>" + f'<th scope="row">{e(r[0])}</th>' + "".join(f"<td>{e(c)}</td>" for c in r[1:]) + "</tr>" for r in rows)
    return f'<div class="table-wrap" role="region" aria-label="{e(caption)}" tabindex="0"><table><caption>{e(caption)}</caption><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>'


def glance(pairs):
    dl = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in pairs)
    return f'<aside class="glance" aria-labelledby="glance-h"><h2 id="glance-h" class="glance-title">At a glance</h2><dl class="facts">{dl}</dl></aside>'


def cta_band(title, text, label, href, accent=True):
    k = "btn--accent" if accent else "btn--primary"
    return f'<section class="cta-band on-night" aria-labelledby="cta-h"><h2 id="cta-h">{e(title)}</h2><p>{e(text)}</p><a class="btn {k}" href="{href}">{e(label)}</a></section>'


def hero(p, actions):
    chips = "".join(f'<li class="chip">{e(c)}</li>' for c in p["chips"])
    return f"""<section class="hero" aria-labelledby="page-h1"><div class="inner">
<p class="eyebrow">{e(p['category'])}</p><h1 id="page-h1">{e(p['h1'])}</h1><p class="lede">{e(p['lede'])}</p>
<div class="hero-actions">{actions}</div><ul class="chips" aria-label="Service highlights">{chips}</ul></div></section>"""


def jsonld(p):
    url = f"{SITE}/services/{p['slug']}/"
    crumbs = [("Home", f"{SITE}/"), ("Services", f"{SITE}/services/"), (p["name"], url)]
    g = [
        {"@type": "Organization", "@id": f"{SITE}/#organization", "name": ORG, "url": f"{SITE}/"},
        {"@type": "WebSite", "@id": f"{SITE}/#website", "name": ORG, "url": f"{SITE}/", "publisher": {"@id": f"{SITE}/#organization"}},
        {"@type": "WebPage", "@id": f"{url}#webpage", "url": url, "name": p["name"], "description": p["summary"], "isPartOf": {"@id": f"{SITE}/#website"}, "breadcrumb": {"@id": f"{url}#breadcrumb"}, "inLanguage": "en"},
        {"@type": "BreadcrumbList", "@id": f"{url}#breadcrumb", "itemListElement": [{"@type": "ListItem", "position": i, "name": n, "item": u} for i, (n, u) in enumerate(crumbs, 1)]},
        {"@type": "Service", "@id": f"{url}#service", "name": p["name"], "description": p["summary"], "serviceType": p["category"], "provider": {"@id": f"{SITE}/#organization"}, "url": url, "mainEntityOfPage": {"@id": f"{url}#webpage"}},
    ]
    if p.get("faq"):
        g.append({"@type": "FAQPage", "@id": f"{url}#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]})
    return json.dumps({"@context": "https://schema.org", "@graph": g}, indent=2, ensure_ascii=False).replace("</", "<\\/")


def page(p, body_class, main_inner, extra_after_main=""):
    title = f"{p['name']} | {ORG}"
    url = f"{SITE}/services/{p['slug']}/"
    crumbs = f'<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/services/">Services</a></li><li><span aria-current="page">{e(p["name"])}</span></li></ol></nav>'
    fonts = "".join(f'<link rel="preload" href="assets/fonts/{f}" as="font" type="font/woff2" crossorigin>' for f in ("outfit-latin-wght-normal.woff2", "poppins-latin-400-normal.woff2", "poppins-latin-600-normal.woff2"))
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(p['summary'])}">
<link rel="canonical" href="{url}">
<meta name="robots" content="noindex, nofollow">
<meta property="og:type" content="website"><meta property="og:site_name" content="{ORG}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(p['summary'])}"><meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary">
{fonts}
<link rel="icon" type="image/png" sizes="32x32" href="assets/brand/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="assets/brand/apple-touch-icon-180x180.png">
<link rel="stylesheet" href="../../../packages/tokens/tokens.css">
<link rel="stylesheet" href="assets/site.css">
<script type="application/ld+json">
{jsonld(p)}
</script>
</head>
<body class="{body_class}">
{chrome_top(p['name'], title)}
<div class="wrap">{crumbs}</div>
<main id="main">
{main_inner}
</main>
{chrome_bottom()}
{extra_after_main}
</body>
</html>
"""


def direct_summary(p):
    return f'<section class="sec" aria-labelledby="short-h"><div class="top-grid"><div><div class="answer"><span class="label" id="short-h">In short</span><p>{e(p["summary"])}</p></div></div>{glance(p["glance"])}</div></section>'


# ---------------------------------------------------------------- content (illustrative)
STD = dict(
    id="SVC-11", slug=SVC["SVC-11"]["slug"], name=SVC["SVC-11"]["name"], category=SVC["SVC-11"]["category"],
    h1="AI consulting and strategy for teams that need a clear next step",
    lede="We help you decide where AI belongs in your products and operations, what to build first and what to leave alone.",
    chips=["Use-case prioritisation", "Data readiness review", "Risk and governance view", "Delivery roadmap"],
    summary="AI consulting and strategy at Enosis Solutions helps leadership and product teams decide where artificial intelligence fits their business. We assess use cases, data readiness and risk, then agree a prioritised roadmap with clear ownership. The result is a short list of initiatives worth funding, a view of what each one needs and a sensible order for delivering them.",
    glance=[("Service category", SVC["SVC-11"]["category"]), ("Best for", "Leadership and product teams"), ("Format", "Workshops, analysis and a written roadmap"), ("Delivered by", ORG)],
    faq=[
        ("What is AI consulting and strategy?", "It is structured advice on where AI can create value for your organisation, what it would take to deliver it and which options carry too much risk or too little payoff. The output is a decision-ready roadmap rather than a technology demonstration."),
        ("Do we need our own data scientists before we start?", "No. The engagement is designed to work with the people you already have. We help you identify which skills are missing and whether to hire, partner or build them over time."),
        ("How is this different from an AI proof of concept?", "Strategy decides what is worth building and in what order. A proof of concept tests one chosen idea with working software. Many teams do the strategy work first so the proof of concept targets the right problem."),
        ("Can the roadmap include AI we should not build?", "Yes. A useful roadmap states which ideas to defer or reject and why, so effort is not spent on projects with weak data, unclear ownership or unacceptable risk."),
    ],
)
TECH = dict(
    id="SVC-13", slug=SVC["SVC-13"]["slug"], name=SVC["SVC-13"]["name"], category=SVC["SVC-13"]["category"],
    h1="AI agent development: software that plans, acts and stays under control",
    lede="We design and build agents that use your systems to complete real tasks, with evaluation and human oversight built in from the start.",
    chips=["Tool and API integration", "Evaluation before launch", "Human-in-the-loop controls", "Monitoring in production"],
    summary="AI agent development at Enosis Solutions covers designing, building and operating software agents that plan steps, call your systems and finish tasks with human oversight. We scope the task, build the tools and guardrails, evaluate behaviour on realistic cases and deploy with monitoring. You receive a working agent, its evaluation results and the documentation your team needs to run it.",
    glance=[("Service category", SVC["SVC-13"]["category"]), ("Best for", "Product and engineering teams"), ("Format", "Scoped build with evaluation and handover"), ("Delivered by", ORG)],
    faq=[
        ("What is an AI agent?", "An AI agent is software that uses a language model to decide which steps to take, calls tools or APIs to carry them out and checks the result before continuing. It differs from a chatbot because it acts on systems, not only on text."),
        ("How do you keep an agent from taking unsafe actions?", "We limit which tools an agent can call, validate every input and output, require human approval for sensitive actions and log each step so behaviour can be reviewed and replayed."),
        ("How do you measure whether an agent works?", "We build an evaluation set from realistic tasks before launch, define pass criteria with your team and re-run the set whenever prompts, models or tools change."),
        ("Can an agent connect to our existing systems?", "Usually, if those systems expose an API or a supported integration. We review access, permissions and data sensitivity during scoping and design the tool layer around them."),
        ("Who runs the agent after launch?", "That is agreed during scoping. We provide runbooks and monitoring either way, and your team can run it, or we can continue to support it under a separate arrangement."),
    ],
)
CONV = dict(
    id="SVC-01", slug=SVC["SVC-01"]["slug"], name=SVC["SVC-01"]["name"], category=SVC["SVC-01"]["category"],
    h1="Find out if your organisation is ready for AI before you invest",
    lede="A structured review of your data, systems, skills and governance, ending in a clear recommendation on what to do first.",
    chips=["Evidence-based findings", "Written recommendation", "No build commitment"],
    summary="The AI Readiness Assessment is a structured review of whether your organisation can adopt AI safely and usefully. We examine data, systems, skills and governance against your priority use cases, then report what is ready, what is missing and what to do first. You leave with an evidence-based recommendation your team can act on or take to other suppliers.",
    glance=[("Service category", SVC["SVC-01"]["category"]), ("Best for", "Teams weighing a first AI investment"), ("Output", "Written findings and recommendation"), ("Related offer", OFR["OFR-01"]["name"])],
    faq=[
        ("Who is the AI Readiness Assessment for?", "It suits organisations that are considering AI but are unsure whether their data, systems and processes can support it, and want an independent view before committing budget."),
        ("What do we need to prepare?", "A named sponsor, access to people who know your data and systems, and a short list of the use cases you are considering. We confirm the details when you get in touch."),
        ("Will the assessment commit us to a build?", "No. The findings are yours to use however you choose, including with another supplier or an in-house team."),
        ("What is outside the scope?", "The assessment does not build software, train models or deploy anything. Those steps are separate pieces of work that you can decide on after reading the findings."),
    ],
)


def build_standard():
    p = STD
    actions = f'<a class="btn btn--accent" href="/contact/?service={p["slug"]}">Discuss your AI strategy</a><a class="btn btn--secondary" href="#approach-h">See how it works</a>'
    m = hero(p, actions) + direct_summary(p)
    m += sec("challenges", "The problem", "What problems does AI consulting solve?", cards([
        ("Too many ideas, no order", "Teams collect AI ideas faster than they can assess them. A shared scoring method turns a long list into a short, defensible one."),
        ("Unclear data readiness", "Promising use cases stall when the data is scattered, poorly labelled or restricted. We find that early, before budget is committed."),
        ("Risk without ownership", "Privacy, accuracy and compliance questions need named owners and decision rules, not a footnote in a slide deck."),
        ("Pilots that never ship", "Experiments without a route to production become sunk cost. We plan the path to operation alongside the experiment."),
    ]), "Four patterns we see when organisations start with AI.")
    m += sec("offering", "What is included", "What does the engagement include?", '<div class="prose">' + checklist([
        "Stakeholder interviews to understand goals, constraints and existing initiatives.",
        "A use-case long list scored on value, feasibility, data availability and risk.",
        "A review of data, platforms and skills against the shortlisted use cases.",
        "A governance outline covering ownership, review points and acceptable use.",
        "A sequenced roadmap with dependencies, owners and decision points.",
    ]) + "</div>")
    m += sec("outcomes", "Deliverables", "What do you get at the end?", cards([
        ("Prioritised use-case list", "Each use case scored and ranked, with the reasoning visible so your team can challenge it."),
        ("Readiness summary", "A plain-language view of data, systems and skills gaps for the shortlisted initiatives."),
        ("Delivery roadmap", "A sequenced plan showing what to do first, what it depends on and who owns each step."),
    ], numbered=True))
    m += sec("capabilities", "Capabilities", "Which capabilities do we bring?", '<ul class="chips">' + "".join(f'<li class="chip chip--tint">{e(c)}</li>' for c in ["Use-case discovery", "Data and platform review", "Architecture options", "Responsible-AI practices", "Vendor and build-versus-buy analysis", "Roadmap and business case"]) + "</ul>")
    m += sec("approach", "How it works", "How does the engagement run?", cards([
        ("Understand", "We agree goals, constraints and success measures with your sponsors."),
        ("Assess", "We score use cases and review the data and systems behind the strongest ones."),
        ("Decide", "We run a working session to test the shortlist and settle priorities with you."),
        ("Plan", "We deliver the roadmap and hand over the working material."),
    ], steps=True))
    m += sec("related", "Related services", "Which services often follow?", related(["SVC-01", "SVC-12", "SVC-13"]))
    m += sec("faq", "FAQ", "Frequently asked questions about AI consulting", faq_html(p["faq"]))
    m += cta_band("Ready to decide where AI fits?", "Tell us what you are weighing and we will suggest a sensible starting point.", "Discuss your AI strategy", f"/contact/?service={p['slug']}")
    return page(p, "tpl-standard", '<div class="wrap">' + m + "</div>")


def build_technical():
    p = TECH
    toc_items = [("summary", "Overview"), ("when", "When to use agents"), ("architecture", "What we build"), ("stack", "Technology layers"), ("deliverables", "Deliverables"), ("compare", "Agents compared"), ("approach", "How we deliver"), ("related", "Related services"), ("faq", "FAQ")]
    toc = "".join(f'<li><a href="#{i}">{e(t)}</a></li>' for i, t in toc_items)
    tocd = f'<nav class="toc toc-desktop" aria-label="On this page"><p class="toc-title">On this page</p><ol>{toc}</ol></nav>'
    tocm = f'<details class="toc-mobile"><summary>On this page</summary><nav aria-label="On this page (mobile)"><ol>{toc}</ol></nav></details>'
    actions = f'<a class="btn btn--accent" href="/contact/?service={p["slug"]}">Scope an agent</a><a class="btn btn--secondary" href="#architecture">See what we build</a>'
    m = hero(p, actions)
    body = f'<section class="sec" id="summary" aria-labelledby="short-h"><div class="top-grid"><div><div class="answer"><span class="label" id="short-h">In short</span><p>{e(p["summary"])}</p></div></div>{glance(p["glance"])}</div></section>'
    body += sec("when", "Fit", "When is an AI agent the right tool?", cards([
        ("Multi-step tasks", "Work that needs several lookups, decisions and updates across systems, where fixed rules break down."),
        ("Variable inputs", "Requests that arrive as free text, documents or mixed data and need interpretation before action."),
        ("Reviewable outcomes", "Tasks where a person can verify or approve the result, so errors are caught before they matter."),
    ]))
    body += sec("architecture", "Design", "What do we build for an agent?", '<div class="prose">' + checklist([
        "A task definition with clear inputs, outputs, limits and escalation rules.",
        "A tool layer that exposes only the actions the agent is allowed to take.",
        "Guardrails that validate inputs and outputs and require approval for sensitive steps.",
        "A trace of every decision and tool call so behaviour can be reviewed and replayed.",
        "An evaluation set and automated checks that run when prompts, models or tools change.",
    ]) + "</div>")
    body += sec("stack", "Technology", "Which technology layers does an agent use?", table("Agent technology layers", ["Layer", "Purpose", "What we decide with you"], [
        ("Model access", "Reasoning and language understanding", "Which model class fits the task, cost and data-handling needs"),
        ("Orchestration", "Planning, step control and retries", "How much autonomy the agent has and where it must stop"),
        ("Tools and integrations", "Calls to your APIs, databases and services", "Permissions, rate limits and which actions need approval"),
        ("Retrieval", "Grounding answers in your documents and data", "Sources, freshness and access control"),
        ("Evaluation and observability", "Quality checks, tracing and alerts", "Pass criteria, test cases and who reviews the logs"),
    ]))
    body += sec("deliverables", "Deliverables", "What do you receive?", cards([
        ("Working agent", "Deployed in your environment with the agreed tools and limits."),
        ("Evaluation results", "The test set, pass criteria and results at handover."),
        ("Runbook", "Operating guidance covering monitoring, incidents and change control."),
    ], numbered=True))
    body += sec("compare", "Comparison", "How do agents compare with other approaches?", table("Agents compared with chatbots and workflow automation", ["Approach", "Best for", "Handles variable input", "Acts on systems"], [
        ("Chatbot", "Answering questions in conversation", "Yes", "Rarely"),
        ("Workflow automation", "Fixed, repeatable processes", "Limited", "Yes"),
        ("AI agent", "Multi-step tasks with judgement", "Yes", "Yes, within set limits"),
    ]))
    body += sec("approach", "Process", "How do we deliver an agent?", cards([
        ("Scope", "Define the task, limits and success measures."),
        ("Build", "Create the tools, guardrails and first version."),
        ("Evaluate", "Test against realistic cases and tune."),
        ("Operate", "Deploy with monitoring and hand over."),
    ], steps=True))
    body += sec("related", "Related services", "Which services pair with agent development?", related(["SVC-12", "SVC-14", "SVC-02"]))
    body += sec("faq", "FAQ", "Frequently asked questions about AI agents", faq_html(p["faq"]))
    body += cta_band("Have a task an agent could own?", "Describe it and we will tell you whether an agent fits and what it would take.", "Scope an agent", f"/contact/?service={p['slug']}")
    main = '<div class="wrap">' + m + tocm + f'<div class="layout">{tocd}<div>{body}</div></div></div>'
    return page(p, "tpl-technical", main)


def build_conversion():
    p = CONV
    o = OFR["OFR-01"]
    actions = '<a class="btn btn--accent" href="#enquiry">Request an assessment</a>'
    m = hero(p, actions) + direct_summary(p)
    m += sec("who", "Who it is for", "Who is the assessment for?", '<div class="prose">' + checklist([
        "Leaders weighing a first AI investment who want an independent view.",
        "Product and engineering teams unsure whether their data and systems can support AI.",
        "Organisations that already have ideas and need them tested before budget is committed.",
    ]) + "</div>")
    m += sec("deliverables", "What you get", "What does the assessment produce?", cards([
        ("Findings report", "What is ready, what is missing and why, for each priority use case."),
        ("Recommendation", "A clear statement of what to do first and what to defer."),
        ("Working notes", "The material behind the findings, so your team can reuse it."),
    ], numbered=True))
    m += sec("scope", "Boundaries", "What is in and out of scope?", '<div class="two-up"><div class="card"><h3>In scope</h3>' + checklist(["Data, systems, skills and governance review", "Assessment of your priority use cases", "Written findings and recommendation"]) + '</div><div class="card"><h3>Out of scope</h3>' + checklist(["Building or deploying software", "Training or tuning models", "Procurement of third-party tools"]) + "</div></div>")
    m += sec("offer", "Offer", "Which option is available?", f'<div class="offer"><span class="chip chip--tint">Bundled offer</span><h3 class="after-chip">{e(o["name"])}</h3><p class="muted measure">A focused variant of the assessment centred on how AI would connect to your existing applications and data. Terms and scope are confirmed when you get in touch.</p></div>')
    m += sec("faq", "FAQ", "Frequently asked questions about the assessment", faq_html(p["faq"]))
    form = f"""<section class="sec" id="enquiry" aria-labelledby="enquiry-h"><div class="convert-grid"><div class="sec-head"><span class="sec-kicker">Get started</span><h2 id="enquiry-h">Request an AI Readiness Assessment</h2><p>Tell us a little about your situation and we will reply with next steps. Do not include sensitive personal data.</p></div>
<form class="enquiry" action="#" method="post" novalidate>
<div class="field"><label for="f-name">Full name</label><input id="f-name" name="name" type="text" autocomplete="name" required></div>
<div class="field"><label for="f-email">Work email</label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="hint">We use this only to reply to your enquiry.</span></div>
<div class="field"><label for="f-company">Company</label><input id="f-company" name="company" type="text" autocomplete="organization"></div>
<div class="field"><label for="f-msg">What would you like assessed?</label><textarea id="f-msg" name="message" rows="4"></textarea></div>
<p class="fine">Consent wording and submission handling are pending privacy-owner approval (D-05). This prototype form does not send data.</p>
<button class="btn btn--accent" type="button" aria-disabled="true">Request an assessment</button></form></div></section>"""
    sticky = '<div class="sticky-cta"><a class="btn btn--accent" href="#enquiry">Request an assessment</a></div>'
    return page(p, "tpl-conversion", '<div class="wrap">' + m + form + "</div>", sticky)


def build_index():
    items = [
        ("service-standard.html", "Standard service", STD, "Consulting-style services. Answer-first summary, challenges, approach, related services and FAQ."),
        ("service-technical.html", "Technical service", TECH, "Engineering-led services. Adds a sticky table of contents, technology layers and a comparison table."),
        ("service-conversion.html", "Conversion service", CONV, "Fixed-scope entry offers. One primary call to action, scope boundaries, enquiry form and a sticky mobile CTA."),
    ]
    cards_html = "".join(f'<li class="card"><span class="chip chip--tint">{e(k)}</span><h3 class="after-chip"><a href="{f}">{e(p["name"])}</a></h3><p>{e(d)}</p></li>' for f, k, p, d in items)
    meta = dict(name="Service page templates", slug="", summary="Review index for the three provisional Enosis Solutions service page templates.", category="Prototype")
    body = f"""<div class="wrap gallery"><section class="hero" aria-labelledby="page-h1"><div class="inner"><p class="eyebrow">Design review</p><h1 id="page-h1">Service page templates</h1><p class="lede">Three provisional templates (FND-01) built on the proposed navy and red token set taken from the live site brand. Copy is illustrative.</p></div></section>
<section class="sec"><ul class="cards">{cards_html}</ul></section></div>"""
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Service page templates | {ORG} prototypes</title>
<meta name="description" content="{e(meta['summary'])}"><meta name="robots" content="noindex, nofollow">
<link rel="icon" type="image/png" sizes="32x32" href="assets/brand/favicon-32x32.png"><link rel="stylesheet" href="../../../packages/tokens/tokens.css"><link rel="stylesheet" href="assets/site.css"></head>
<body>{chrome_top('', '')}<main id="main">{body}</main>{chrome_bottom()}</body></html>
"""


if __name__ == "__main__":
    files = {"index.html": build_index(), "service-standard.html": build_standard(), "service-technical.html": build_technical(), "service-conversion.html": build_conversion()}
    for n, c in files.items():
        (OUT / n).write_text(c, encoding="utf-8")
        print("wrote", (OUT / n).relative_to(ROOT))
