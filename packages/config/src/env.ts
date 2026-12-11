import { z } from 'zod'

const secret = z.string().min(32, 'must be at least 32 characters')

/** Single schema for every runtime setting (PLT-02). Validated once at boot; never read process.env elsewhere. */
const LOOPBACK = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])
const hostOf = (value: string | undefined): string | null => {
  try {
    return value ? new URL(value).hostname.toLowerCase() : null
  } catch {
    return null
  }
}

/** Parses the exemption list: trimmed, lower-cased, de-duplicated, blanks dropped. */
export const parseDevMfaExemptEmails = (value: string | undefined): string[] => [
  ...new Set(
    (value ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ),
]

/**
 * Why the MFA exemption must not be active, or [] when it is unset/allowed. Fails closed: the exemption needs ALL of
 * NODE_ENV development|test, a loopback database host and a loopback public site URL. Anything unparseable counts as shared.
 */
export function devMfaExemptionProblems(env: {
  NODE_ENV?: string | undefined
  DATABASE_URI?: string | undefined
  PUBLIC_SITE_URL?: string | undefined
  DEV_MFA_EXEMPT_EMAILS?: string | undefined
}): string[] {
  if (parseDevMfaExemptEmails(env.DEV_MFA_EXEMPT_EMAILS).length === 0) return []
  const problems: string[] = []
  if (env.NODE_ENV !== 'development' && env.NODE_ENV !== 'test')
    problems.push('is only allowed when NODE_ENV is development or test')
  const db = hostOf(env.DATABASE_URI?.replace(/^postgres(ql)?:/, 'http:'))
  if (!db || !LOOPBACK.has(db)) problems.push('is only allowed with a local (loopback) database')
  const site = hostOf(env.PUBLIC_SITE_URL)
  if (!site || !LOOPBACK.has(site)) problems.push('is only allowed with a local (loopback) PUBLIC_SITE_URL')
  return problems
}

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URI: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgres:// URI'),
    PAYLOAD_SECRET: secret,
    PREVIEW_SECRET: secret,
    WEBHOOK_SECRET: secret,
    PUBLIC_SITE_URL: z.url(),
    // Alert gateway (chat/pager) receiving JSON `{alerts}`; unset = alerts go to the structured log only (OPS-01).
    ALERT_WEBHOOK_URL: z.url().optional(),
    // Where the CMS posts signed cache-invalidation webhooks (PUB-03). Unset = the worker reports events as undeliverable instead of dropping them.
    WEB_WEBHOOK_URL: z.url().optional(),
    S3_ENDPOINT: z.url(),
    S3_BUCKET: z.string().min(1),
    S3_REGION: z.string().min(1).default('us-east-1'),
    S3_ACCESS_KEY_ID: z.string().min(1),
    S3_SECRET_ACCESS_KEY: z.string().min(1),
    SMTP_HOST: z.string().min(1),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535),
    // Only read by `pnpm db create-admin` (first-administrator bootstrap, AUTH-02). Leave unset in normal operation and remove after use.
    ADMIN_BOOTSTRAP_EMAIL: z.email().optional(),
    ADMIN_BOOTSTRAP_PASSWORD: z.string().min(12, 'must be at least 12 characters').optional(),
    // LOCAL DEVELOPMENT ONLY: comma-separated accounts that may sign in without the authenticator code. Default empty = off.
    // Boot fails if it is set outside an isolated local environment (see `devMfaExemptionProblems`). Never set it in shared environments.
    DEV_MFA_EXEMPT_EMAILS: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    for (const message of devMfaExemptionProblems(env))
      ctx.addIssue({ code: 'custom', path: ['DEV_MFA_EXEMPT_EMAILS'], message })
  })
export type Env = z.infer<typeof envSchema>

const publicWebEnvSchema = z.object({
  CMS_CONTENT_ORIGIN: z.url({ protocol: /^https?$/ }).default('http://localhost:3001'),
})

/** Keep the public web process independent of the CMS environment and its credentials. */
export function loadPublicWebEnv(source: Record<string, string | undefined>) {
  const parsed = publicWebEnvSchema.safeParse(source)
  if (!parsed.success) throw new Error('CMS_CONTENT_ORIGIN must be an HTTP(S) URL')
  return parsed.data
}

/** Fails fast. The error names variables and rules only — never the offending values (they may be secrets). */
export function loadEnv(source: Record<string, string | undefined>): Env {
  const parsed = envSchema.safeParse(source)
  if (parsed.success) return parsed.data
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`)
  throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`)
}
