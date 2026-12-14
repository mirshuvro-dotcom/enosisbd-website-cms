import { isSafeExternalUrl, settingsIssues, SOCIAL_NETWORKS } from '@enosis/content-rules'
import type { NavNode } from '@enosis/snapshot-builder'
import { BLOCK_KINDS, parseInline, type FormNode } from '@enosis/sections'
import { z } from 'zod'
import { escape, localHref } from './html'
export { renderHomepage, type HomepageReviewSection, type QuickStartCopy } from './homepage'
const settingsSchema = z.object({
  organization: z.object({ displayName: z.string().nullish() }).nullish(),
  contacts: z
    .object({ email: z.string().nullish(), phone: z.string().nullish(), address: z.string().nullish() })
    .nullish(),
  social: z
    .array(z.object({ network: z.enum(SOCIAL_NETWORKS), url: z.string() }))
    .nullish()
    .catch(null),
})
const socialLabels = {
  linkedin: 'LinkedIn',
  x: 'X',
  facebook: 'Facebook',
  youtube: 'YouTube',
  github: 'GitHub',
  instagram: 'Instagram',
} satisfies Record<(typeof SOCIAL_NETWORKS)[number], string>
const socialIcons: Partial<Record<(typeof SOCIAL_NETWORKS)[number], string>> = {
  linkedin:
    '<path d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM2.85 9.7h4.26v11H2.85Zm6.93 0h4.07v1.51h.06a4.46 4.46 0 0 1 3.87-2.02c4.14 0 4.91 2.45 4.91 5.65v5.86h-4.26v-5.26c0-1.26-.03-2.88-1.95-2.88-1.95 0-2.25 1.37-2.25 2.8v5.34H9.78Z"/>',
  facebook:
    '<path d="M14 22v-9h3l.5-4H14V6.8c0-1.1.4-1.8 1.9-1.8H18V1.5C17.2 1.2 16.1 1 14.9 1 11.8 1 10 2.9 10 6.3V9H7v4h3v9Z"/>',
}
export const copySchema = z.object({ blocks: z.array(z.object({ kind: z.enum(BLOCK_KINDS), text: z.string() })) })
type Copy = z.infer<typeof copySchema>['blocks']
export const designLayoutSchema = z.object({ layout: z.string(), kinds: z.array(z.enum(BLOCK_KINDS)) })
type Settings = z.infer<typeof settingsSchema>
const label = (str: string) => escape(str)

function anchor(title: string, href: string, current?: string): string {
  if (!localHref(href) && !isSafeExternalUrl(href)) return escape(title)
  const active = href === current ? ' aria-current="page"' : ''
  return `<a href="${escape(href)}"${active}>${escape(title)}</a>`
}

function renderList(items: readonly NavNode[], current?: string): string {
  return `<ul>${items.map((node) => `<li>${node.href ? anchor(node.label, node.href, current) : escape(node.label)}</li>`).join('')}</ul>`
}

function navItems(items: readonly NavNode[], current: string): string {
  return items
    .map((node) => {
      if (!node.children) return `<li>${node.href ? anchor(node.label, node.href, current) : escape(node.label)}</li>`
      const grouped = node.children.some((child) => child.children?.length)
      const categories = node.children
        .map((child) => {
          if (!child.children)
            return `<li>${child.href ? anchor(child.label, child.href, current) : escape(child.label)}</li>`
          return `<li><details class="service-category" name="category-${escape(node.id)}"><summary>${escape(child.label)}</summary>${renderList(child.children, current)}</details></li>`
        })
        .join('')
      return `<li><details name="site-navigation"${grouped ? ' class="services-menu"' : ''}><summary>${escape(node.label)}</summary><ul>${categories}</ul></details></li>`
    })
    .join('')
}

function address(settings: Settings): string {
  const office = settings.contacts
  const parts = [
    office?.address?.split('\n').map(label).join('<br>'),
    office?.email && anchor(office.email, 'mailto:' + office.email),
    office?.phone && anchor(office.phone, 'tel:' + office.phone.replace(/[^\d+]/g, '')),
  ].filter(Boolean)
  return parts.length ? `<address>${parts.join('<br>')}</address>` : ''
}

function inline(value: string): string {
  const parsed = parseInline(value)
  if (parsed.error) return escape(value)
  return parsed.nodes
    .map((node) => {
      const safe = escape(node.text)
      const tag = { bold: 'strong', italic: 'em', code: 'code', text: null, link: null }[node.type]
      return tag ? `<${tag}>${safe}</${tag}>` : safe
    })
    .join('')
}

function richCopy(blocks: Copy): string {
  return blocks
    .map((block) => {
      if (block.kind === 'bullet_list' || block.kind === 'numbered_list') {
        const tag = block.kind === 'bullet_list' ? 'ul' : 'ol'
        return `<${tag}>${block.text
          .split('\n')
          .map((item) => `<li>${inline(item)}</li>`)
          .join('')}</${tag}>`
      }
      const tag = { paragraph: 'p', heading2: 'h2', heading3: 'h3', heading4: 'h4', quote: 'blockquote' }[block.kind]
      return `<${tag}>${inline(block.text)}</${tag}>`
    })
    .join('')
}

const str = (value: unknown) => (typeof value === 'string' ? value : '')
export function renderSite(input: {
  key: string
  current: string
  doc: Record<string, unknown>
  layout?: z.infer<typeof designLayoutSchema> | undefined
  blocks: Copy
  otherSections: string
  nav: { header: NavNode[]; footer: NavNode[]; utility: NavNode[] }
  settings: unknown
  catalogue: string
  articles: string
  logo?: { src: string; width: number; height: number } | undefined
  footerLogo?: { src: string; width: number; height: number } | undefined
  editHref?: string | undefined
  assetPath: string
  homeHref: string
  seo?:
    | {
        description: string
        canonical: string
        robots: string
        ogTitle?: string | undefined
        ogDescription?: string | undefined
      }
    | undefined
  structuredData?: string | undefined
  homepage?: string | undefined
}): string {
  const { doc, layout, blocks, current, nav, assetPath, homeHref } = input
  const site = settingsSchema.safeParse(input.settings).data ?? {}
  const company = site.organization?.displayName || 'Enosis Solutions'
  const h1 = str(doc['h1']) || str(doc['title'])
  const summary = str(doc['summary'])
  const logo = (asset: { src: string; width: number; height: number }) =>
    `<img src="${escape(asset.src)}" alt="${escape(company)}" width="${String(asset.width)}" height="${String(asset.height)}">`
  const lightAsset = input.footerLogo ?? { src: assetPath + 'enosis-logo-light.svg', width: 2853, height: 583 }
  const lightLogo = logo(lightAsset)
  const darkLogo = logo(input.logo ?? { src: assetPath + 'enosis-logo.png', width: 599, height: 96 })
  // The homepage bar is white at every width. Other pages keep the dark bar on desktop and switch to the
  // light-background logo where the header turns white (compact layout, below 64em).
  const mastLogo = input.homepage
    ? lightLogo
    : `<picture><source media="(max-width: 63.99em)" srcset="${escape(lightAsset.src)}" width="${String(lightAsset.width)}" height="${String(lightAsset.height)}">${darkLogo}</picture>`
  const social = site.social?.filter((profile) => settingsIssues({ social: [profile] }).length === 0) ?? []
  const socialLinks = social.length
    ? `<nav class="site-footer-social" aria-label="Social media"><ul>${social
        .map(({ network, url }) => {
          const icon = socialIcons[network]
          return icon
            ? `<li><a class="site-footer-social-icon" href="${escape(url)}" aria-label="${escape(socialLabels[network])}"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor">${icon}</svg></a></li>`
            : `<li>${anchor(socialLabels[network], url)}</li>`
        })
        .join('')}</ul></nav>`
    : ''
  const footerLinks = nav.footer.filter((item) => !item.children)
  const canUseLayout =
    layout && layout.kinds.length === blocks.length && layout.kinds.every((kind, i) => kind === blocks[i]?.kind)
  const slots = { h1: escape(h1), summary: escape(summary), contact: address(site) }
  const main =
    input.homepage ??
    (canUseLayout
      ? layout.layout
          .replace(/@@(h1|summary|contact|block:(\d+))@@/g, (_match, key: keyof typeof slots, index?: string) =>
            index === undefined ? slots[key] : inline(blocks[Number(index)]?.text ?? ''),
          )
          .replace('<span class="cms-catalogue"></span>', input.catalogue)
          .replace('<span class="cms-blog"></span>', input.articles)
          .replace('</main>', input.otherSections ? `<div class="wrap">${input.otherSections}</div></main>` : '</main>')
      : `<main id="main" tabindex="-1"><div class="hero"><div class="wrap hero-inner"><h1>${escape(h1)}</h1>${summary ? `<p class="lede">${escape(summary)}</p>` : ''}</div></div><div class="wrap"><div class="band">${richCopy(blocks)}${input.otherSections}${input.catalogue}${input.articles}</div></div></main>`)
  const utility = nav.utility[0]
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="${escape(input.seo?.robots ?? 'noindex, nofollow')}"><title>${escape(str(doc['title']) || h1)}${input.editHref ? ' · CMS preview' : ''}</title>
  ${input.seo ? `<meta name="description" content="${escape(input.seo.description)}"><link rel="canonical" href="${escape(input.seo.canonical)}"><meta property="og:title" content="${escape(input.seo.ogTitle ?? (str(doc['title']) || h1))}"><meta property="og:description" content="${escape(input.seo.ogDescription ?? input.seo.description)}"><meta property="og:url" content="${escape(input.seo.canonical)}"><meta property="og:type" content="website">` : ''}
  ${input.structuredData ? `<script type="application/ld+json">${input.structuredData.replaceAll('<', '\\u003c')}</script>` : ''}
  ${['tokens.css', 'concepts.css', 'demo.css'].map((name) => `<link rel="stylesheet" href="${assetPath}${name}">`).join('')}
  <noscript><style>@media (max-width: 63.99em) { .demo .nav-toggle, .demo .nav-close { display: none; } .demo .mast .mast-inner { flex-wrap: wrap; } .demo .mast nav { position: static; visibility: visible; transform: none; inline-size: 100%; } }</style></noscript>
  <script src="${assetPath}navigation.js" defer></script></head><body id="top" tabindex="-1" class="demo demo-${escape(input.key)}${input.homepage ? ' demo-redesigned-home' : ''}">
  <a class="skip" href="#main">Skip to main content</a>
  ${input.editHref ? `<aside class="wrap cms-preview-toolbar" aria-label="CMS preview controls"><span>CMS draft preview</span><a href="${escape(input.editHref)}">Edit in CMS</a></aside>` : ''}
  <header class="mast"><div class="wrap mast-inner"><button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-navigation"><span class="nav-toggle-icon" aria-hidden="true"></span><span class="nav-toggle-label">Menu</span></button><a class="wordmark" href="${escape(homeHref)}">${mastLogo}</a>
  <nav id="site-navigation" aria-label="Main navigation"><button type="button" class="nav-close" aria-label="Close menu"></button><ul>${navItems(nav.header, current)}</ul></nav>
  ${utility?.href && (localHref(utility.href) || isSafeExternalUrl(utility.href)) ? `<a class="button mast-cta" href="${escape(utility.href)}">${escape(utility.label)}</a>` : ''}</div><div class="nav-backdrop" aria-hidden="true"></div></header>
  ${main}
  <footer id="site-footer" class="site-footer"><div class="wrap"><div class="site-footer-main"><div class="site-footer-office">
  <a class="site-footer-brand" href="${escape(homeHref)}">${darkLogo}</a>${site.contacts ? `<h2>Office and contact</h2>${address(site)}` : ''}</div>
  <nav class="site-footer-nav" aria-label="Footer navigation">${nav.footer
    .filter((item) => item.children)
    .map((item) => `<section><h2>${escape(item.label)}</h2>${renderList(item.children ?? [], current)}</section>`)
    .join('')}</nav></div>
  <div class="site-footer-bottom"><span>© ${escape(company)}</span>${
    footerLinks.length ? renderList(footerLinks, current) : ''
  }${socialLinks}<a class="site-footer-top" href="#top" aria-label="Back to Top"><span class="site-footer-top-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M2 11 12 2l10 9M2 22l10-9 10 9"/></svg></span><span class="site-footer-top-label">Back to Top</span></a></div></div></footer>
  </body></html>`
}

export function renderCatalogue(items: readonly NavNode[], current: string): string {
  return items
    .filter((item) => item.children?.length)
    .map(
      (item) =>
        `<details><summary id="${escape(item.id)}">${escape(item.label)}</summary>${renderList(item.children ?? [], current)}</details>`,
    )
    .join('')
}

export function renderTextSection(heading: string, copy: Copy, id?: string): string {
  return `<section class="band"${id ? ` id="${escape(id)}"` : ''}><h2>${escape(heading)}</h2>${richCopy(copy)}</section>`
}

/** A readable review view for sections that do not have a dedicated layout in the local prototype. */
export function renderDraftSection(
  heading: string,
  model: FormNode,
  data: unknown,
  id: string,
  resolve?: (reference: string) => string | undefined,
): string {
  function fields(node: FormNode, value: unknown): string {
    switch (node.kind) {
      case 'group': {
        if (typeof value !== 'object' || value === null || Array.isArray(value)) return ''
        const record = value as Record<string, unknown>
        if (resolve && typeof record['label'] === 'string' && typeof record['targetRef'] === 'string') {
          const href = resolve(record['targetRef'])
          return href && localHref(href)
            ? `<p><a class="button" href="${escape(href)}">${escape(record['label'])}</a></p>`
            : ''
        }
        return node.fields.map((field) => fields(field, record[field.key])).join('')
      }
      case 'list': {
        if (!Array.isArray(value)) return ''
        const items = value.map((item: unknown) => fields(node.item, item)).filter(Boolean)
        return items.length ? `<ul class="work-list">${items.map((html) => `<li>${html}</li>`).join('')}</ul>` : ''
      }
      case 'text':
        return typeof value === 'string' &&
          value &&
          !node.entityRef &&
          !['approvedBy', 'reviewedBy', 'reviewedOn', 'source', 'url'].includes(node.key)
          ? `<p>${inline(value)}</p>`
          : ''
      case 'number':
        return typeof value === 'number' ? `<p>${escape(node.label)} ${String(value)}</p>` : ''
      default:
        return ''
    }
  }
  const content = fields(model, data)
  return content ? `<section class="band" id="${escape(id)}"><h2>${escape(heading)}</h2>${content}</section>` : ''
}

export function renderArticles(
  articles: readonly { title: string; category: string; summary: string; path: string }[],
): string {
  if (!articles.length) return ''
  const topics = [...new Set(articles.map((article) => article.category).filter(Boolean))]
  const categories = topics.length
    ? `<nav class="industry-jumps" aria-label="Blog topics"><ul>${topics
        .map((topic, i) => `<li><a href="#blog-topic-${String(i)}">${escape(topic)}</a></li>`)
        .join('')}</ul></nav>`
    : ''
  const seen = new Set<string>()
  const cards = articles
    .map((article) => {
      const category = topics.indexOf(article.category)
      const target = category >= 0 && !seen.has(article.category) ? ` id="blog-topic-${String(category)}"` : ''
      seen.add(article.category)
      return `<article${target}>${article.category ? `<p class="blog-category">${escape(article.category)}</p>` : ''}<h3>${anchor(article.title, article.path)}</h3>${article.summary ? `<p>${escape(article.summary)}</p>` : ''}</article>`
    })
    .join('')
  return `${categories}<section class="band"><h2>Latest articles</h2><div class="blog-articles">${cards}</div></section>`
}
