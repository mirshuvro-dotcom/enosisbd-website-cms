import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { loadEnv } from '@enosis/config'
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
  const service = (await payload.find({ ...options, where: { sourceId: { equals: content.sourceId } }, limit: 1 }))
    .docs[0]
  if (!service) throw new Error(`Service ${content.sourceId} not found. Run \`pnpm import:seed --apply\` first.`)
  const prior = Array.isArray(service['sections']) ? service['sections'] : []
  if (prior.length > 0) {
    process.stdout.write('The service draft already has sections. Existing content was kept.\n')
  } else {
    if (service['workflowStatus'] !== 'draft')
      throw new Error('The service is in review or live. Create an editable draft before importing.')
    const contact = (
      await payload.find({ ...options, collection: 'page', where: { pageKind: { equals: 'contact' } }, limit: 1 })
    ).docs[0]
    if (!contact) throw new Error('Create the draft Contact page first: the calls to action point to it.')
    const target = String(contact.id)
    const sections = content.sections.map((s) => ({
      ...s,
      schemaVersion: 1,
      payload: {
        ...s.payload,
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
