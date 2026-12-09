# Service page templates — design prototypes

Static, no-JS review artifacts for the three **provisional** service templates (Standard, Technical, Conversion; FND-01 — the template source file was empty, structures follow `docs/phase-0/05` §4). Not `apps/web`, not production code.

## View
Open `index.html` in a browser (checkout needed: styles load `packages/tokens/tokens.css`). Regenerate with:
```bash
python3 -I scripts/design/build_tokens_css.py
python3 -I scripts/design/build_service_prototypes.py
python3 -I scripts/design/check_prototypes.py
```

## Status — read before reviewing
* **Look is a proposal.** Brand colours (red `#EA2C33`, navy `#0C0E32`, plum `#5B1028`) and the logo/favicon in `assets/brand/` were collected from the live enosisbd.com (logo is white-on-transparent, so it sits on the navy header). Rounded shapes/soft shadows were inspired by the sibling Enosis Outsourcing site, but the owner confirmed designs need not mirror it and may be improved. Tokens in `packages/tokens/tokens.json` await design-lead sign-off (DES-01/FND-04); official brand assets (FND-04) may still replace these.
* **Copy is illustrative**: names/slugs/categories come from `data/seed`; all narrative text is placeholder for layout review. No clients, metrics, prices, durations or credentials. Pages are `noindex, nofollow`.
* Internal hrefs to non-prototype pages are provisional root-relative routes (FND-03 route lock open). The enquiry form does not submit; consent wording is pending the privacy owner (D-05).
* WCAG 2.2 AA is a target. Checked: token contrast pairs, static rules below, no horizontal overflow at 320/375/768/1024/1440 in Chromium. **Not yet run:** axe/screen-reader, real-device, Lighthouse.

## SEO / AEO / AIO mapping
| Requirement | Where |
|---|---|
| SEO: one H1, question-style H2s, title ≤65, description = summary, canonical, OG/Twitter, breadcrumbs | every page head/body; `check_prototypes.py` |
| AEO-01 answer-first summary 40–70 words | "In short" block directly under the hero |
| AEO-02 server-rendered content, `<details>` FAQ with answers in HTML, accessible tables (caption, `th scope`, focusable scroll region) | FAQ + tables |
| AIO-02 consistent entity names | one `Enosis Solutions` / service name everywhere |
| AIO-03 JSON-LD only from visible facts | `@graph` Organization, WebSite, WebPage, BreadcrumbList, Service, FAQPage built from the same values as the HTML; checker asserts every string is visible |
| Performance | no JS, 3 font preloads, `font-display: swap`, system fallbacks |

## Template differences
Standard: summary + at-a-glance, problems, scope, deliverables, capabilities, approach, related, FAQ. Technical: adds sticky "On this page" rail (collapsible on mobile), technology table, comparison table. Conversion: who it's for, deliverables, scope boundaries, offer (bundled OFR-01), one CTA target (`#enquiry`), form, sticky mobile CTA.

## Review checklist (design lead)
Palette/shape sign-off · pill vs. rounded rectangle for primary CTA · sticky-CTA behaviour · TOC placement · whether the centred hero stays for the production site.
