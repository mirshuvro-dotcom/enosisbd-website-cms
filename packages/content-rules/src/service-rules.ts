/** Service rules (MOD-02). PURE: one implementation for the CMS hooks, the snapshot builder and the importer. */

/**
 * The three service templates of the owner's Service_Page_Templates brief (FND-01, doc 12): A `quickstart` (short, conversion-led
 * offers), B `technical` (the six engineering categories), C `engagement` (engineering teams and managed services). The category
 * landing page is the fourth template (`service-category`). Editorial field `service.variant`; the variant picks the preset, so a
 * template change is a preset edit, not a schema change.
 */
export const SERVICE_VARIANTS = ['quickstart', 'technical', 'engagement'] as const
export type ServiceVariant = (typeof SERVICE_VARIANTS)[number]

export const isServiceVariant = (v: unknown): v is ServiceVariant =>
  typeof v === 'string' && (SERVICE_VARIANTS as readonly string[]).includes(v)

/**
 * PROPOSED default (the brief names categories that differ from the workbook's, FND-02/FND-01): the template follows the category.
 * Quick-Start → A, Long-Term Engineering Partnerships (teams and managed services) → C, every other category → B. An editor can
 * still change a service's variant afterwards; the importer never overwrites a drifted value.
 */
export const variantForCategory = (categorySlug: string): ServiceVariant =>
  categorySlug === 'quick-start-services'
    ? 'quickstart'
    : categorySlug === 'long-term-engineering-partnerships'
      ? 'engagement'
      : 'technical'

/** `template_key = "service-" + variant` (doc 05 §4). Never typed by an editor. */
export const serviceTemplateKey = (variant: ServiceVariant): string => `service-${variant}`

export interface OfferLike {
  name: string
  displayOrder: number
  enabled: boolean
}

/**
 * Bundled offers have no route and no sitemap entry; they appear only on their parent service page, enabled ones only,
 * and the whole section is suppressed when the result is empty.
 */
export const visibleOffers = <T extends OfferLike>(offers: readonly T[]): T[] =>
  offers.filter((o) => o.enabled).sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
