# Enosis Solutions corporate site demo

For editing and reviewing draft content, use the [local CMS draft website](http://localhost:3001/api/admin/v1/site-preview/index). This directory is the static design reference used to generate the CMS preview layout and initial draft copy.

Open [the home page](index.html) to browse Services, Industries, Our Work, Insights and Company. Each menu links to its hub or the available sections and detail pages. The Company menu includes About Enosis, Leadership, Engagement Models, Security & Compliance and Careers. Careers links to the official careers site and Let’s Talk opens the demo Contact page. The service and industry directories use the workbook seed. The two anonymized project examples link to their source listings for review. Contact details come from the official corporate site.

The header stays visible while scrolling. Menus share the same panel, row separators, highlights and focus styling. They open with click, tap or keyboard. Opening a menu closes the previous one, and Escape returns focus to the trigger. On desktop and narrow phone screens, all five panels align to the edges of the header.

On larger viewports, Services opens a two-column dropdown. The eight workbook categories sit on the left and the selected category's services appear on the right. Hover or activate a category to switch the list. On narrow or short screens, categories expand in place.

The six core industry pages share the [Healthcare & Dental Technology layout](healthcare.html). The [industry roadmap workbook](../../../docs/source/Enosis_Industry_Development_Roadmap.xlsx) supplies buyer problems, use cases and FAQ topics. `industry-copy.json` holds the preview copy for each sector. Open any detail page from the Industries dropdown or directory. The design can accommodate trust metrics and case studies when the underlying evidence and permissions are approved.

The Our Work dropdown links to [Case Studies](work.html), [Client Testimonials](client-testimonials.html), [Technical Expertise](technical-expertise.html) and [Engineering Approach](engineering-approach.html). Case Studies links to both anonymized examples. Client Testimonials links to the external review profile.

The Insights dropdown links to the [Blog](blog.html) and [Guides & Checklist](guides-and-checklist.html). The two blog entries link to checklists for modernization scoping and release readiness.

Every page shares the footer. It includes the Dhaka office address, email, phone and direct links to key services, core industries, Our Work, Insights and Company pages. The footer links are present in the generated HTML and work without JavaScript.

The [Software Architecture Review](software-architecture-review.html) shows an example Quick-Start assessment and a pricing panel. The USD 2,000 standard and USD 1,500 promotional amounts are synthetic design examples. Before a campaign goes live, the owner needs to supply the approved price, currency, eligibility, terms and start and end times. The published price should come from the approved CMS snapshot. Launch tests need to cover the standard and promotion windows, automatic expiry, and the effect of expiry on the cache and structured data.

These static review pages use the provisional tokens and bundled fonts. They contain public-source draft copy and workbook catalogue labels. They are independent of the CMS and use demo navigation between HTML files. The production web app, approved routes, case permission and launch sign-offs remain separate.

Regenerate the pages with `python -I scripts/design/build_public_demo.py` from the repository root.
