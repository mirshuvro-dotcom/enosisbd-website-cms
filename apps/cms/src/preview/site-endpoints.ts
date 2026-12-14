import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { buildNavigation } from '@enosis/snapshot-builder'
import { loadEnv } from '@enosis/config'
import { formModelOf, humanize, PRESETS, SECTIONS } from '@enosis/sections'
import type { Endpoint, PayloadRequest } from 'payload'
import { z } from 'zod'
import { canWithMfa } from '../access/payload'
import { navInputsFromDocs } from '../publish/navigation'
import { pageSource } from '../publish/pageSource'
import { sqlOf } from '../workflow/service'
import {
  copySchema,
  renderArticles,
  renderCatalogue,
  renderDraftSection,
  renderHomepage,
  renderQuickStart,
  renderSite,
  renderTextSection,
} from './site-content'
import { assetPath, demoDirectory, loadSiteManifest, originalCopyCount, previewPath } from './site-manifest'
import { homepageReviewAssets, homepageReviewSections, quickStartDraftCards } from './homepage-review'

const collections = ['page', 'industry', 'case_study', 'service', 'service_category', 'article'] as const
const selection = { slug: true, title: true, sourceId: true, workflowStatus: true, summary: true } as const
const privacy = {
  'cache-control': 'private, no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
}
const assetFiles = new Map<string, [string, string]>([
  ['hero-engineering.webp', ['homepage-assets/hero-engineering.webp', 'image/webp']],
  ['hero-engineering-480.webp', ['homepage-assets/hero-engineering-480.webp', 'image/webp']],
  ['ai-engineering.svg', ['homepage-assets/ai-engineering.svg', 'image/svg+xml']],
  ['demo.css', ['demo.css', 'text/css']],
  ['concepts.css', ['../phase-2/concepts.css', 'text/css']],
  ['tokens.css', ['../../../packages/tokens/tokens.css', 'text/css']],
  ['navigation.js', ['navigation.js', 'text/javascript']],
  ['enosis-logo.png', ['../service-templates/assets/brand/enosis-logo.png', 'image/png']],
  ['enosis-logo-light.svg', ['../service-templates/assets/brand/enosis-logo-light.svg', 'image/svg+xml']],
  [
    'outfit-latin-wght-normal.woff2',
    ['../service-templates/assets/fonts/outfit-latin-wght-normal.woff2', 'font/woff2'],
  ],
  [
    'poppins-latin-400-normal.woff2',
    ['../service-templates/assets/fonts/poppins-latin-400-normal.woff2', 'font/woff2'],
  ],
])
const located = (req: PayloadRequest, name: string) => {
  const value = req.routeParams?.[name]
  return typeof value === 'string' ? value : ''
}
const str = (value: unknown) => (typeof value === 'string' ? value : '')
const unavailable = (status: number, message: string) => new Response(message, { status, headers: privacy })

const faqSchema = z.object({ items: z.array(z.object({ question: z.string(), answer: z.string() })) })
const logoSelection = z.object({ logos: z.object({ light: z.uuid().nullish(), dark: z.uuid().nullish() }).nullish() })
const logoFile = z.object({
  filename: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})

export const cmsSiteEndpoints: Endpoint[] = [
  {
    path: '/admin/v1/site-preview-assets/:name',
    method: 'get',
    handler: async (req) => {
      if (process.env.NODE_ENV !== 'development') return unavailable(404, 'Not found')
      const name = located(req, 'name')
      const asset = assetFiles.get(name) ?? homepageReviewAssets.get(name)
      if (!asset) return unavailable(404, 'Not found')
      const [file, type] = asset
      const data = await readFile(resolve(demoDirectory, file))
      return new Response(
        type === 'text/css'
          ? data.toString('utf8').replaceAll('../service-templates/assets/fonts/', './')
          : new Uint8Array(data),
        {
          headers: { ...privacy, 'content-type': type, 'x-content-type-options': 'nosniff' },
        },
      )
    },
  },
  {
    path: '/admin/v1/site-preview/:key',
    method: 'get',
    handler: async (req) => {
      if (process.env.NODE_ENV !== 'development') return unavailable(404, 'Not found')
      if (!canWithMfa(req.user, 'read.content')) {
        if (req.user) return unavailable(403, 'Complete CMS sign-in to view drafts')
        // Keep the preview and its eventual return target on this CMS origin.
        const key = located(req, 'key')
        const destination = previewPath + encodeURIComponent(key)
        return new Response(null, {
          status: 303,
          headers: { ...privacy, location: '/admin/login?redirect=' + encodeURIComponent(destination) },
        })
      }
      try {
        const manifest = await loadSiteManifest()
        const key = located(req, 'key')
        const access = { req, user: req.user, overrideAccess: false, depth: 0 } as const
        const [records, menus, settings] = await Promise.all([
          Promise.all(
            collections.map(async (collection) => ({
              collection,
              docs: (
                await req.payload.find({
                  ...access,
                  collection,
                  draft: true,
                  pagination: false,
                  limit: 0,
                  select: collection === 'article' ? { ...selection, category: true } : selection,
                  sort: '-createdAt',
                })
              ).docs as unknown as Record<string, unknown>[],
            })),
          ),
          req.payload.find({ ...access, collection: 'nav_item', pagination: false, limit: 0 }),
          req.payload.find({ ...access, collection: 'site_settings', limit: 1 }),
        ])
        const entries = Object.entries(manifest.pages)
        const targets = records.flatMap(({ collection, docs }) =>
          docs
            .filter((doc) => doc['workflowStatus'] !== 'archived')
            .map((doc) => {
              const id = str(doc['id'])
              const slug = str(doc['slug'])
              const template = entries.find(
                ([name, spec]) =>
                  spec.collection === collection && (doc['sourceId'] === 'site-demo:' + name || spec.slug === slug),
              )
              const category =
                collection === 'service_category' ? manifest.categories.find((item) => item.slug === slug) : undefined
              const routeKey = template?.[0] ?? `${collection}--${id}`
              const path = category ? `${previewPath}services#${category.anchor}` : previewPath + routeKey
              return {
                id,
                collection,
                path,
                routeKey,
                layout: template?.[1],
                title: str(doc['title']),
                category: str(doc['category']),
                summary: str(doc['summary']),
              }
            }),
        )
        const byKey = new Map(targets.map((target) => [`${target.collection}:${target.id}`, target]))
        const target = targets.find((item) => item.routeKey === key || `${item.collection}--${item.id}` === key)
        if (!target) return unavailable(404, 'CMS draft not found')
        const doc = (await req.payload.findByID({
          ...access,
          collection: target.collection,
          id: target.id,
          draft: true,
          disableErrors: true,
        })) as unknown as Record<string, unknown> | null
        if (!doc) return unavailable(404, 'CMS draft not found')
        const nav = buildNavigation(navInputsFromDocs(menus.docs), {
          now: new Date(),
          resolve: (ref) => byKey.get(ref),
          auto: (source) =>
            targets.filter((item) => item.collection === (source === 'industries' ? 'industry' : 'service_category')),
        })
        const source = pageSource({
          registry: SECTIONS,
          siteUrl: loadEnv(process.env).PUBLIC_SITE_URL,
          now: () => new Date(),
          presetFor: (name) => PRESETS.find((preset) => preset.key === name),
        })
        const snapshot = await source.preview(
          { entityType: target.collection, entityId: target.id },
          doc,
          sqlOf(req.payload),
        )
        const rich = snapshot.sections.find((section) => section.type === 'rich_text')
        const allCopy = copySchema.safeParse(rich?.data).data?.blocks ?? []
        const storedRich = Array.isArray(doc['sections'])
          ? (doc['sections'] as Record<string, unknown>[]).find((section) => section['id'] === rich?.id)
          : undefined
        const originalCount = originalCopyCount(storedRich?.['blockName']) ?? 0
        const blocks = allCopy.slice(originalCount)
        const otherSections = snapshot.sections
          .filter((section) => section !== rich)
          .map((section) => {
            const text = z.object({ text: z.string() }).safeParse(section.data).data?.text
            if (text)
              return renderTextSection(
                section.type === 'direct_summary' ? 'Overview' : section.type.replaceAll('_', ' '),
                [{ kind: 'paragraph', text }],
                section.anchor,
              )
            const list = faqSchema.safeParse(section.data).data?.items
            if (section.type === 'faq' && list)
              return renderTextSection(
                'Frequently asked questions',
                list.flatMap(({ question, answer }) => [
                  { kind: 'heading3' as const, text: question },
                  { kind: 'paragraph' as const, text: answer },
                ]),
                section.anchor,
              )
            const definition = SECTIONS.get(section.type)
            return definition
              ? renderDraftSection(
                  definition.label ?? humanize(section.type),
                  formModelOf(definition),
                  section.data,
                  section.anchor,
                )
              : ''
          })
          .join('')
        const serviceMenu = nav.header.find((item) =>
          item.children?.some((child) =>
            child.children?.some((entry) => entry.href?.startsWith(`${previewPath}services#`)),
          ),
        )
        const catalogue =
          key === 'services'
            ? renderCatalogue(
                (serviceMenu?.children ?? []).map((item) => ({
                  ...item,
                  id: item.children?.[0]?.href?.split('#')[1] ?? item.id,
                })),
                target.path,
              )
            : ''
        const siteSettings = settings.docs[0]
        const logos = logoSelection.safeParse(siteSettings).data?.logos
        const loadLogo = async (id: string | null | undefined) => {
          if (!id) return undefined
          const file = logoFile.safeParse(
            await req.payload.findByID({
              ...access,
              collection: 'media',
              id,
              disableErrors: true,
              select: { filename: true, width: true, height: true },
            }),
          ).data
          return file ? { ...file, src: `/api/media/file/${encodeURIComponent(file.filename)}` } : undefined
        }
        const [logo, footerLogo] = await Promise.all([
          loadLogo(logos?.dark),
          loadLogo(snapshot.design?.homepageRedesign ? logos?.light : undefined),
        ])
        const html = renderSite({
          key,
          assetPath,
          homepage:
            snapshot.template.key === 'page-home'
              ? renderHomepage({
                  h1: snapshot.h1,
                  summary: snapshot.summary,
                  assetPath,
                  sections: snapshot.sections,
                  review: homepageReviewSections,
                  quickStartReview: quickStartDraftCards,
                  redesign: snapshot.design?.homepageRedesign,
                  resolve: (id) => targets.find((item) => item.id === id)?.path,
                  resources: new Map(
                    targets.flatMap((item) => [
                      [item.title, item.path],
                      [item.routeKey, item.path],
                    ]),
                  ),
                  related: snapshot.related,
                  email:
                    z.object({ contacts: z.object({ email: z.email().nullish() }).nullish() }).safeParse(siteSettings)
                      .data?.contacts?.email ?? undefined,
                })
              : undefined,
          main:
            target.collection === 'service' && doc['variant'] === 'quickstart' && !target.layout
              ? renderQuickStart({
                  h1: snapshot.h1,
                  summary: snapshot.summary ?? '',
                  sections: snapshot.sections,
                  resolve: (id) => targets.find((item) => item.id === id)?.path,
                  fallback: (section) => {
                    const definition = SECTIONS.get(section.type)
                    return definition
                      ? renderDraftSection(
                          definition.label ?? humanize(section.type),
                          formModelOf(definition),
                          section.data,
                          section.anchor ?? '',
                        )
                      : ''
                  },
                })
              : undefined,
          homeHref: `${previewPath}index`,
          current: target.path,
          doc,
          layout: target.layout
            ? { layout: target.layout.layout, kinds: target.layout.blocks.map((entry) => entry.kind) }
            : undefined,
          blocks,
          otherSections:
            (originalCount ? renderTextSection('Additional information', allCopy.slice(0, originalCount)) : '') +
            otherSections,
          nav,
          settings: siteSettings,
          logo,
          footerLogo,
          catalogue,
          articles: key === 'blog' ? renderArticles(targets.filter((item) => item.collection === 'article')) : '',
          editHref: `/admin/collections/${target.collection}/${target.id}`,
        })
        return new Response(html, {
          headers: {
            ...privacy,
            'content-type': 'text/html; charset=utf-8',
            'x-content-type-options': 'nosniff',
            'content-security-policy':
              "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
          },
        })
      } catch (error) {
        req.payload.logger.error({
          name: error instanceof Error ? error.name : 'unknown',
          msg: 'CMS site draft could not be rendered',
        })
        return unavailable(503, 'CMS draft preview is temporarily unavailable')
      }
    },
  },
]
