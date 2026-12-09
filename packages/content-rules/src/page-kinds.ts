/** Generic page kinds (MOD-04). Mirrors the CHECK on `cms.page.page_kind` in db/reference-schema.sql. PURE. */
export const PAGE_KINDS = ['home', 'hub', 'company', 'contact', 'legal', 'campaign', 'system'] as const
export type PageKind = (typeof PAGE_KINDS)[number]

export const isPageKind = (v: unknown): v is PageKind =>
  typeof v === 'string' && (PAGE_KINDS as readonly string[]).includes(v)

/** `template_key = "page-" + kind`. Proposed naming (no source defines page template keys); never typed by an editor. */
export const pageTemplateKey = (kind: PageKind): string => `page-${kind}`
