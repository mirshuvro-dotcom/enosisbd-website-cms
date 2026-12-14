import { resolve } from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'
import { loadEnv, parseDevMfaExemptEmails } from '@enosis/config'
import { configureDevMfaExemption } from './auth/mfa'
import { collections } from './collections'
import { impactEndpoint } from './impact/endpoint'
import { previewEndpoints } from './preview/endpoints'
import { cmsSiteEndpoints } from './preview/site-endpoints'
import { publicContentEndpoints } from './public-content/endpoints'
import { workflowEndpoints } from './workflow/endpoints'
import { migrations } from './migrations'

// The only place the environment is read (AGENTS.md). Fails fast naming any invalid variable.
const env = loadEnv(process.env)
configureDevMfaExemption(parseDevMfaExemptEmails(env.DEV_MFA_EXEMPT_EMAILS)) // [] unless a local-only allow-list passed validation

export default buildConfig({
  secret: env.PAYLOAD_SECRET,
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URI },
    schemaName: 'cms', // editorial tables live in the cms schema (db/reference-schema.sql)
    idType: 'uuid',
    push: false, // schema changes ONLY via reviewed migrations (AGENTS.md: forward-only)
    migrationDir: resolve(process.cwd(), 'src/migrations'), // where `pnpm db create` writes (run from apps/cms)
    prodMigrations: migrations, // explicit list: what `pnpm db up` applies
  }),
  admin: {
    theme: 'light', // one readable palette; the derived dark palette was hard to read (ADMN-02 feedback)
    // Keep the checked-in map stable during dev renders. Regenerate with `pnpm db importmap` after component changes.
    importMap: { autoGenerate: false, baseDir: resolve(process.cwd(), 'src') },
    components: {
      beforeNavLinks: ['/admin/WorkflowNav#WorkflowNav'], // permission-aware workflow entries, above the content groups
      views: {
        dashboard: { Component: '/admin/Dashboard#Dashboard' }, // role-aware home: what needs me, recent work, where to start (ADMN-01)
        login: { Component: '/admin/LoginView#LoginView' }, // adds the authentication-code field (AUTH-02)
        mfa: { Component: '/admin/MfaEnrolView#MfaEnrolView', path: '/mfa' },
        review: { Component: '/admin/ReviewQueueView#ReviewQueueView', path: '/review' }, // WFL-02
        publish: { Component: '/admin/PublishView#PublishView', path: '/publish' }, // ADMN-01
        drafts: { Component: '/admin/DraftsView#DraftsView', path: '/drafts' }, // ADMN-01
        history: { Component: '/admin/HistoryView#HistoryView', path: '/history' }, // ADMN-01
      },
    },
  },
  editor: lexicalEditor(),
  sharp, // image derivatives for the media collection (MED-01)
  collections,
  plugins: [
    // MED-01 storage: originals and derivatives go to S3-compatible object storage (MinIO locally). Payload keeps serving them through its
    // own access-controlled route (`disablePayloadAccessControl` stays off), so originals stay private; public delivery is the CDN step.
    s3Storage({
      collections: { media: true },
      bucket: env.S3_BUCKET,
      config: {
        endpoint: env.S3_ENDPOINT,
        region: env.S3_REGION,
        forcePathStyle: true, // MinIO and most S3-compatible stores address buckets by path
        credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
      },
    }),
  ],
  endpoints: [
    impactEndpoint,
    ...workflowEndpoints,
    ...previewEndpoints,
    ...cmsSiteEndpoints,
    ...publicContentEndpoints,
  ],
  typescript: { autoGenerate: false },
})
