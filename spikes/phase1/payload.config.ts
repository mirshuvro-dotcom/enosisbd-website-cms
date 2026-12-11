import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { Block, Access, CollectionConfig, Endpoint } from 'payload'
import { REGISTRY, validateSection } from './sections'
import { publishBatch } from './publish'

const has = (u: any, ...r: string[]) => !!u && r.some((x) => u.roles?.includes(x))
const editorOrAdmin: Access = ({ req }) => has(req.user, 'editor')
const readAuthed: Access = ({ req }) => !!req.user

// blocks generated FROM the registry (no hand-written duplicates)
const blocks: Block[] = Object.entries(REGISTRY).map(([slug, r]) => ({
  slug,
  fields: [
    { name: 'variant', type: 'select', options: [...r.variants] },
    { name: 'enabled', type: 'checkbox', defaultValue: true },
    { name: 'data', type: 'json', validate: (val: any, { siblingData }: any) => validateSection(slug, siblingData?.variant, val) },
  ],
}))

const Users: CollectionConfig = {
  slug: 'users', auth: true,
  access: { read: readAuthed, create: ({ req }) => has(req.user, 'administrator'), update: ({ req }) => has(req.user, 'administrator'), delete: ({ req }) => has(req.user, 'administrator') },
  fields: [{ name: 'roles', type: 'select', hasMany: true, options: ['administrator', 'editor', 'subject_reviewer', 'seo_reviewer', 'publisher', 'analyst'], required: true }],
}
const Services: CollectionConfig = {
  slug: 'services', versions: { drafts: true, maxPerDoc: 50 },
  access: { read: readAuthed, create: editorOrAdmin === undefined ? undefined : ({ req }) => has(req.user, 'editor'), update: ({ req }) => has(req.user, 'editor', 'seo_reviewer', 'publisher'), delete: () => false },
  hooks: { beforeChange: [({ data, req }) => {
    // native publish must not be a back door (T06): only publisher may set _status=published
    if (data?._status === 'published' && !has(req.user, 'publisher')) { const e: any = new Error('Forbidden: only Publisher may publish'); e.status = 403; throw e }
    return data
  }] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'h1', type: 'text' },
    { name: 'variant', type: 'select', options: ['standard', 'technical', 'conversion'], defaultValue: 'standard' },
    { name: 'seo', type: 'group', fields: [
      { name: 'metaTitle', type: 'text' },
      { name: 'canonicalOverride', type: 'text', access: { create: ({ req }) => has(req.user, 'seo_reviewer'), update: ({ req }) => has(req.user, 'seo_reviewer') } },
    ] },
    { name: 'sections', type: 'blocks', blocks },
  ],
}
const publish: Endpoint = { path: '/publish', method: 'post', handler: async (req) => {
  if (!has(req.user, 'publisher')) return Response.json({ title: 'Forbidden' }, { status: 403 })
  const body: any = await (req as any).json()
  const res = await publishBatch(req.payload, body.ids as string[], req.user!.id as any, body.key)
  return Response.json(res.body, { status: res.status })
} }

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? (() => { throw new Error('PAYLOAD_SECRET is required') })(),
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI! }, push: true }),
  editor: lexicalEditor(),
  collections: [Users, Services],
  endpoints: [publish],
  typescript: { autoGenerate: false },
})
