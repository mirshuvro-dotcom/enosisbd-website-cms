import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { withPayload } from '@payloadcms/next/withPayload'

// Next only reads .env from this folder; the repo keeps ONE .env at the root (docker stack + db CLI use it too).
// loadEnvFile never overrides variables already set, so a real environment (CI, hosting) always wins.
const rootEnv = fileURLToPath(new URL('../../.env', import.meta.url))
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv)

/** Next.js hosts the Payload admin and REST API (doc 02). The public site (apps/web) is a separate app. */
export default withPayload({
  transpilePackages: ['@enosis/config', '@enosis/content-rules'], // workspace packages ship TypeScript source
  poweredByHeader: false,
  reactStrictMode: true,
  // The CMS app has no public pages (the public site is apps/web); the bare origin goes to the admin.
  redirects: () => Promise.resolve([{ source: '/', destination: '/admin', permanent: false }]),
  agentRules: false, // do not let the dev server write an AGENTS.md next to ours
  experimental: { agentUpgrade: false },
})
