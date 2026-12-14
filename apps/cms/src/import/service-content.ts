import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { loadEnv } from '@enosis/config'
import { serviceTemplateKey, variantForCategory } from '@enosis/content-rules'
import { getPayload } from 'payload'
import { z } from 'zod'
import config from '../payload.config'

/**
 * Owner-supplied page content for one imported service (draft only). `pnpm import:service-content <file in data/seed>` plans;
 * add `--apply` to write. Local development database only, like the homepage seed. Never publishes, never overwrites sections.
 */
const env = loadEnv(process.env)
const host = new URL(env.DATABASE_URI).hostname
if (env.NODE_ENV === 'production' || !['localhost', '127.0.0.1', '[::1]'].includes(host))
  throw new Error('This content import is limited to a local development database.')

const name = process.argv.slice(2).find((a) => !a.startsWith('--'))
if (!name || !/^[a-z0-9-]+\.json$/.test(name))
  throw new Error('Pass the seed file name, e.g. ai-readiness-assessment.json')

const content = z
  .object({
    sourceId: z.string().min(1),
    serviceSlug: z.string().min(1),
    create: z
      .object({ name: z.string().min(1), categorySlug: z.string().min(1), primaryKeyword: z.string().optional() })
      .optional(),
    relatedSourceIds: z.array(z.string()).default([]),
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
  .parse(JSON.parse(await readFile(resolve('../../data/seed', name), 'utf8')))

const payload = await getPayload({ config })
const options = { collection: 'service', depth: 0, draft: true, overrideAccess: true } as const
const apply = process.argv.includes('--apply')
try {
  let service = (await payload.find({ ...options, where: { sourceId: { equals: content.sourceId } }, limit: 1 }))
    .docs[0]
  if (!service && !content.create)
    throw new Error(`Service ${content.sourceId} not found. Run \`pnpm import:seed --apply\` first.`)
  if (!service && content.create) {
    const category = (
      await payload.find({
        ...options,
        collection: 'service_category',
        where: { slug: { equals: content.create.categorySlug } },
        limit: 1,
      })
    ).docs[0]
    if (!category)
      throw new Error(`Category ${content.create.categorySlug} not found. Run \`pnpm import:seed --apply\` first.`)
    const variant = variantForCategory(content.create.categorySlug)
    const count = (await payload.count({ ...options, where: { category: { equals: category.id } } })).totalDocs
    process.stdout.write(
      `Service ${content.sourceId} does not exist: ${apply ? 'creating' : 'would create'} a draft.\n`,
    )
    if (apply)
      service = await payload.create({
        ...options,
        context: { auditReason: `Owner-supplied new service ${content.sourceId}` },
        data: {
          internalName: content.create.name,
          title: content.create.name,
          slug: content.serviceSlug,
          sourceId: content.sourceId,
          category: category.id,
          variant,
          templateKey: serviceTemplateKey(variant),
          displayOrder: count + 1,
          primaryKeyword: content.create.primaryKeyword,
        },
      })
  }
  if (!service) {
    process.stdout.write(`Planned the service and ${String(content.sections.length)} sections.\n`)
    process.exit(0)
  }
  const prior = Array.isArray(service['sections']) ? service['sections'] : []
  const replace = process.argv.includes('--replace')
  if (prior.length > 0 && !replace) {
    process.stdout.write(
      'The service draft already has sections. Existing content was kept (add --replace to overwrite a draft).\n',
    )
  } else {
    if (service['workflowStatus'] !== 'draft')
      throw new Error('The service is in review or live. Create an editable draft before importing.')
    const contact = (
      await payload.find({ ...options, collection: 'page', where: { pageKind: { equals: 'contact' } }, limit: 1 })
    ).docs[0]
    if (!contact) throw new Error('Create the draft Contact page first: the calls to action point to it.')
    const target = String(contact.id)
    const pinned: { targetRef: string }[] = []
    for (const sourceId of content.relatedSourceIds) {
      const related = (await payload.find({ ...options, where: { sourceId: { equals: sourceId } }, limit: 1 })).docs[0]
      if (related) pinned.push({ targetRef: String(related.id) })
    }
    const sections = content.sections.map((s) => ({
      ...s,
      schemaVersion: 1,
      payload: {
        ...s.payload,
        ...(s.blockType === 'related_services' ? { pinned } : {}),
        ...(s.blockType === 'hero' ? { primary: { label: 'Book a 30-minute discovery call', targetRef: target } } : {}),
        ...(s.blockType === 'cta_block' ? { cta: { ...(s.payload['cta'] as object), targetRef: target } } : {}),
      },
    }))
    if (apply) {
      const context = {
        auditReason: `Owner-supplied page content for ${content.sourceId}`,
        ifMatch: z.number().int().safeParse(service['versionNo']).data,
      }
      await payload.update({
        ...options,
        id: service.id,
        context,
        data: {
          h1: content.h1,
          summary: content.summary,
          seo: { ...(service['seo'] as object | undefined), ...content.seo },
          sections,
        },
      })
    }
    process.stdout.write(
      `${apply ? 'Applied' : 'Planned'} ${String(sections.length)} sections for ${content.serviceSlug}.\n`,
    )
  }
} finally {
  await payload.destroy()
}
