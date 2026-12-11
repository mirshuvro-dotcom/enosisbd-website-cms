import { loadPublicWebEnv } from '@enosis/config'
import { z } from 'zod'

const env = loadPublicWebEnv(process.env)

const pagePath = z.string().regex(/^\/(?!\/)[a-z0-9/-]*$/)
const menuHref = z.union([pagePath, z.url({ protocol: /^(https|mailto|tel)$/ })])
const pageSchema = z.object({
  path: pagePath,
  entityType: z.string().optional(),
  template: z.object({ key: z.string() }),
  design: z
    .object({
      slug: z.string(),
      key: z.string().optional(),
      copyOffset: z.number().int().min(0),
      homepageRedesign: z.boolean().optional(),
    })
    .optional(),
  h1: z.string().min(1),
  summary: z.string().optional(),
  seo: z.object({
    title: z.string(),
    description: z.string(),
    openGraph: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
    canonical: z.url({ protocol: /^https?$/ }),
    robots: z.string().optional(),
  }),
  sections: z.array(
    z.object({
      id: z.string().optional(),
      anchor: z.string().optional(),
      heading: z.string().optional(),
      type: z.string(),
      data: z.unknown(),
    }),
  ),
  links: z.record(z.string(), z.object({ path: pagePath, title: z.string() })).default({}),
  related: z
    .record(z.string(), z.object({ items: z.array(z.object({ path: pagePath, title: z.string() })) }))
    .default({}),
})

export type PublishedPage = z.infer<typeof pageSchema>
type MenuItem = { id: string; label: string; href?: string | undefined; children?: MenuItem[] | undefined }
const menuItemSchema: z.ZodType<MenuItem> = z.lazy(() =>
  z.object({
    id: z.string().default(''),
    label: z.string(),
    href: menuHref.optional(),
    children: z.array(menuItemSchema).optional(),
  }),
)
const navigationSchema = z.object({
  header: z.array(menuItemSchema),
  utility: z.array(menuItemSchema),
  footer: z.array(menuItemSchema),
})
const siteShellSchema = z.object({
  navigation: navigationSchema.nullable(),
  settings: z.unknown(),
  pages: z.array(
    z.object({
      path: pagePath,
      collection: z.string(),
      title: z.string(),
      summary: z.string().optional(),
      category: z.string().optional(),
      slug: z.string().optional(),
      designKey: z.string().optional(),
    }),
  ),
})
export type SiteShell = z.infer<typeof siteShellSchema>

type Resolution =
  | { status: 200; page: PublishedPage }
  | { status: 301 | 302 | 307 | 308; location: string }
  | { status: 404 | 410 | 503 }

function request(path: string) {
  return fetch(new URL('/api/public/v1/' + path, env.CMS_CONTENT_ORIGIN), {
    cache: 'no-store',
    redirect: 'manual',
    signal: AbortSignal.timeout(6000),
  })
}

export async function resolvePage(path: string): Promise<Resolution> {
  try {
    const response = await request('routes/resolve?' + new URLSearchParams({ path }).toString())
    const { status } = response
    if (status === 404 || status === 410) return { status }
    if (status === 301 || status === 302 || status === 307 || status === 308) {
      const location = pagePath.parse(response.headers.get('location'))
      return { status, location }
    }
    if (status === 200) {
      const page = pageSchema.parse(await response.json())
      if (page.path === path) return { status, page }
    }
  } catch {
    return { status: 503 }
  }
  return { status: 503 }
}

export async function loadSiteShell(): Promise<SiteShell | null> {
  try {
    const response = await request('site-shell')
    return response.ok ? siteShellSchema.parse(await response.json()) : null
  } catch {
    return null
  }
}

const directSummary = z.object({ text: z.string().min(1) })
export function companySummary(page: PublishedPage): string | undefined {
  const block = page.sections.find((section) => section.type === 'direct_summary')
  return directSummary.safeParse(block?.data).data?.text ?? page.summary
}
