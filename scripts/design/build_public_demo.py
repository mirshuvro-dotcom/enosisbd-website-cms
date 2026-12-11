"""Build the corporate site review demo from public-source copy and workbook service names."""

import json
import re
from collections import defaultdict
from hashlib import sha256
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "design/prototypes/public-demo"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def link(url, text, extra=""):
    return f'<a href="{escape(url)}"{extra}>{escape(text)}</a>'


def text(value):
    return f"<p>{escape(value)}</p>"


def section(title, content, anchor=None):
    target = f' id="{escape(anchor)}"' if anchor else ''
    return f'<section class="band"{target}><h2>{escape(title)}</h2>{content}</section>'


def anchor_for(label):
    return re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")


def filename(key):
    return "index.html" if key == "home" else f"{key}.html"


brand_image = '<img src="../service-templates/assets/brand/enosis-logo.png" alt="Enosis Solutions" width="599" height="96">'


def site_footer(current_file):
    groups = []
    for title, items in footer_navigation.items():
        links = ''.join(
            '<li>' + link(url, label, ' aria-current="page"' if url == current_file else '') + '</li>'
            for label, url in items
        )
        groups.append(f'<section><h2>{escape(title)}</h2><ul>{links}</ul></section>')

    return f'''<footer class="site-footer">
    <div class="wrap">
      <div class="site-footer-main">
        <div class="site-footer-office">
          <a class="site-footer-brand" href="index.html">{brand_image}</a>
          <p>Software development, modernization and quality engineering.</p>
          <h2>{escape(office['name'])}</h2>
          {contact}
        </div>
        <nav class="site-footer-nav" aria-label="Footer navigation">{''.join(groups)}</nav>
      </div>
      <div class="site-footer-bottom">
        <span>© Enosis Solutions</span>
        <ul>
          <li>{link(data['sources']['company'], 'Corporate website')}</li>
          <li>{link(data['sources']['projects'], 'Public project portfolio')}</li>
          <li>{link('mailto:' + office['email'] + '?subject=Privacy%20enquiry', 'Privacy enquiries')}</li>
        </ul>
      </div>
    </div>
  </footer>'''


def write_page(page, selected, content, actions="", breadcrumbs="", hero_context=""):
    current = ' aria-current="page"'

    def dropdown(label, items):
        classes = []
        if label == pages.get(selected, {}).get("nav") or filename(selected) in [url for _, url in items]:
            classes.append('section-current')
        if label == "Services":
            classes.append('services-menu')
        attributes = ' class="' + ' '.join(classes) + '"' if classes else ''
        children = ''.join(
            f'<li>{link(url, name, current if url == filename(page["key"]) else "")}</li>'
            for name, url in items
        )
        if label == "Services":
            children += service_menu(page["key"])
        return f'<li><details name="site-navigation"{attributes}><summary>{escape(label)}</summary><ul>{children}</ul></details></li>'

    navigation = "".join(dropdown(label, items) for label, items in menu.items())
    eyebrow = '<p class="eyebrow">Enosis Solutions</p>' if selected == "home" else ""
    hero = f'{eyebrow}<h1>{escape(page["headline"])}</h1><p class="lede">{escape(page["summary"])}</p>{actions}'
    if hero_context:
        hero = f'<div class="industry-hero-grid"><div>{hero}</div>{hero_context}</div>'
    (OUT / filename(page["key"])).write_text(f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>{escape(page['title'])} · Enosis Solutions site preview</title>
  <link rel="stylesheet" href="../../../packages/tokens/tokens.css">
  <link rel="stylesheet" href="../phase-2/concepts.css">
  <link rel="stylesheet" href="demo.css?v={style_revision}">
  <script src="navigation.js?v={navigation_revision}" defer></script>
</head>
<body class="demo demo-{escape(selected)}">
  <a class="skip" href="#main">Skip to main content</a>
  <header class="mast">
    <div class="wrap mast-inner">
      <a class="wordmark" href="index.html">{brand_image}</a>
      <nav aria-label="Main navigation"><ul>{navigation}</ul></nav>
      {link("contact.html", "Let’s Talk →", ' class="button mast-cta"' + (current if selected == "contact" else ""))}
    </div>
  </header>
  <main id="main" tabindex="-1">
    <div class="hero"><div class="wrap hero-inner">
      {breadcrumbs}{hero}
    </div></div>
    <div class="wrap">{content}</div>
  </main>
  {site_footer(filename(page['key']))}
</body>
</html>
""", encoding="utf-8", newline="\n")


data = read(OUT / "content.json")
style_revision = sha256((OUT / "demo.css").read_bytes()).hexdigest()[:12]
navigation_revision = sha256((OUT / "navigation.js").read_bytes()).hexdigest()[:12]
pages = {page["key"]: page for page in data["pages"]}
catalogue = defaultdict(list)
services = read(ROOT / "data/seed/services.json")
for service in services:
    catalogue[service["category"]].append(service["name"])
assessment = next(service for service in services if service["name"] == "Software Architecture Review")
assessment_path = filename(assessment["slug"])


def service_menu(current_page):
    def item(name):
        if name == assessment["name"]:
            current = ' aria-current="page"' if current_page == assessment["slug"] else ""
            return link(assessment_path, name, current)
        return f'<span class="catalogue-preview">{escape(name)}</span>'

    return "".join(
        f'<li><details name="services-category" class="service-category"><summary>{escape(category)}</summary>'
        f'<ul aria-label="{escape(category)}" tabindex="0">' + f'<li>{link("services.html#" + anchor_for(category), "View category")}</li>'
        + "".join(f'<li>{item(name)}</li>' for name in names) + '</ul></details></li>'
        for category, names in catalogue.items()
    )


core_industries = [industry for industry in read(ROOT / "data/seed/industries.json") if industry["tier"] == "core"]
industry_copy = read(OUT / "industry-copy.json")


def industry_link(industry):
    return filename(industry["slug"])


insight_topics = {
    "Application modernization": "Identify the systems and integrations you need to preserve. Use that inventory to decide which components to upgrade first and what to test before release.",
    "Quality planning": "Start with the workflows users depend on. Prioritize the tests that would catch a failure in those workflows, then decide which checks belong in each release.",
}
articles = [
    {"key": "modernization-inventory", "title": "Start a modernization with a system inventory", "category": "Modernization",
     "summary": insight_topics["Application modernization"],
     "body": "Record which teams own the systems and how they depend on each other. Choose a first change with a clear way to verify that critical workflows still run.",
     "checklist": "modernization-checklist"},
    {"key": "release-testing", "title": "Choose what to test before each release", "category": "Software Quality",
     "summary": insight_topics["Quality planning"],
     "body": "Include one or two ways a critical workflow can fail, such as an unavailable integration or a rejected transaction. Agree on who checks the results and who decides whether to release.",
     "checklist": "release-checklist"},
]
menu = {
    "Services": [("All services", "services.html")],
    "Industries": [("All industries", "industries.html"), *((row["name"], industry_link(row)) for row in core_industries)],
    "Our Work": [
        (pages[key]["title"], filename(key))
        for key in ("work", "client-testimonials", "technical-expertise", "engineering-approach")
    ],
    "Insights": [(pages[key]["title"], filename(key)) for key in ("blog", "guides-and-checklist")],
    "Company": [
        ("About Enosis", "about.html"),
        *((pages[key]["nav"], filename(key)) for key in ("leadership", "engagement-models", "security-compliance")),
        ("Careers", data["sources"]["careers"]),
    ],
}

footer_navigation = {
    "Services": menu["Services"] + [
        (category, "services.html#" + anchor_for(category))
        for category in (
            "Quick-Start Services", "Core Software Engineering", "AI & Data Engineering",
            "Cloud & DevOps Engineering", "Quality Engineering", "Long-Term Engineering Partnerships",
        )
    ],
    "Industries": menu["Industries"],
    "Our Work & Insights": menu["Our Work"] + menu["Insights"],
    "Company": menu["Company"] + [("Contact Enosis", "contact.html")],
}

office = data["office"]
address = "<br>".join(map(escape, office["address"]))
contact = (
    f"<address>{address}<br>{link('mailto:' + office['email'], office['email'])}"
    f"<br>{link('tel:' + office['phoneHref'], office['phone'])}</address>"
)
category_names = "".join(f"<li>{escape(name)}</li>" for name in catalogue)
work = "".join(
    f'<li><h3>{link(project["slug"] + ".html", project["title"])}</h3>{text(project["summary"])}</li>'
    for project in data["projects"]
)
directory = "".join(
    f'<details><summary id="{anchor_for(name)}">{escape(name)}</summary><ul>'
    + "".join(f"<li>{link(assessment_path, service) if service == assessment['name'] else escape(service)}</li>" for service in items)
    + '</ul></details>'
    for name, items in catalogue.items()
)

write_page(
    pages["home"], "home",
    section("Three ways to work with us", '<ul class="path-list">'
            '<li><h3>Add a dedicated team</h3><p>Bring ongoing engineering capacity to your product roadmap.</p>'
            + link('engagement-models.html', 'Explore team models') + '</li>'
            '<li><h3>Build or modernize a product</h3><p>Find engineering services for a new application or an existing system.</p>'
            + link('services.html', 'Browse engineering services') + '</li>'
            '<li><h3>Start with an assessment</h3><p>Explore focused reviews for code, architecture, software quality and more.</p>'
            + link(assessment_path, 'See an example assessment') + '</li></ul>', 'engagements')
    + section("Engineering services", f'<ul class="brief-list">{category_names}</ul>')
    + section("Selected project examples", f'<ul class="work-list">{work}</ul>' + link('work.html', 'Browse project examples'))
    + section("Industries", '<ul class="brief-list">' + ''.join(
        f'<li>{link(industry_link(row), row["name"])}</li>' for row in core_industries
    ) + '</ul>')
    + section("Tell us what you’re building", text("Share the application, roadmap or engineering challenge you want to discuss.")
              + link('contact.html', 'Discuss your project', ' class="button"'), 'contact'),
    '<div class="hero-actions">' + link("contact.html", "Discuss your project", ' class="button"')
    + link("index.html#engagements", "Explore ways to work together", ' class="button button-secondary"') + '</div>',
)
write_page(
    pages["about"], "about",
    section("Engineering services", text("The service catalogue spans standalone assessments, application development and modernization, and ongoing engineering support.")
            + link("services.html", "View the service catalogue"))
    + section("Based in Dhaka", contact + text("The company profile and corporate website list Dhaka, Bangladesh as the operating base.")),
)
write_page(pages["services"], "services", section("Service catalogue", directory))
write_page(
    {"key": assessment["slug"], "title": assessment["name"], "headline": assessment["name"],
     "summary": "Evaluate the design of an existing application before deciding where to scale, modernize, or invest in a major build."},
    "services",
    '<div class="assessment-grid"><div>'
    + section("Who it is for", text("Engineering leaders planning a substantial change to an existing application."))
    + section("What to discuss during scoping", '<ul><li>System boundaries and dependencies</li>'
              '<li>Expected growth and architecture constraints</li><li>Primary decisions and available documentation</li></ul>')
    + section("What you could receive", text("A prioritized summary of architecture risks, decisions to consider, and options for the next stage. Agree the deliverables during scoping."))
    + '</div><aside class="assessment-price" aria-labelledby="pricing-heading">'
    '<h2 id="pricing-heading">Example campaign pricing</h2><dl>'
    '<div><dt>Standard price</dt><dd>USD 2,000</dd></div>'
    '<div><dt>Promotional price</dt><dd><strong>USD 1,500</strong></dd></div>'
    '</dl><p>Illustrative amounts for design review. Ask us for current pricing and availability.</p>'
    + link('contact.html', 'Discuss this assessment', ' class="button"') + '</aside></div>'
    + section("Discuss your system", text("Tell us what you need to decide and what prompted the review.")
              + link('contact.html', 'Contact Enosis', ' class="button"')),
    link('contact.html', 'Discuss this assessment', ' class="button"'),
)
write_page(
    pages["work"], "work",
    section("Examples from the public project listings", f'<ul class="work-list">{work}</ul>'
            + text("These anonymized summaries are provided for review. Corporate case publication requires approval.")
            + link(data["sources"]["projects"], "Browse the original project directory")),
)
write_page(
    pages["client-testimonials"], "work",
    section("Client reviews on Clutch", text("Browse reviews by project scope, collaboration and delivery experience.")
            + link(data["sources"]["reviews"], "Read Enosis Solutions reviews on Clutch", ' class="button"')),
)
write_page(
    pages["technical-expertise"], "work",
    section("Engineering capabilities", '<ul class="work-list">' + ''.join(
        f'<li><h3>{link("services.html#" + anchor_for(category), category)}</h3>'
        f'{text(", ".join(catalogue[category]))}</li>'
        for category in catalogue if category not in ('Quick-Start Services', 'Long-Term Engineering Partnerships')
    ) + '</ul>'),
    link('services.html', 'Explore services', ' class="button"'),
)
write_page(
    pages["engineering-approach"], "work",
    section("From discovery to support", '<ol class="industry-steps">'
            '<li><strong>Discovery</strong><p>Agree on priorities, constraints and how to measure success.</p></li>'
            '<li><strong>Design</strong><p>Review the architecture, interfaces, delivery sequence and acceptance criteria.</p></li>'
            '<li><strong>Build and verify</strong><p>Work in increments and review progress against the agreed acceptance criteria.</p></li>'
            '<li><strong>Release and support</strong><p>Plan deployment, handover and ongoing ownership.</p></li></ol>')
    + section("Ways to work together", text("Choose a focused assessment, a project or a longer-term engineering engagement.")
              + link('engagement-models.html', 'Explore engagement models')),
    link('contact.html', 'Discuss your project', ' class="button"'),
)
write_page(
    pages["contact"], "contact",
    section(office["name"], contact + link(data["sources"]["contact"], "See contact details on the corporate site")),
)

def industry_card(industry):
    label = link(industry_link(industry), industry["name"])
    return f'<li><h3 id="{anchor_for(industry["name"])}">{label}</h3>{text(industry["buyer_problem"])}</li>'


write_page(
    pages["industries"], "industries",
    section("Industries in the launch roadmap", '<ul class="work-list">' + ''.join(map(industry_card, core_industries)) + '</ul>'),
)

def industry_page(industry):
    copy = industry_copy[industry["source_id"]]
    topics = [
        ("challenges", copy["challenge_heading"]),
        ("solutions", "What you can build"),
        ("delivery", "Delivery approach"),
        ("faq", "Frequently asked questions"),
    ]
    jumps = '<nav class="industry-jumps" aria-label="On this page"><ul>' + ''.join(
        f'<li>{link("#" + anchor, title)}</li>' for anchor, title in topics
    ) + '</ul></nav>'
    challenges = '<ul class="work-list">' + ''.join(
        f'<li><h3>{escape(title)}</h3>{text(description)}</li>' for title, description in copy["challenges"]
    ) + '</ul>'
    solutions = '<ul class="work-list industry-solutions">' + ''.join(
        f'<li><h3>{escape(title)}</h3>{text(description)}</li>' for title, description in copy["solutions"]
    ) + '</ul>'
    delivery = (
        '<ol class="industry-steps">'
        '<li><strong>Discovery</strong><p>Map users, workflows and existing systems.</p></li>'
        '<li><strong>Design</strong><p>Agree on interfaces, access controls and what to test.</p></li>'
        '<li><strong>Build and verify</strong><p>Develop in stages and test against the agreed acceptance criteria.</p></li>'
        '<li><strong>Support</strong><p>Plan handover, maintenance and later improvements.</p></li></ol>'
    )
    related = '<ul class="brief-list">' + ''.join(
        f'<li>{link("services.html#" + anchor_for(category), category)}</li>' for category in copy["related"]
    ) + '</ul>'
    answers = ''.join(
        f'<details><summary>{escape(question)}</summary>{text(answer)}</details>' for question, answer in copy["faq"]
    )
    contact_action = text('Tell us about the product, workflow or integration you are planning.') + link(
        'contact.html', 'Contact Enosis', ' class="button"'
    )
    breadcrumbs = (
        '<nav class="industry-breadcrumb" aria-label="Breadcrumb"><ol><li>'
        + link('index.html', 'Home') + '</li><li>' + link('industries.html', 'Industries')
        + f'</li><li aria-current="page">{escape(industry["name"])}</li></ol></nav>'
    )
    priorities = (
        '<aside class="industry-hero-context" aria-labelledby="industry-hero-context"><h2 id="industry-hero-context">'
        'Project priorities</h2><ul>'
        + ''.join(f'<li>{escape(priority)}</li>' for priority in copy["priorities"]) + '</ul></aside>'
    )
    write_page(
        {"key": industry["slug"], "title": industry["name"], "headline": copy["headline"], "summary": copy["summary"]},
        'industries',
        jumps
        + section(topics[0][1], challenges, 'challenges')
        + section(topics[1][1], solutions, 'solutions')
        + '<div class="industry-delivery">' + section(topics[2][1], delivery, 'delivery') + '</div>'
        + section('Related engineering services', related)
        + section(topics[3][1], answers, 'faq')
        + section(copy["contact_heading"], contact_action, 'industry-contact'),
        link('#industry-contact', industry["brief"]["cta"], ' class="button"'),
        breadcrumbs,
        priorities,
    )


for industry in core_industries:
    industry_page(industry)

write_page(
    pages["insights"], "insights",
    section("Blog", text("Read short articles on modernization and quality planning.") + link("blog.html", "Browse the blog"))
    + section("Guides & Checklist", text("Prepare for discussions about modernization and release readiness.")
              + link("guides-and-checklist.html", "View the checklists"))
    + "".join(section(title, text(body), anchor_for(title)) for title, body in insight_topics.items()),
)
article_cards = ''.join(
    f'<article id="blog-topic-{index}"><p class="blog-category">{escape(article["category"])}</p>'
    f'<h3>{link(filename(article["key"]), article["title"])}</h3>{text(article["summary"])}</article>'
    for index, article in enumerate(articles)
)
blog_topics = '<nav class="industry-jumps" aria-label="Blog topics"><ul>' + ''.join(
    f'<li>{link("#blog-topic-" + str(index), article["category"])}</li>' for index, article in enumerate(articles)
) + '</ul></nav>'
write_page(pages["blog"], "insights", '<div class="blog-feed">' + blog_topics + section("Latest articles", '<div class="blog-articles">' + article_cards + '</div>') + '</div>')
for article in articles:
    write_page({**article, "headline": article["title"]}, "insights",
        section(article["category"], text(article["body"])
                + link("guides-and-checklist.html#" + article["checklist"], "Use the " + article["checklist"].replace('-', ' ')))
        + section("More engineering articles", link("blog.html", "Back to the blog")))
write_page(
    pages["guides-and-checklist"], "insights",
    section("Modernization scoping checklist", '<ul>'
            '<li>List the applications, data stores and external integrations in scope.</li>'
            '<li>Identify the workflows that need to keep running during the change.</li>'
            '<li>Record known constraints, including supported platforms and deployment windows.</li>'
            '<li>Choose a first change and agree on how to verify it.</li></ul>', 'modernization-checklist')
    + section("Release readiness checklist", '<ul>'
              '<li>Confirm acceptance criteria and identify who owns the release decision.</li>'
              '<li>Verify critical workflows and their failure paths in a representative environment.</li>'
              '<li>Review unresolved issues and rehearse rollback for the affected parts.</li>'
              '<li>Agree on what to monitor after release and who responds if something fails.</li></ul>', 'release-checklist'),
)
write_page(pages["leadership"], "leadership", section("Company overview", link("about.html", "Read about Enosis Solutions")))
engagements = "".join(
    f"<li>{escape(name)}</li>"
    for category in ("Quick-Start Services", "Long-Term Engineering Partnerships")
    for name in catalogue[category]
)
write_page(
    pages["engagement-models"], "engagement-models",
    section("Assessments and longer-term services", f'<ul class="brief-list">{engagements}</ul>'),
)
write_page(
    pages["security-compliance"], "security-compliance",
    section("Questions to discuss", text("What kind of data will the project handle? Who needs access? What security checks, policy documents, or compliance evidence will your review require?")
            + link("contact.html", "Discuss your requirements")),
)

for project in data["projects"]:
    write_page(
        {**project, "key": project["slug"], "headline": project["title"]}, "work",
        section("What the listing describes", text(project["scope"])
                + text("This review preview uses an anonymized project description.")
                + link(project["source"], "Read the source project listing"))
        + section("More project examples", link("work.html", "Back to project examples")),
    )
