# 07 · Design system, reusable components, responsive layouts, UX standards (DES-01)

> **Update 2026-12-09 (owner decision):** the visual direction now follows the sibling Enosis Outsourcing site — Outfit/Poppins, blue `#24339B` + red `#AC000A` family, pill buttons, rounded containers, soft shadows, light blue wash. This supersedes the palette/fonts/shape defaults and the anti-default items about gradients, rounded cards and centred hero below (kept as readability/a11y guidance only). Still a PROPOSAL pending design-lead sign-off (DES-01/FND-04); logo and imagery are not copied. Prototypes: `design/prototypes/service-templates/`.

> **Everything visual here is a proposal for the design lead to approve.** Brand assets were not supplied and the live site was not reachable from the build environment, so colours and fonts are placeholders chosen for a coherent direction and tested for contrast (`scripts/phase0/check_tokens.py`, 18/18 pass). Nothing is coded into templates until Gate G3 (approved wireframes + hi-fi desktop/mobile + component sheet).

## 1. Direction: "engineering journal"
An editorial, product-engineering tone: warm paper background, near-black ink, **one** restrained accent (burnt orange `#B23A0A`) used for actions and key emphasis, a deep teal for inline links, a dark "night" band used sparingly for contrast sections. Hierarchy comes from **type, rules (hairlines), whitespace and a strict 12-column grid** — not from cards, gradients or shadows.

| Design area | Rule |
|---|---|
| Type | Display: *Newsreader* (serif, headings); Body: *IBM Plex Sans*; Mono: *IBM Plex Mono* for technical specifics. All OFL, **self-hosted**, `font-display: swap`, subset, ≤3 files preloaded. Scale 0.875→3.75 rem fluid (clamp). Measure 62–72 ch. |
| Colour | Tokens only (`packages/tokens/tokens.json`). Accent never as large flat fills behind long text. Dark band: `night` + `accent-on-night`. |
| Layout | 12-col grid, 1280 px max, reading column 68 ch. Asymmetric, left-aligned compositions; sections separated by hairline rules and generous vertical rhythm (`space-8/9`), not boxed cards. |
| Shape | 0–4 px radius; no pill buttons except filter chips; no glass/blur; elevation ≈ none. |
| Imagery | Real project/team photography and annotated diagrams/screens; **no stock blobs, abstract gradients, 3D-render people or AI-art heroes.** Diagrams are SVG with text alternatives. |
| Icons | Sparse, one stroke family, functional only (arrows, external, download). **No icon-above-title feature grids.** |
| Motion | Opacity/translate ≤200 ms for disclosure & menu; none otherwise; fully off under `prefers-reduced-motion`. |
| Voice (UX writing) | Buyer-oriented short labels ("Services", "Our Work"), verbs on CTAs ("Discuss your project"), plain language; no superlatives without proof. |

### Anti-"default AI interface" checklist (reviewed per template)
☐ no purple/blue gradient ☐ no uniform rounded-card grid as the primary pattern ☐ no glassmorphism ☐ no repeated icon-feature grid ☐ no centered-everything hero with two buttons ☐ no emoji bullets ☐ no stock illustration blobs ☐ no Tailwind/shadcn defaults visible ☐ a distinctive structure per template that a designer can defend.

## 2. Component catalogue (maps 1:1 to the section registry + primitives)

**Primitives** (`packages/ui/primitives`): `Button` (primary / secondary / text; 44 px target; loading/disabled), `Link` (entity-ref aware, external indicator), `Heading`, `RichText`, `Image` (reserved ratio, AVIF/WebP, `sizes`, lazy below fold), `Table`, `Disclosure` (native `<details>` first), `Field`/`Input`/`Select`/`Checkbox`/`ErrorSummary` (programmatic labels, error association, live region), `Breadcrumb`, `Tag`, `Rule`, `VisuallyHidden`, `SkipLink`.
**Shell**: `SiteHeader` (desktop mega-menu from nav snapshot; mobile disclosure; keyboard & touch; empty-dropdown suppression), `SiteFooter`, `Notice`, `CookieBanner` (consent UI, non-obstructive, 3 categories), `StickyCta` (mobile, never covers focus).
**Sections**: one React component per registry type × variant. Every component ships: empty/missing-image/long-text/max-items states, Storybook-free **fixture pages** (`/__fixtures/<type>` in dev only) used by Playwright.
Required states for each: default · hover · `:focus-visible` (2 px focus token + 2 px offset) · active · disabled · loading · error · empty (suppressed) .

## 3. Responsive layouts
Breakpoints 320 / 375 / 768 / 1024 / 1440 (test matrix, Spec §11). Mobile-first. Rules: no page-level horizontal overflow (Playwright asserts `scrollWidth ≤ innerWidth` on every fixture and template at every breakpoint); tables → horizontal scroll *inside* a labelled region with sticky first column, or stacked definition lists; two-column section layouts collapse at `md`; hero media follows copy on mobile; sticky TOC only ≥ `lg`; menus: ≥`lg` mega-menu, <`lg` full-screen disclosure with focus trap & `Esc`.

## 4. UX standards
* One visible primary CTA per viewport; consistent label ("Discuss your project") with the form always one step away; no modal popups on load; cookie banner never covers primary content or focus.
* Predictable hierarchy: H1 → H2 sections → H3 items; skip link; landmarks (`header/nav/main/footer`); breadcrumbs on all depth ≥2.
* Progressive disclosure (FAQ, long lists) but **answer text is in the HTML** (no JS needed, AEO-02).
* Forms: visible labels, inline + summary errors, no placeholder-as-label, `autocomplete` tokens, honest success/failure states ("received" not "sent to CRM"), consent notice linked.
* Content-length stress: titles 2× longest seen, 0 images, max items; "no empty headings/blank cards" is a test.

## 5. Accessibility (WCAG 2.2 AA is a verification **target**, not a claim)
Keyboard operability, visible focus, 2.4.11 *Focus Not Obscured* (sticky elements), 2.5.8 target size (44 px), 3.3.8 accessible authentication (admin login supports password managers/passkeys), contrast per tokens, reduced motion, captions/transcripts for media, no auto-playing media, language attribute, accessible names for icon-only controls. Evidence per release: axe (CI), keyboard walkthrough, NVDA+Firefox / VoiceOver+Safari pass on 3 templates, recorded in `docs/a11y/<release>.md`.

## 6. Design process gates
G3a wireframes (service S/T/C, industry, case, article, home, hub, contact) → G3b hi-fi desktop + mobile of **3 representative pages** (one per service template + industry + case) using **real content** → G3c component sheet from tokens → G3d code spike compared with screenshots (visual diff budget ≤0.1 %) → design-lead approval. Visual regression baselines are then locked in CI.

The [DSN-01 review index](../../design/prototypes/phase-2/index.html) follows the provisional A/B/C/D presets in doc 05 §4. It includes page sequences, six responsive concepts and a component sheet. Product and design still need to sign off on the presets, brand and layouts. Approved reference links and the visual baseline are pending.
