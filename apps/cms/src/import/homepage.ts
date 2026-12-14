import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { loadEnv } from '@enosis/config'
import { getPayload } from 'payload'
import { z } from 'zod'
import config from '../payload.config'
import { quickStartDraftCards } from '../preview/homepage-review'

const env = loadEnv(process.env)
const host = new URL(env.DATABASE_URI).hostname
if (env.NODE_ENV === 'production' || !['localhost', '127.0.0.1', '[::1]'].includes(host))
  throw new Error('The homepage seed is limited to a local development database.')

const seed = z
  .object({
    h1: z.string().min(1),
    summary: z.string().min(1),
    seo: z.object({
      metaTitle: z.string(),
      metaDescription: z.string(),
      ogTitle: z.string(),
      ogDescription: z.string(),
    }),
    sections: z.array(
      z.object({
        blockType: z.string(),
        variant: z.string(),
        anchor: z.string(),
        blockName: z.string(),
        enabled: z.boolean(),
        payload: z.record(z.string(), z.unknown()),
      }),
    ),
  })
  .parse(JSON.parse(await readFile(resolve('../../data/seed/homepage-redesign.json'), 'utf8')))

const payload = await getPayload({ config })
const options = { collection: 'page', depth: 0, draft: true, overrideAccess: true } as const
const apply = process.argv.includes('--apply')
try {
  const records = await payload.find({ ...options, where: { pageKind: { equals: 'home' } }, limit: 2 })
  if (records.totalDocs > 1)
    throw new Error('More than one Home page exists; select the canonical record before importing.')
  const current = records.docs[0]
  const prior = (Array.isArray(current?.['sections']) ? current['sections'] : []) as Record<string, unknown>[]
  if (prior.some((section) => section['blockType'] === 'hero')) {
    process.stdout.write('The Home draft already has a hero. Existing content was kept.\n')
  } else {
    if (current && current['workflowStatus'] !== 'draft')
      throw new Error('The Home record is in review or live. Create an editable draft before importing.')
    const contacts = (await payload.find({ ...options, where: { pageKind: { equals: 'contact' } }, limit: 1 })).docs[0]
    const work = (await payload.find({ ...options, where: { slug: { equals: 'project-examples' } }, limit: 1 })).docs[0]
    if (!contacts) throw new Error('Create the draft Contact page before seeding the homepage.')
    const services = await payload.find({
      ...options,
      collection: 'service',
      where: { sourceId: { in: quickStartDraftCards.map(({ sourceId }) => sourceId) } },
      select: { sourceId: true },
      limit: quickStartDraftCards.length,
    })
    const serviceIds = new Map(services.docs.map(({ sourceId, id }) => [sourceId, String(id)]))
    const quickStartCards = quickStartDraftCards.flatMap(({ sourceId, ...card }) => {
      const serviceRef = serviceIds.get(sourceId)
      return serviceRef ? [{ ...card, serviceRef }] : []
    })
    const primary = { label: 'Discuss Your Project', targetRef: String(contacts.id) }
    const sections = seed.sections.map((section) => ({
      ...section,
      schemaVersion: 1,
      payload: {
        ...section.payload,
        ...(section.blockType === 'hero'
          ? { primary, ...(work ? { secondary: { label: 'Explore Our Work', targetRef: String(work.id) } } : {}) }
          : {}),
        ...(section.blockType === 'cta_block' ? { cta: primary } : {}),
        ...(section.anchor === 'quick-start' && quickStartCards.length === quickStartDraftCards.length
          ? { quickStartCards }
          : {}),
      },
    }))
    const replacements = new Set(sections.map(({ blockType }) => blockType))
    const data = {
      h1: seed.h1,
      summary: seed.summary,
      seo: { ...(current?.['seo'] as object | undefined), ...seed.seo },
      sections: [...sections, ...prior.filter((section) => !replacements.has(String(section['blockType'])))],
    }
    if (apply) {
      const version = z.number().int().safeParse(current?.['versionNo']).data
      const context = { auditReason: 'Homepage redesign local draft import', ifMatch: version }
      if (current) await payload.update({ ...options, id: current.id, context, data })
      else
        await payload.create({
          ...options,
          context,
          data: {
            ...data,
            title: 'Enosis Solutions',
            internalName: 'Home',
            slug: 'home',
            pageKind: 'home',
            templateKey: 'page-home',
            isSingleton: true,
            sourceId: 'site-demo:index',
          },
        })
    }
    process.stdout.write(
      `${apply ? 'Applied' : 'Planned'} ${String(sections.length)} homepage sections ${current ? 'as a new version of the existing draft' : 'in a new Home draft'}.\n`,
    )
  }
} finally {
  await payload.destroy()
}
