/** Service rules (MOD-02). PURE: one implementation for the CMS hooks, the snapshot builder and the importer. */

/** Provisional (FND-01): editorial field `service.variant`; replacing the templates is a preset edit, not a schema change. */
export const SERVICE_VARIANTS = ['standard', 'technical', 'conversion'] as const
export type ServiceVariant = (typeof SERVICE_VARIANTS)[number]

export const isServiceVariant = (v: unknown): v is ServiceVariant =>
  typeof v === 'string' && (SERVICE_VARIANTS as readonly string[]).includes(v)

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
