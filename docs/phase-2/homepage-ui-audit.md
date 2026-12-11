# Enosis Solutions homepage UI and UX audit

Scope covers the header, all 16 homepage sections, and the footer. The baseline was the rendered local homepage design review at `http://127.0.0.1:3032/`. It uses the shared CMS and public renderer with local seed content and explicitly labelled editorial review supplements. The authenticated CMS endpoint redirected the audit client to sign-in, and the public home route returned 404. A published snapshot with all 16 sections could not be audited end to end.

## Priorities

P1 means a release-relevant accessibility or functional problem. P2 means a usability, responsiveness, or system consistency issue. P3 means targeted polish or editorial follow-through.

| Area | Priority | Baseline finding | Improvement |
| --- | --- | --- | --- |
| Header | P2 | The review toolbar is outside a landmark. At 390px, font loading wraps its inline content and shifts the page after first paint. | Preserve the approved header, give the review toolbar a named landmark and stack its contents from first paint on phones. Verify desktop dropdowns, mobile drawer, Escape and focus return. |
| 1. Hero | Preserve | The dark artwork and two actions establish the page hierarchy. The shift seen at 390px originates in review chrome above the hero. | Keep the approved art, typography, responsive layout and CTA hierarchy. Verify startup stability and the existing responsive image. |
| 2. Trust | Preserve | Four figures read clearly as a separate white band. Count-up is decorative. | Keep the compact two-by-two mobile layout and verify reduced motion and server-rendered final values. |
| 3. About | P3 | The dotted surround and solid white panel work well. The headline can split the hyphenated phrase at narrow widths. | Preserve the surround, use natural headline wrapping on phones, and keep the CMS link prominent. |
| 4. Challenges | P2 | The brand-red button repeats the hero and final contact action before visitors reach services. | Keep the challenge cards and use the shared secondary action for this optional route. |
| 5. Services | P1 | Axe flags all seven card links because the accessible name omits visible linked copy. | Link the visible service title, keep the whole card clickable, and preserve visible focus and the approved catalogue-button placement. |
| 6. Work | P3 | The three illustrated project concepts are explicitly labelled as editorial preview content. | Keep the image-led triptych and its distinction from published case studies. Tune mobile spacing through the shared section rhythm. |
| 7. AI delivery | P2 | The presentation-style illustration repeats the principles and its embedded small text scales poorly on phones. | Use a two-column feature with the CMS principles and an outlined link alongside a responsive navy workflow diagram. |
| 8. Industries | P2 | Eight image-led vertically stacked cards make the 390px section over 3,000px tall in the baseline. | Use compact thumbnail rows on phones while retaining the image grid and existing URLs on wider screens. |
| 9. Quick-start | P2 | The linked assessment title has an approximately 25px-high hit area. The list repeats the preceding grid pattern. | Use compact directory rows with full-width link targets and keep unpublished destinations suppressed. |
| 10. Engagement | P2 | Four models use a three-column grid, leaving an orphan on desktop. The CMS best-fit field is omitted. | Use a balanced two-column comparison and render the optional best-fit line from CMS data. |
| 11. Why Enosis | P2 | A third consecutive card grid weakens differentiation. | Treat the principles as short editorial rows beside the heading on wide screens. |
| 12. Process | P2 | The browser list markers sit close to the heading text and the steps read like a card directory. | Give sequence markers a dedicated place in an ordered layout and retain vertical order on phones. |
| 13. Recognition | P3 | The single rating and source occupy a loose full-width band. Evidence still requires editorial approval. | Compact the review treatment and keep the source and editorial status visible. |
| 14. Insights | P3 | The preview repeats the Work layout even though these are editorial topics. | Use the compact media-list treatment on phones and retain three editorial cards on desktop. |
| 15. FAQ | P2 | Native disclosures work, but questions and answers span the full desktop content area, and FAQ spacing is duplicated in CSS. | Keep native disclosures, cap the reading width and consolidate the shared disclosure spacing. |
| 16. Final contact | Preserve | The tinted section and primary action clearly signal the end of the page. | Preserve the primary action, email fallback and separate footer surface. Verify stacking and destinations. |
| Footer | P2 | At 320px the existing four groups become a single long column. | Use two labelled columns on phones where headings and links wrap, keeping the existing touch targets and CMS link order. |

## Shared design changes

- Use the existing Outfit and Poppins scales, palette and spacing tokens. Preserve the white and near-white bands, approved navy hero, and brand-red conversion actions.
- Share one outlined action style for section navigation and optional contact routes. Use editorial links for supporting actions and keep hover and keyboard focus visible.
- Use media cards for illustrated work, compact media lists for denser content on phones, ruled lists for principles and assessment directories, and numbers only for steps that have a sequence.
- Keep generated markup semantic and server-rendered. Use existing CMS blocks, resources and published visibility filters. Keep review-only illustrations, claims and notes out of published snapshots.

## Results

| Impeccable review dimension | Baseline | After | Evidence |
| --- | ---: | ---: | --- |
| Accessibility | 2/4 | 3/4 | Seven service-card name mismatches and the unlabelled preview toolbar cleared. Axe returned zero violations across the tested WCAG tags and best-practice rules. |
| Performance | 3/4 | 3/4 | The startup shift at 390px fell from 0.207 to 0.002 after giving the preview toolbar a stable mobile layout. Browser lab results only. |
| Theming | 3/4 | 4/4 | Shared tokens and outlined action styling, with the existing hero and brand colours preserved. |
| Responsive design | 3/4 | 4/4 | All eight requested widths passed the overflow, clipping and image-load checks. Mobile Industries fell from 3,105px to about 1,560px at 390px. |
| Implementation integrity | 2/4 | 3/4 | Shared renderer and stylesheet, CMS content and destinations preserved, and no new dependency or token. Published route and evidence approvals remain open. |
| **Total** | **13/20** | **17/20** | Review scores describe the local implementation. |

- Impeccable 0.1.42 returned no layout findings on the changed source and the live Chromium inspection over CDP. Its design rubric and visual review identified issues outside the automatic detector's scope.
- Chromium covered 1920, 1440, 1280, 1024, 768, 430, 390 and 320 CSS px. Each render included the header, all 16 sections and the footer. Desktop and mobile captures were inspected visually. Synthesized touch exercised the mobile drawer, and keyboard checks covered dropdowns, Escape and FAQ disclosures.
- Local LCP samples ranged from approximately 0.10 to 0.36 seconds, and CLS from 0.002 to 0.032. These loopback measurements do not establish field Core Web Vitals or INP. Screen-reader and physical-device checks were outside this pass.
- The AI workflow uses responsive HTML with the requested tagline and Assist, Verify and Release stages. The introduction is the first CMS principle's explanation presented once. The original principle titles, remaining descriptions, link resolution and section presence still come from the existing renderer inputs. A published-render regression test checks AI content and the omission of the hidden block and unresolved link.
- The public-render and public-route test suite passed 13 tests. The approved hero and public SEO metadata output remain covered by those tests. Editorial examples and unapproved proof still require CMS publication before they appear publicly.
