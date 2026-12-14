import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { SOCIAL_NETWORKS } from '@enosis/content-rules'
import { BLOCK_KINDS } from '@enosis/sections'
import { z } from 'zod'

export const previewPath = '/api/admin/v1/site-preview/'
export const assetPath = '/api/admin/v1/site-preview-assets/'
export const demoDirectory = resolve(process.cwd(), '../../design/prototypes/public-demo')
const menu = z.record(z.string(), z.array(z.tuple([z.string(), z.string()])))
const demoBlock = z.object({ kind: z.enum(BLOCK_KINDS), text: z.string() })
const manifest = z.object({
  pages: z.record(
    z.string(),
    z.object({
      collection: z.enum(['page', 'industry', 'case_study', 'service', 'article']),
      slug: z.string(),
      kind: z.string().optional(),
      title: z.string(),
      h1: z.string(),
      summary: z.string(),
      sourceUrl: z.url().optional(),
      category: z.string().optional(),
      blocks: z.array(demoBlock).max(40),
      layout: z.string(),
    }),
  ),
  menus: z.object({ header: menu, footer: menu }),
  categories: z.array(
    z.object({
      label: z.string(),
      slug: z.string(),
      anchor: z.string(),
      services: z.array(z.object({ label: z.string(), slug: z.string() })),
    }),
  ),
  settings: z.object({
    organization: z.object({ displayName: z.string() }),
    contacts: z.object({ email: z.email(), phone: z.string(), address: z.string() }),
    social: z.array(z.object({ network: z.enum(SOCIAL_NETWORKS), url: z.url() })).optional(),
  }),
  sources: z.record(z.string(), z.url()),
})

export type DemoPage = z.infer<typeof manifest>['pages'][string]
type SiteManifest = z.infer<typeof manifest>

export const originalCopyCount = (name: unknown): number | undefined => {
  if (typeof name !== 'string') return undefined
  const count = /\[website-copy:(\d+)\]$/.exec(name)?.[1]
  return count === undefined ? undefined : Number(count)
}

export async function loadSiteManifest(): Promise<SiteManifest> {
  return manifest.parse(JSON.parse(await readFile(resolve(demoDirectory, 'cms-preview.json'), 'utf8')))
}
