"""Extract the reviewed page layouts and draft copy for the authenticated CMS preview."""

from html import escape
from html.parser import HTMLParser
import json
import sys

sys.dont_write_bytecode = True
from build_public_demo import OUT, articles, assessment, core_industries, data, filename, footer_navigation, menu, pages, read, ROOT, anchor_for


class PageLayout(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.layout = []
        self.blocks = []
        self.h1 = ""
        self.summary = ""
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        if not self.tags and tag != "main":
            return
        attrs = dict(attrs)
        inside_address = any(name == "address" for name, _ in self.tags)
        if tag == "a" and attrs.get("href", "").split("#")[0].endswith(".html"):
            path, _, fragment = attrs["href"].partition("#")
            attrs["href"] = "/api/admin/v1/site-preview/" + path[:-5] + ("#" + fragment if fragment else "")
        encoded = "".join(f' {name}="{escape(value or "", quote=True)}"' for name, value in attrs.items())
        if not inside_address:
            self.layout.append(f"<{tag}{encoded}>")
        if tag not in {"br", "img", "hr", "input", "source"}:
            self.tags.append((tag, attrs))
        if tag == "address":
            self.layout[-1] = "@@contact@@"

    def handle_endtag(self, tag):
        if not self.tags:
            return
        actual, _ = self.tags.pop()
        if actual != tag:
            raise ValueError(f"Unexpected end tag {tag}, expected {actual}")
        if tag == "address" or any(name == "address" for name, _ in self.tags):
            return
        self.layout.append(f"</{tag}>")

    def handle_data(self, value):
        if not self.tags:
            return
        tag, attrs = self.tags[-1]
        if any(name == "address" for name, _ in self.tags):
            return
        if tag == "h1":
            self.h1 += value
            self.layout.append("@@h1@@")
        elif tag == "p" and attrs.get("class") == "lede":
            self.summary += value
            self.layout.append("@@summary@@")
        elif value.strip() and not any(name in {"nav", "a"} for name, _ in self.tags):
            kind = {"h2": "heading2", "h3": "heading3", "h4": "heading4"}.get(tag, "paragraph")
            self.layout.append(f"@@block:{len(self.blocks)}@@")
            self.blocks.append({"kind": kind, "text": value.strip()})
        else:
            self.layout.append(escape(value, quote=False))


categories = read(ROOT / "data/seed/service_categories.json")
services = read(ROOT / "data/seed/services.json")
specs = {}
for key, page in pages.items():
    specs[filename(key)[:-5]] = {"collection": "page", "slug": page.get("slug", key), "kind": page.get("kind", "company"), "title": page["title"]}
for industry in core_industries:
    specs[industry["slug"]] = {"collection": "industry", "slug": industry["slug"], "title": industry["name"]}
for project in data["projects"]:
    specs[project["slug"]] = {"collection": "case_study", "slug": project["slug"], "title": project["title"], "sourceUrl": project["source"]}
specs[assessment["slug"]] = {"collection": "service", "slug": assessment["slug"], "title": assessment["name"]}
for article in articles:
    specs[article["key"]] = {"collection": "article", "slug": article["key"], "title": article["title"], "category": article["category"]}

for key, spec in specs.items():
    html = (OUT / f"{key}.html").read_text(encoding="utf-8")
    if key == "services":
        html = html.split('<div class="wrap"><section class="band">', 1)[0] + '<div class="wrap"><section class="band"><h2>Service catalogue</h2><span class="cms-catalogue"></span></section></div></main>'
    if key == "blog":
        html = html.split('<div class="wrap"><div class="blog-feed">', 1)[0] + '<div class="wrap"><div class="blog-feed"><span class="cms-blog"></span></div></div></main>'
    parsed = PageLayout(html)
    if len(parsed.blocks) > 40:
        raise ValueError(f"{key} exceeds the supported rich-text block count: {len(parsed.blocks)}")
    spec.update(h1=parsed.h1, summary=parsed.summary, blocks=parsed.blocks, layout="".join(parsed.layout))

manifest = {
    "pages": specs,
    "menus": {"header": menu, "footer": footer_navigation},
    "categories": [{"label": row["name"], "slug": row["slug"], "anchor": anchor_for(row["name"]),
                    "services": [{"label": service["name"], "slug": service["slug"]} for service in services if service["category"] == row["name"]]}
                   for row in categories],
    "settings": {"organization": {"displayName": "Enosis Solutions"}, "contacts": {"email": data["office"]["email"], "phone": data["office"]["phone"], "address": "\n".join(data["office"]["address"])}, "social": data["social"]},
    "sources": data["sources"],
}
(OUT / "cms-preview.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Ship layout structure only to the public application. Text is supplied by published snapshots.
layouts = {key: {"collection": spec["collection"], "slug": spec["slug"], "layout": spec["layout"],
                 "kinds": [block["kind"] for block in spec["blocks"]]} for key, spec in specs.items()}
(OUT / "public-layouts.json").write_text(json.dumps(layouts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
