"""Run the DSN-01 browser checks with the existing Python Playwright and Chromium installation."""

import json
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
CONCEPTS = ROOT / "design/prototypes/phase-2"
AXE = ROOT / "apps/cms/node_modules/axe-core/axe.min.js"
DEMO = CONCEPTS.parent / "public-demo"
PROJECT_SOURCE = json.loads((DEMO / "content.json").read_text(encoding="utf-8"))["projects"][0]["source"]
WIDTHS = (320, 375, 768, 1024, 1440)
PAGES = ("index", "quickstart", "technical", "engagement", "category", "industry", "case", "components")
AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]


def check_page(page, name, width):
    page.goto((CONCEPTS / f"{name}.html").as_uri())
    page.evaluate("document.fonts.ready")
    context = (name, width)
    assert page.locator("h1").count() == 1, context
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), context
    assert page.locator('meta[name="robots"]').get_attribute("content") == "noindex, nofollow", context
    assert page.locator("script").count() == 0, context
    assert page.locator(".wordmark img").evaluate("image => image.complete && image.naturalWidth > 0"), context

    links = page.locator("a[href]").evaluate_all("links => links.map(link => link.getAttribute('href'))")
    for link in links:
        if link.startswith("#"):
            assert page.locator(link).count() == 1, (context, link)
        elif link == "../public-demo/index.html":
            assert (DEMO / "index.html").is_file(), context
        elif link == PROJECT_SOURCE:
            assert name == "case", context
        else:
            assert link in {f"{name}.html" for name in PAGES}, (context, link)
            assert (CONCEPTS / link).is_file(), (context, link)

    page.keyboard.press("Tab")
    assert page.locator(":focus").inner_text() == "Skip to main content", context
    page.keyboard.press("Enter")
    assert page.locator(":focus").get_attribute("id") == "main", context
    if name == "components":
        page.locator("summary").focus()
        page.keyboard.press("Enter")
        assert page.locator("details[open]").count() == 1, context

    page.add_script_tag(path=str(AXE))
    violations = page.evaluate(
        "async tags => (await axe.run({runOnly: {type: 'tag', values: tags}})).violations.map(v => v.id)",
        AXE_TAGS,
    )
    assert not violations, (context, violations)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    try:
        for width in WIDTHS:
            page = browser.new_page(viewport={"width": width, "height": 960})
            for name in PAGES:
                check_page(page, name, width)
            page.close()
            print(f"{width}: {len(PAGES)} pages passed axe, keyboard and overflow checks", flush=True)
    finally:
        browser.close()
