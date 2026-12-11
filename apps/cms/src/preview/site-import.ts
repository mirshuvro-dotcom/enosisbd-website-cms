import { getPayload } from 'payload'
import { loadEnv } from '@enosis/config'
import config from '../payload.config'
import { loadSiteManifest, originalCopyCount, type DemoPage } from './site-manifest'
import { copySchema } from './site-content'

const env = loadEnv(process.env)
const connection = new URL(env.DATABASE_URI)
if (env.NODE_ENV === 'production' || !['127.0.0.1', 'localhost', '[::1]'].includes(connection.hostname)) {
  throw new Error('The design draft importer requires a local development database.')
}
const apply = process.argv.includes('--apply')
const resumeHeader = process.argv.includes('--resume-header')
const manifest = await loadSiteManifest()
const payload = await getPayload({ config })
const context = { auditReason: 'Local CMS website preview draft import' }
const store = { overrideAccess: true, depth: 0, context, draft: true } as const
const collections = ['page', 'service', 'industry', 'case_study', 'service_category', 'article'] as const
type Collection = (typeof collections)[number]
type RecordBody = Record<string, unknown>
const str = (value: unknown) => (typeof value === 'string' ? value : '')
const counts = { created: 0, enriched: 0, preserved: 0, menuItems: 0, siteSettings: 0 }

function pageCopy(spec: DemoPage): RecordBody {
  return {
    h1: spec.h1,
    summary: spec.summary,
    sections: [
      { blockType: 'rich_text', variant: 'prose', schemaVersion: 1, enabled: true, payload: { blocks: spec.blocks } },
    ],
  }
}

try {
  const records = new Map<string, RecordBody>()
  for (const collection of collections) {
    const rows = (await payload.find({ ...store, collection, limit: 0, pagination: false }))
      .docs as unknown as RecordBody[]
    for (const doc of rows) records.set(`${collection}:${str(doc['slug'])}`, doc)
  }
  for (const [key, spec] of Object.entries(manifest.pages)) {
    const lookup = `${spec.collection}:${spec.slug}`
    const existing = records.get(lookup)
    if (existing) {
      const sections = Array.isArray(existing['sections']) ? (existing['sections'] as RecordBody[]) : []
      const rich = sections.find((section) => section['blockType'] === 'rich_text')
      const prior = copySchema.safeParse(rich?.['payload']).data?.blocks
      const alreadyFits =
        prior?.length === spec.blocks.length && spec.blocks.every((block, i) => block.kind === prior[i]?.kind)
      const canExtend =
        !rich ||
        (prior &&
          originalCopyCount(rich['blockName']) === undefined &&
          !rich['sharedBlock'] &&
          prior.length + spec.blocks.length <= 40)
      if (existing['workflowStatus'] === 'draft' && spec.blocks.length > 0 && !alreadyFits && canExtend) {
        counts.enriched++
        if (apply) {
          const copy = pageCopy(spec)
          const next =
            rich && prior
              ? sections.map((section) =>
                  section === rich
                    ? {
                        ...section,
                        blockName: `${str(section['blockName']) || 'Website copy'} [website-copy:${String(prior.length)}]`,
                        payload: { blocks: [...prior, ...spec.blocks] },
                      }
                    : section,
                )
              : [...sections, ...(copy['sections'] as RecordBody[])]
          const data = {
            h1: existing['h1'] || copy['h1'],
            summary: existing['summary'] || copy['summary'],
            sections: next,
            sourceId: existing['sourceId'] || `site-demo:${key}`,
          }
          await payload.update({
            ...store,
            collection: spec.collection,
            id: str(existing['id']),
            context: { ...context, ifMatch: existing['versionNo'] },
            data,
          })
        }
      } else counts.preserved++
      continue
    }
    if (spec.collection !== 'page' && spec.collection !== 'case_study' && spec.collection !== 'article')
      throw new Error(`Seed the workbook first: missing ${lookup}.`)
    counts.created++
    if (!apply) continue
    const data = {
      ...(spec.blocks.length ? pageCopy(spec) : { h1: spec.h1, summary: spec.summary }),
      internalName: spec.title,
      title: spec.title,
      slug: spec.slug,
      sourceId: `site-demo:${key}`,
      seo: { metaTitle: spec.title, metaDescription: spec.summary, indexPolicy: 'noindex' },
      ...(spec.collection === 'page'
        ? { pageKind: spec.kind ?? 'company', templateKey: 'page-' + (spec.kind ?? 'company') }
        : spec.collection === 'article'
          ? { templateKey: 'article-detail', category: spec.category }
          : { templateKey: 'case-study-detail', isAnonymized: true, sourceUrl: spec.sourceUrl }),
    }
    const created = (await payload.create({ ...store, collection: spec.collection, data })) as unknown as RecordBody
    records.set(lookup, created)
  }

  const settings = await payload.find({ collection: 'site_settings', limit: 1, depth: 0, overrideAccess: true })
  if (!settings.docs.length) {
    counts.siteSettings++
    if (apply)
      await payload.create({ collection: 'site_settings', data: manifest.settings, overrideAccess: true, context })
  }

  type Location = 'header' | 'footer' | 'utility'
  const existingNav = (
    await payload.find({ collection: 'nav_item', limit: 0, pagination: false, depth: 0, overrideAccess: true })
  ).docs as unknown as RecordBody[]
  const canSeed = (location: Location) =>
    (location === 'header' && resumeHeader) || !existingNav.some((row) => row['location'] === location)

  function target(url: string): RecordBody {
    if (/^https:\/\//.test(url)) return { targetType: 'external', externalUrl: url }
    const [file, fragment] = url.split('#')
    const category = fragment && manifest.categories.find((row) => row.anchor === fragment)
    const spec = manifest.pages[file?.replace(/\.html$/, '') ?? '']
    const collection = category ? 'service_category' : spec?.collection
    const slug = category ? category.slug : spec?.slug
    if (!collection || !slug) throw new Error(`Unknown demo link target ${url}.`)
    return relation(collection, slug)
  }

  function relation(collection: Collection, slug: string): RecordBody {
    const id = records.get(`${collection}:${slug}`)?.['id']
    if (apply && !id) throw new Error(`Missing navigation target ${collection}:${slug}.`)
    return { targetType: 'internal', target: { relationTo: collection, value: id } }
  }

  async function navItem(location: Location, label: string, position: number, data: RecordBody, parent?: string) {
    const existing =
      location === 'header' && resumeHeader
        ? existingNav.find(
            (row) =>
              row['location'] === location &&
              row['label'] === label &&
              row['position'] === position &&
              str(row['parent']) === (parent ?? ''),
          )
        : undefined
    if (existing) return str(existing['id'])
    counts.menuItems++
    if (!apply) return undefined
    const item = (await payload.create({
      collection: 'nav_item',
      overrideAccess: true,
      context,
      data: { location, label, position, enabled: true, ...data, ...(parent ? { parent } : {}) },
    })) as { id: string }
    return item.id
  }

  for (const location of ['header', 'footer'] as const) {
    if (!canSeed(location)) continue
    for (const [groupIndex, [heading, links]] of Object.entries(manifest.menus[location]).entries()) {
      const parent = await navItem(location, heading, groupIndex, { targetType: 'group' })
      for (const [index, [label, url]] of links.entries()) await navItem(location, label, index, target(url), parent)
      if (location === 'header' && heading === 'Services') {
        for (const [index, category] of manifest.categories.entries()) {
          const group = await navItem(location, category.label, index + links.length, { targetType: 'group' }, parent)
          await navItem(location, 'View category', 0, relation('service_category', category.slug), group)
          for (const [position, service] of category.services.entries())
            await navItem(
              location,
              service.slug === 'conversational-ai-and-chatbot-development'
                ? 'Conversational AI & Chatbot Development'
                : service.label,
              position + 1,
              relation('service', service.slug),
              group,
            )
        }
      }
    }
  }
  if (canSeed('footer')) {
    await navItem('footer', 'Corporate website', 10, target(manifest.sources['company'] ?? ''))
    await navItem('footer', 'Public project portfolio', 11, target(manifest.sources['projects'] ?? ''))
    await navItem('footer', 'Privacy enquiries', 12, {
      targetType: 'external',
      externalUrl: 'mailto:' + manifest.settings.contacts.email + '?subject=Privacy%20enquiry',
    })
  }
  if (canSeed('utility')) await navItem('utility', 'Let’s Talk →', 0, target('contact.html'))
  process.stdout.write(JSON.stringify({ applied: apply, ...counts }) + '\n')
} finally {
  await payload.destroy()
}
