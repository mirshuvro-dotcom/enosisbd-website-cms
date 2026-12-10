# DSN-01 public site design review

Open [the review index](index.html) from the checkout. It links to page sequences, six responsive concepts and the component sheet. Build the HTML with `python -I scripts/design/build_phase2_concepts.py`.

Run `python -I scripts/design/check_phase2_concepts.py` with the preinstalled Playwright and Chromium and the workspace's axe-core. It checks all eight pages at widths of 320, 375, 768, 1024 and 1440 CSS pixels. It covers heading count, overflow, review links, the skip link, keyboard disclosure and axe rules.

| Concept | Source for review content | Layout to evaluate |
| --- | --- | --- |
| A · Quick-Start | Service workbook, SVC-01 AI Readiness Assessment | Scope and deliverables beside a compact at-a-glance panel |
| B · Technical | Service workbook, SVC-19 Legacy Application Modernization | Contents rail beside capabilities, technology and delivery |
| C · Engineering engagement | Service workbook, SVC-32 Dedicated Engineering Teams | Team model beside onboarding, followed by governance |
| D · Category landing | Service workbook, Core Software Engineering and its members | Service directory before buyer challenges and capabilities |
| Industry | Roadmap, IND-01 Software & SaaS draft brief | Buyer problem and use cases, with proof and FAQ copy pending |
| Case | Content and permissions pending | Challenge and context beside approved results, followed by the solution |

The concepts use the existing tokens and bundled fonts. The text wordmark stands in for the approved logo. Review links stay inside the prototypes while FND-03 is open. The industry brief remains draft copy. The service workbook supplies names and category membership. Marketing still needs to supply service copy, approved case material and permissions.

For G3, review the layout at mobile and desktop widths, confirm the page sequences against the A/B/C/D presets, and approve the brand assets and component states. The component sheet covers the design proposals used here. UI-01 still needs the approved production shell and its keyboard and visual checks.
