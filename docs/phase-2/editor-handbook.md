# Editor handbook

Open the CMS at [localhost:3001/admin](http://localhost:3001/admin) for local work. Sign in and complete two-step sign-in before editing. The administrator assigns roles. Editors prepare and submit revisions, subject and SEO reviewers decide them, and a publisher releases approved revisions.

## Create a draft

1. Open the collection that matches the content. Use **Pages** for Company, Contact, and hub pages. Use **Services**, **Industries**, **Case studies**, or **Articles** for those content types.
2. Choose **Create New**. Enter an internal name, title, H1, summary, and slug. For a generic page, choose the page kind and its template where the form asks for both. The slug is an editorial identifier. A publisher reserves the approved path separately.
3. Use **Add Section** to add a registered section. Choose its variant and fill the fields marked as required. Use **Content checks** in the section to find missing fields. Use entity pickers for internal links.
4. Provide an accurate SEO title and description. Include sourced proof only after its reviewer approves it. For named clients, check the permission record before using the name, logo, or testimonial.
5. Click **Save Draft**. Wait for the save to finish before leaving the page, opening a preview, or submitting for review.

## Compose and preview

- Move sections using the controls on the block row. Disable sections to retain their content for later editing while excluding them from a published snapshot.
- Use **Reset to template** to see the changes the current preset proposes. Review the diff before confirming. Add any suggested missing sections separately.
- Use **Preview** to inspect the saved draft. The current CMS preview endpoint returns a signed snapshot and the link expires within 30 minutes. Keep the link within the editorial team. The public website reads published snapshots.
- Reload and compare before saving if the CMS reports that someone saved a newer version. Use **Versions** to compare a previous save when available.

## Submit and review

1. On the saved document, choose **Submit for review**. You can also select saved drafts from **Drafts** for bulk submission. The submitted revision records the content that reviewers must decide.
2. Check the validation count. A submission can enter review with findings. If the page has no reserved route, ask the publisher to reserve the SEO-approved path. Review content, links, evidence and metadata before requesting approval.
3. A reviewer opens **Review queue**, checks the diff against the previous live revision and records the appropriate decision. A reviewer cannot decide a revision they submitted. A rejection requires a comment. A new page usually needs content and SEO approval.
4. A publisher opens **Publish**, checks validation and implications, enters a reason, and confirms the batch. Verify the public route after the batch commits. Use **Publish history** to inspect the batch or plan a rollback.

## Local CMS website review

Open the [CMS draft website](http://localhost:3001/api/admin/v1/site-preview/index) and sign in using your local Payload account. Open a page from the header or footer, then select **Edit in CMS**. After saving a draft, refresh the preview or choose **Preview website** on the CMS document. The separate signed **Preview** control returns the snapshot used for publishing checks.

- **Pages, Services, Industries, Case studies and Articles** own titles, summaries and sections. In the imported layouts, edit **Rich text** rows in place to preserve their placement. Restructuring the rows or creating a fresh page uses the general preview layout. The CMS Blog lists draft Articles automatically.
- **Menu items** controls link labels, order, nesting, destination, timing and visibility in the header, footer and utility menu. Turn off **Enabled** to hide a link. To show a newly created page or service in a dropdown, add an internal menu item and select the record. The draft catalogue follows the Services menu groups.
- **Site settings** controls the organization name, footer contact details and logo for dark backgrounds. The preview uses the Enosis logo when there is no CMS logo. The template controls the layout.
- This view is development-only and uses existing CMS permissions. Publication still requires the review workflow.

For the redesigned Home draft, edit the page H1, summary and SEO fields on the document. Edit, enable and reorder the sections in the section composer. Use the block label for a section heading and the entity picker for the hero and closing calls to action. Save and refresh **Preview website**. The local homepage import is a one-time draft starter. It skips a Home draft that already has a hero.

## Public website controls

Open [Publish](http://localhost:3001/admin/publish) with an enrolled Publisher account. After approving the relevant revisions, publish the destination pages first. Use **Publish navigation** to release the header and footer, and **Publish site settings** to release the global contact details. Enter a reason for each change. Check the [local public site](http://localhost:3000/) by opening the registered path.

**Withdraw** takes the selected live revision offline and removes its destination from the rendered menu and published lists. **Restore last publication** attempts to republish the last released revision after revalidating it. Both actions are audited. Edit and submit a new revision if restoration reports a validation failure. Menu visibility is controlled independently through **Menu items**.

## Local homepage publishing findings

| Issue | Resolution |
| --- | --- |
| The local public root returned 404 even while the homepage was available in preview. | Reserve `/` in **Publish** after approval. Release any required link destinations first, then publish the homepage. |
| After a content decision, the review form could keep showing the completed review type even when the queue said SEO approval was next. | The decision form resets when the revision or available review types change. |
| Several blocked links in one section could produce duplicate React keys. Homepage blockers also showed target IDs without telling editors which button to check. | The publish list renders each finding separately. For button links, the finding names the button and section. Other target IDs include their section context. |
| The editor labeled every unsaved change “Saving…” and offered no way to retry a stalled autosave. | Page editors have a **Save Draft** button alongside autosave. The workflow displays unsaved changes separately from an active save. |

## Publish from the page editor

1. Create a page or service and choose its template or service variant. For templates with a registered preset, new editor-created documents start with its section outline. For an existing draft, use **More → Add missing template sections**. This adds disabled placeholders and keeps the existing content and order. Fill each required section and enable it when it is ready.
2. Use **Content**, **Page sections**, and **Search and sharing** to edit the page. Save the draft before opening **Review and publish**.
3. Select **Validate saved draft** in the review panel below the toolbar. Expand **Page sections need attention** for template findings. Reserve the full path in **Public address** if the page needs one. The path and the editorial slug are separate. Changes to live URLs still use the audited route-change workflow.
4. When validation passes, enter a reason and select **Publish page**. The administrator's existing approvals and publication are recorded in the audit log. The CMS uses the same publish rules again when it commits the snapshot. Use **Open published page** to verify the result.
5. Select the navigation checkbox only when you also want to release the current saved navigation. This publishes the full saved menu after the page commits. A navigation failure is reported separately, and the page stays live.

If your role uses the review queue, continue to submit revisions for review as before. The guided publish action uses the current audited override and publish capabilities.

To rebuild the design manifest, run `python scripts/design/build_cms_preview.py`. Run `pnpm --filter @enosis/cms import:site-preview` for a plan, or add `--apply` to create missing drafts, add design copy to eligible drafts and seed empty menus and site settings. The importer preserves existing sections and revisions in review.

## Reference

- [Data dictionary and route record](data-dictionary.md)
- [Section catalogue and template presets](../phase-0/05-content-models-and-templates.md)
- [Roles and workflow](../phase-0/06-admin-roles-workflow.md)
- [Architecture decisions](../phase-0/adr/README.md)

DOC-01 acceptance requires a non-developer editor to complete the draft, preview and submission steps and report any point where the handbook or UI was unclear.
