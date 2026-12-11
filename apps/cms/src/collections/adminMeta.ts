import type { CollectionConfig } from 'payload'

/**
 * How each collection appears in the admin: a plain-language name and a sidebar group, in the order editors reach for them.
 * Presentation only: slugs, fields, access and API are untouched (so existing URLs, content and integrations are unaffected).
 */
const ADMIN_GROUPS = {
  content: 'Website content',
  offer: 'Services setup',
  proof: 'Proof and people',
  site: 'Site structure',
  library: 'Library',
  admin: 'Administration',
} as const

const META: Record<
  string,
  { group: (typeof ADMIN_GROUPS)[keyof typeof ADMIN_GROUPS]; singular: string; plural: string }
> = {
  page: { group: ADMIN_GROUPS.content, singular: 'Page', plural: 'Pages' },
  service: { group: ADMIN_GROUPS.content, singular: 'Service', plural: 'Services' },
  industry: { group: ADMIN_GROUPS.content, singular: 'Industry', plural: 'Industries' },
  case_study: { group: ADMIN_GROUPS.content, singular: 'Case study', plural: 'Case studies' },
  article: { group: ADMIN_GROUPS.content, singular: 'Insight article', plural: 'Insights' },
  service_category: { group: ADMIN_GROUPS.offer, singular: 'Service category', plural: 'Service categories' },
  service_offer: { group: ADMIN_GROUPS.offer, singular: 'Service offer', plural: 'Service offers' },
  technology: { group: ADMIN_GROUPS.offer, singular: 'Technology', plural: 'Technologies' },
  client: { group: ADMIN_GROUPS.proof, singular: 'Client', plural: 'Clients' },
  testimonial: { group: ADMIN_GROUPS.proof, singular: 'Testimonial', plural: 'Testimonials' },
  author: { group: ADMIN_GROUPS.proof, singular: 'Author', plural: 'Authors' },
  nav_item: { group: ADMIN_GROUPS.site, singular: 'Menu item', plural: 'Navigation menus' },
  shared_block: { group: ADMIN_GROUPS.site, singular: 'Reusable section', plural: 'Reusable sections' },
  site_settings: { group: ADMIN_GROUPS.site, singular: 'Site settings', plural: 'Site settings' },
  media: { group: ADMIN_GROUPS.library, singular: 'File', plural: 'Media library' },
  users: { group: ADMIN_GROUPS.admin, singular: 'User', plural: 'Users and roles' },
}

/** Slug order = sidebar order inside a group; the array order of `collections` decides the order of the groups. */
export const ADMIN_ORDER = Object.keys(META)

/** Applies the presentation metadata IN PLACE (the same object stays registered, so tests and imports keep their identity). */
export function withAdminMeta(c: CollectionConfig): CollectionConfig {
  const m = META[c.slug]
  if (!m) return c
  c.labels = { singular: m.singular, plural: m.plural }
  c.admin = { ...c.admin, group: m.group }
  return c
}
