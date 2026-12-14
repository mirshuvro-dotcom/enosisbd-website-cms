# Enosis Solutions homepage implementation

## Review locally

- [Homepage draft preview](http://localhost:3001/api/admin/v1/site-preview/index) uses the existing CMS session. Select **Edit in CMS** to edit the saved Home record.
- [Public homepage](http://localhost:3000/) reads a published snapshot from the CMS. The local Home and About drafts still require the publishing workflow before their public paths return 200.
- [Publishing controls](http://localhost:3001/admin/publish) use the existing Publisher capabilities. The [editor handbook](editor-handbook.md) covers the controls and audit reasons.

## Implementation

The redesign uses a deep navy hero, alternating white and near-white sections, dark text and the Enosis red action color. The hero pairs a software system illustration with the primary contact action and an outlined secondary work link. Editorial links inside the page use a quieter treatment. The inset navy conversion panel is followed by a charcoal footer with the dark-surface Enosis wordmark and a bottom-right row of LinkedIn and Facebook icons supplied by Site Settings. The three original footer shortcuts were disabled in the local CMS and removed from the demo importer. Back to top floats independently at the lower right after the first screen, uses a labelled pill on wide screens and an accessible red arrow circle on phones, and remains available in the footer when JavaScript is disabled. On narrow screens the reading order stays linear. The shared sticky header, menus, footer, tokens and self-hosted fonts remain part of the rendering path.

| Area | Implementation |
| --- | --- |
| CMS | `data/seed/homepage-redesign.json` and `apps/cms/src/import/homepage.ts` add a draft revision using 13 existing sections. The section composer controls content, headings, order, visibility and entity references for the main calls to action. There are no database migrations. |
| Rendering and design | `packages/ui/src/homepage.ts`, `packages/ui/src/index.ts` and `design/prototypes/public-demo/demo.css` share the redesigned homepage between the HTML draft and public renderers. Existing layouts use the shared shell. The hero follows the owner's approved reference image; its illustration is cropped from that image (`homepage-assets/hero-engineering.webp`, 724 and 480 px wide). The AI illustration comes from the original redesign kit. |
| Published data | The public Next.js renderer consumes current page snapshots and the published site shell. It filters header, footer, Quick-Start and related links against current destinations. The publish screen can release navigation and settings, withdraw pages and restore the last published revision after revalidation. |
| Search and conversion | The homepage renders one H1, headings and answers in HTML, CMS title and description, canonical and Open Graph tags, and WebPage, WebSite and Organization JSON-LD. It uses the published contact target or public email where available. Local indexing stays disabled. |

`AGENTS.md`, `CLAUDE.md`, the redesign kit, and the follow-up section-by-section content plan informed this work. The Enosis Outsourcing homepage served as a palette reference. The fourteen supplied PNGs are displayed in the design review as labelled concept illustrations for case, industry and article cards. The preview uses 480- and 960-pixel WebP derivatives. Use approved CMS media with each confirmed record. Use an authentic approved office or team photo if one becomes available for About.

## Hero visual treatment

The hero matches the owner's reference image. The navy is the `night` token turned to the reference's bluer hue (OKLCH 258–268°) with CSS relative colour syntax, and the glow is derived from `plum`. The rules live in `demo.css`, and `tokens.json` is unchanged. Browsers without relative colour syntax get the plain `night` and `plum` tokens. The illustration is a decorative `img` (`alt=""`) with `srcset`, intrinsic dimensions and `fetchpriority="high"`; a CSS mask feathers its edges into the background, and from 64em it extends into the margin beyond the content column.

Header (shared by every page, markup in `packages/ui/src/index.ts`, behaviour in `navigation.js`):

- **Below 64em:** a compact, sticky white header in one row: hamburger with a small "Menu" label, the light-background logo and the "Let's Talk" action (taken from the CMS utility menu). Safe-area insets are respected (`viewport-fit=cover`). The menu opens as a slide-out drawer that restyles the same CMS navigation list: top-level items and service categories are exclusive accordions, there is a close button, Escape and backdrop close it, focus is moved in and restored, the rest of the page is `inert`, and background scrolling is locked. Without JavaScript the list is shown inline instead (`noscript` rule). The two-panel Services dropdown now starts at 64em.
- **64em and wider:** pages keep the dark bar. On the homepage the bar is a floating white bar over the hero background (16 px from the top, about 68 px high, 12 px radius, aligned with the hero content). The header takes no layout height there; the hero adds the matching top clearance.
- Logos: the homepage masthead and every compact header use `enosis-logo-light.svg` (dark artwork for white backgrounds). Inner pages choose between the two with `<picture>`, so only one file is fetched.

| Width | Layout |
| --- | --- |
| Below 48em | Centred, content-height hero: eyebrow, H1, description, full-width actions, then the illustration (at most 300 px, 78% of the content width). |
| 48em to 64em | Two columns (11:9), left aligned. Actions fill the text column. |
| 64em and wider | Two columns (11:9, about 55 / 45). The H1 scales up to `--step-5`; the illustration is capped at 31.5rem (about 20% smaller than before), centred against the text, with its glow lightly reduced. Hero height is about 670 px. |

This treatment departs from doc 07 §1, which rules out gradients, glow effects and AI-generated hero art. It needs design-lead approval at G3, along with whether the derived navy should become a token. The illustration source is 724 px wide, so it renders slightly soft on high-density desktop screens. Replace it with a higher-resolution export of the same artwork when one is available.

## Sixteen-section design review

The local CMS preview uses the existing draft where content is available. The design review supplements empty publication-dependent sections. The supplement does not generate a public snapshot, and the published renderer cannot include it.

| # | Section | Representation |
| --- | --- | --- |
| 1 | Hero | Deep navy with a crimson corner glow and a faint arc, the reference's isometric engineering illustration feathered into the background, and pill Contact and Our Work actions with chevrons. |
| 2 | Trust and credibility | White background with dark figures and red rules. The four figures come from the Enosis Solutions homepage. Each counts up once when visible, with final values shown immediately for reduced motion. |
| 3 | About | A solid white panel surrounded by a pale dotted section background. The heading sits beside the CMS overview and About link on wide screens. Mobile stacks the heading and copy. The layout follows the brief's text-only option pending an approved Enosis team or office photo. |
| 4 | Business challenges | The How We Help label and heading align with the left edge of six CMS challenge and response cards. A navy contact panel follows when the contact page is available. |
| 5 | Services | An Our Services label introduces the heading and CMS capability cards. The grid adapts from one to three columns, with engineering partnerships featured in a full-width row. The services link sits beside the heading on wide screens and beneath it on mobile. |
| 6 | Featured work | Three supplied concept illustrations and a link to the public project portfolio. |
| 7 | AI-enabled engineering | CMS principles and outlined Engineering Approach link beside a responsive navy workflow panel. The panel uses the requested tagline and illustrates Assist, Verify and Release with human oversight throughout. |
| 8 | Industries | Eight illustrated themes, a link to the industry hub and links to matching CMS pages where available. |
| 9 | Quick-start | A full-width pale section with six responsive service cards, each with an outline icon, buyer-focused copy, a deliverable and a service link. An outlined catalogue button sits by the heading, and the conversion band links to Contact. The optional Quick Start Cards field on the Home offering section controls this content. Existing drafts with only bullets use the supplied mockup copy in the CMS preview until editors save the card fields. Public cards use saved copy and published service destinations. |
| 10 | Engagement models | Four engagement models and a link for comparison. |
| 11 | Why Enosis | Engineering decisions, lifecycle support and continuity. |
| 12 | Process | Six numbered stages in HTML. |
| 13 | Client reviews and recognition | Rating linked to Clutch. Quotes, client logos and award artwork await approval. |
| 14 | Insights | Three illustrated article and guide concepts and a Blog link. |
| 15 | FAQ | A continuous pale background runs behind the Common Questions heading and inset card accordion. The first question is open initially, and all questions use native keyboard-accessible disclosures. Publishing requires the nominated reviewer and the CMS FAQ limits. |
| 16 | Final conversion | Inset navy panel with the CMS project action, an outlined Email Us link from Site Settings and a decorative engineering motif on wide screens. |

## Verification

- The public production build completed. Automated publishing tests passed against a disposable PostgreSQL database, including withdrawal, restoration, Publisher authorization and stale snapshot protection.
- The authenticated CMS renderer returned all 26 imported demo pages. The actual homepage opened in the side tab and its primary action opened the CMS Contact page. Anonymous requests to the draft preview were redirected to sign-in.
- Chromium checked widths of 320, 375, 390, 768, 1024 and 1440 CSS pixels using CMS-rendered HTML and the live preview assets. Checks covered section backgrounds, one H1, asset loading, horizontal overflow, skip-link focus and menu dismissal. Axe reported zero violations for the tested rules on those views. Desktop and mobile screenshots accompany the implementation handoff.
- The 16-section revision was reviewed against Impeccable’s critique and polish guides. Impeccable engine 0.1.42 reported no layout findings for the homepage renderer and styles. The side tab uses a loopback design preview built from project fixtures. The **Open editable CMS preview** link retains normal CMS authentication.
- The npm advisory audit reported no known vulnerabilities. The OpenAPI YAML parsed with the new endpoints. Field Core Web Vitals, full screen-reader coverage and a production crawl remain release checks.

## Publication dependencies

- The review uses the [Clutch profile](https://clutch.co/profile/enosis-solutions) as the source for the rated evidence and the [Enosis project portfolio](https://enosisoutsourcing.com/profile/enosis-solutions/projects) for public project examples. Publication of trust statistics, customer logos, quotes and awards requires approved evidence and usage. Featured work, industry and insights blocks need approved CMS records. The FAQ needs reviewed answers and the required reviewer information.
- The primary draft link opens the CMS Contact preview and the secondary opens the Case Studies preview. Public links depend on the corresponding published records. The closing action uses Contact. Form intake, booking and analytics depend on approved consent and integration decisions. The draft makes no response-time or delivery promise.
- Production indexing, sitemap presentation, route and redirect inventory, design approval, and end-to-end launch checks remain open in the [Phase 2 release record](release-readiness.md). No production deployment or local publication was performed.
