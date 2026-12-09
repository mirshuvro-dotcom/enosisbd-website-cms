"""Static checks for the service-template prototypes (SEO / AEO / AIO / a11y / token rules).
Usage: python3 -I scripts/design/check_prototypes.py   (exit 1 on any failure)"""
import json, pathlib, re, sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[2]
D = ROOT / "design/prototypes/service-templates"
PAGES = ["service-standard", "service-technical", "service-conversion"]
fails: list[str] = []


def fail(page, msg):
    fails.append(f"{page}: {msg}")


class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.h = []; s.tags = []; s.text = []; s.skip = 0; s.imgs = []; s.ids = []; s.ld = ""; s.in_ld = False
        s.cur_h = None; s.tables = []; s.details = 0; s.landmarks = set(); s.meta = {}; s.title = ""; s.in_title = False; s.th = []
    def handle_starttag(s, t, a):
        a = dict(a); s.tags.append(t)
        if a.get("id"): s.ids.append(a["id"])
        if t in ("h1", "h2", "h3"): s.cur_h = [t, ""]
        if t == "img": s.imgs.append(a)
        if t == "script":
            s.in_ld = a.get("type") == "application/ld+json"; s.skip += 1
            if not s.in_ld: s.tags.append("SCRIPT_RUNTIME")
        if t in ("main", "nav", "header", "footer"): s.landmarks.add(t)
        if t == "meta": s.meta[a.get("name") or a.get("property")] = a.get("content")
        if t == "link" and a.get("rel") == "canonical": s.meta["canonical"] = a.get("href")
        if t == "title": s.in_title = True
        if t == "th": s.th.append(a.get("scope"))
        if t == "details": s.details += 1
        if "style" in a: s.tags.append("INLINE_STYLE")
    def handle_endtag(s, t):
        if t == "script": s.skip -= 1; s.in_ld = False
        if t in ("h1", "h2", "h3") and s.cur_h: s.h.append(s.cur_h); s.cur_h = None
        if t == "title": s.in_title = False
    def handle_data(s, d):
        if s.in_ld: s.ld += d
        elif s.in_title: s.title += d
        elif not s.skip:
            s.text.append(d)
            if s.cur_h: s.cur_h[1] += d


def strings(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k.startswith("@") or k in ("url", "item", "position", "serviceType"): continue
            yield from strings(v)
    elif isinstance(o, list):
        for v in o: yield from strings(v)
    elif isinstance(o, str): yield o


norm = lambda x: re.sub(r"\s+", " ", x).strip()
for pg in PAGES:
    raw = (D / f"{pg}.html").read_text(encoding="utf-8"); p = P(); p.feed(raw); vis = norm(" ".join(p.text))
    h1 = [h for h in p.h if h[0] == "h1"]
    if len(h1) != 1: fail(pg, f"expected 1 h1, found {len(h1)}")
    if "<html lang=" not in raw: fail(pg, "missing html lang")
    for l in ("main", "nav", "header", "footer"):
        if l not in p.landmarks: fail(pg, f"missing <{l}>")
    if 'class="skip"' not in raw: fail(pg, "missing skip link")
    if "SCRIPT_RUNTIME" in p.tags: fail(pg, "runtime script present (prototypes are no-JS)")
    if "INLINE_STYLE" in p.tags: fail(pg, "inline style attribute")
    if len(p.ids) != len(set(p.ids)): fail(pg, "duplicate ids")
    if not 10 <= len(p.title) <= 65: fail(pg, f"title length {len(p.title)}")
    desc = p.meta.get("description") or ""
    if not 70 <= len(desc) <= 400: fail(pg, f"description length {len(desc)}")
    if not (p.meta.get("canonical") or "").startswith("https://enosisbd.com/"): fail(pg, "canonical missing/odd")
    if "noindex" not in (p.meta.get("robots") or ""): fail(pg, "prototype must be noindex")
    for img in p.imgs:
        if "alt" not in img: fail(pg, "img without alt")
    # answer-first summary 40-70 words, equal to meta description and JSON-LD
    m = re.search(r'<span class="label" id="short-h">In short</span><p>(.*?)</p>', raw, re.S)
    if not m: fail(pg, "no direct summary")
    else:
        import html as H
        s = H.unescape(m.group(1)); n = len(s.split())
        if not 40 <= n <= 70: fail(pg, f"direct summary is {n} words (40-70)")
        if s != desc: fail(pg, "meta description != direct summary")
    # headings order
    lv = [int(h[0][1]) for h in p.h]
    if any(b - a > 1 for a, b in zip(lv, lv[1:])): fail(pg, "heading level skipped")
    # FAQ answers present in raw html
    faq = len(re.findall(r"<details><summary>", raw))
    if faq < 3: fail(pg, f"only {faq} FAQ items")
    if 'role="region"' in raw and 'tabindex="0"' not in raw: fail(pg, "scroll region not focusable")
    if "<table" in raw and not all(s in ("col", "row") for s in p.th): fail(pg, "th without scope")
    # JSON-LD
    try: ld = json.loads(p.ld)
    except Exception as ex: fail(pg, f"JSON-LD invalid: {ex}"); continue
    types = {n["@type"] for n in ld["@graph"]}
    need = {"Organization", "WebSite", "WebPage", "BreadcrumbList", "Service", "FAQPage"}
    if not need <= types: fail(pg, f"JSON-LD missing {need - types}")
    for s in strings(ld):
        if norm(s) not in vis: fail(pg, f"JSON-LD text not visible on page: {s[:60]!r}")
    ids = {n["@id"] for n in ld["@graph"]}
    for n in ld["@graph"]:
        for v in n.values():
            if isinstance(v, dict) and set(v) == {"@id"} and v["@id"] not in ids: fail(pg, f"dangling @id {v['@id']}")
    if len(re.findall(r'class="btn btn--(?:accent|primary)"', raw.split('<main')[1].split('</main>')[0])) and pg == "service-conversion":
        ctas = set(re.findall(r'<a class="btn btn--accent" href="([^"]+)"', raw))
        if ctas != {"#enquiry"}: fail(pg, f"conversion page must have a single CTA target, got {ctas}")
    if re.search(r"[£$€]\s?\d|\b\d+\s?(weeks?|days?|months?)\b", vis): fail(pg, "price/duration text without approval")

# CSS rules: tokens only
css = (D / "assets/site.css").read_text()
body = re.sub(r"@font-face\{[^}]*\}", "", css)
if re.search(r"#[0-9a-fA-F]{3,8}\b", body): fail("site.css", "hex literal")
if re.search(r"\d\s?px\b", body): fail("site.css", "px literal")
tok = json.loads((ROOT / "packages/tokens/tokens.json").read_text())["breakpoint"]
want = {f"{int(tok[k][:-2]) / 16:g}em" for k in ("md", "lg")}
got = set(re.findall(r"min-width:([\d.]+em)", css))
if not got <= want: fail("site.css", f"media query breakpoints {got - want} not in tokens {want}")
for v in set(re.findall(r"var\(--([a-z0-9-]+)", css)):
    if f"--{v}:" not in (ROOT / "packages/tokens/tokens.css").read_text(): fail("site.css", f"unknown token --{v}")
for f in (D / "assets/fonts").glob("*.woff2"):
    if not (D / "assets/fonts").glob("LICENSE*"): fail("fonts", "licence missing")

print("\n".join(fails) if fails else "prototype checks passed")
sys.exit(1 if fails else 0)
