import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { formModelOf, humanize, SECTIONS } from '@enosis/sections'
import { buildAboutJsonLd, buildHomeJsonLd, serializeJsonLd } from '@enosis/seo'
import {
  copySchema,
  designLayoutSchema,
  renderArticles,
  renderCatalogue,
  renderDraftSection,
  renderHomepage,
  renderSite,
} from '@enosis/ui'
import { z } from 'zod'
import { companySummary, type PublishedPage, type SiteShell } from './content'

const layoutsSchema = z.record(z.string(), designLayoutSchema.extend({ collection: z.string(), slug: z.string() }))
type Item = NonNullable<SiteShell['navigation']>['header'][number]
type LiveItem = { id: string; label: string; href?: string; children?: LiveItem[] }
const emptyNavigation = { header: [], footer: [], utility: [] }
const bodyText = z.object({ text: z.string() })

let layouts: Promise<z.infer<typeof layoutsSchema>> | undefined
function loadLayouts() {
  layouts ??= readFile(resolve('../../design/prototypes/public-demo/public-layouts.json'), 'utf8')
    .then((file) => layoutsSchema.parse(JSON.parse(file)))
    .catch(() => {
      layouts = undefined
      return {}
    })
  return layouts
}

function liveNavigation(shell: SiteShell) {
  const live = new Set(shell.pages.map(({ path }) => path))
  function items(nodes: Item[]): LiveItem[] {
    return nodes.flatMap<LiveItem>((node) => {
      const { id, label, href } = node
      if (!node.children) return href && (!href.startsWith('/') || live.has(href)) ? [{ id, label, href }] : []
      const children = items(node.children)
      return children.length ? [{ id, label, children }] : []
    })
  }
  const nav = shell.navigation ?? emptyNavigation
  return { header: items(nav.header), footer: items(nav.footer), utility: items(nav.utility) }
}

export async function renderPublished(page: PublishedPage, shell: SiteShell): Promise<string> {
  const allLayouts = await loadLayouts()
  const aliases = new Map(
    Object.entries(allLayouts).flatMap(([key, layout]) => {
      const target = shell.pages.find(
        (item) => item.designKey === key || (item.collection === layout.collection && item.slug === layout.slug),
      )
      return target ? [[key, target.path] as const] : []
    }),
  )
  const entry = Object.entries(allLayouts).find(
    ([key, layout]) =>
      page.design?.key === key || (page.entityType === layout.collection && page.design?.slug === layout.slug),
  )
  const [key, design] = entry ?? ['', undefined]
  const nav = liveNavigation(shell)
  const live = new Set(shell.pages.map((item) => item.path))
  const resolveReference = (id: string) => {
    const path = page.links[id]?.path
    return path && live.has(path) ? path : undefined
  }
  const resources = new Map([
    ...shell.pages.map((item) => [item.title, item.path] as const),
    ...shell.pages.flatMap((item) => (item.designKey ? [[item.designKey, item.path] as const] : [])),
    ...aliases,
  ])
  const rich = page.sections.find((section) => section.type === 'rich_text')
  const prose = copySchema.safeParse(rich?.data).data?.blocks ?? []
  const offset = page.design?.copyOffset ?? 0
  const isCompany = page.template.key === 'page-company'
  const isHome = page.template.key === 'page-home'
  const summary = isCompany ? companySummary(page) : page.summary
  const otherSections = page.sections
    .filter((section) => section !== rich && !(isCompany && section.type === 'direct_summary'))
    .map((section) => {
      const def = SECTIONS.get(section.type)
      const id = section.anchor ?? section.type.replaceAll('_', '-')
      const text = bodyText.safeParse(section.data).data?.text
      if (text && section.type === 'direct_summary')
        return renderDraftSection(
          'Overview',
          {
            key: 'text',
            label: 'Text',
            required: true,
            kind: 'text',
            min: 1,
            max: 2000,
            multiline: true,
            entityRef: false,
          },
          text,
          id,
        )
      return def
        ? renderDraftSection(def.label ?? humanize(section.type), formModelOf(def), section.data, id, resolveReference)
        : ''
    })
    .join('')
  const priority = nav.header.find((item) => item.children?.some((group) => group.children?.length))
  const catalogue = key === 'services' ? renderCatalogue(priority?.children ?? [], page.path) : ''
  const articles =
    key === 'blog'
      ? renderArticles(
          shell.pages
            .filter((item) => item.collection === 'article')
            .map((item) => ({ ...item, category: item.category ?? '', summary: item.summary ?? '' })),
        )
      : ''
  const layout = design
    ? {
        kinds: design.kinds,
        // Generated links are stable design references. Resolve only to a route present in published data.
        layout: design.layout.replace(
          / href="\/api\/admin\/v1\/site-preview\/([a-z0-9-]+)(#[a-z0-9_-]+)?"/g,
          (_original, target: string, fragment?: string) => {
            const path = aliases.get(target)
            return path ? ` href="${path}${fragment ?? ''}"` : ''
          },
        ),
      }
    : undefined
  const homepageLede = z.object({ lede: z.string() }).safeParse(page.sections.find(({ type }) => type === 'hero')?.data)
    .data?.lede
  const structuredPage = {
    name: page.h1,
    url: page.seo.canonical,
    visibleSummary: isHome ? (homepageLede ?? summary) : summary,
  }
  const organization = z
    .object({ organization: z.object({ displayName: z.string().min(1) }) })
    .safeParse(shell.settings).data?.organization.displayName
  return renderSite({
    key,
    current: page.path,
    doc: { h1: page.h1, title: page.seo.title, summary },
    homepage: isHome
      ? renderHomepage({
          h1: page.h1,
          summary,
          assetPath: '/site-assets/',
          sections: page.sections,
          redesign: page.design?.homepageRedesign,
          resolve: resolveReference,
          resources,
          related: page.related,
          published: true,
          email:
            z.object({ contacts: z.object({ email: z.email().nullish() }).nullish() }).safeParse(shell.settings).data
              ?.contacts?.email ?? undefined,
        })
      : undefined,
    assetPath: '/site-assets/',
    homeHref: '/',
    layout,
    blocks: prose.slice(offset),
    otherSections,
    nav,
    settings: shell.settings,
    catalogue,
    articles,
    seo: {
      ...page.seo,
      robots: 'noindex, nofollow',
      ogTitle: page.seo.openGraph?.title,
      ogDescription: page.seo.openGraph?.description,
    },
    structuredData: isHome
      ? serializeJsonLd(buildHomeJsonLd({ ...structuredPage, organization }))
      : page.path === '/about'
        ? serializeJsonLd(buildAboutJsonLd(structuredPage))
        : undefined,
  })
}
