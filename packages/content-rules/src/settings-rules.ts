/**
 * Site settings rules (SET-01, GLB-01..03). PURE: no Payload, no I/O. One implementation, used by the collection hooks and the
 * publisher. Nothing here invents organisation facts: every value is entered by an editor, and an empty value is simply absent.
 */
export const SOCIAL_NETWORKS = ['linkedin', 'x', 'facebook', 'youtube', 'github', 'instagram'] as const
type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]

/** Hosts a profile link for each network may point at (exact host or a subdomain of it). */
const SOCIAL_HOSTS: Record<SocialNetwork, readonly string[]> = {
  linkedin: ['linkedin.com'],
  x: ['x.com', 'twitter.com'],
  facebook: ['facebook.com'],
  youtube: ['youtube.com'],
  github: ['github.com'],
  instagram: ['instagram.com'],
}

export const NOTICE_SEVERITIES = ['info', 'warning', 'critical'] as const
export const NOTICE_MAX = 5
export const NOTICE_TEXT_MAX = 240
export const SOCIAL_MAX = 8

/** Feature flags. Integration-related flags (third-party services, CRM-backed gating) are Administrator-only (doc 06 §1). */
export const FEATURE_FLAGS = ['search', 'chatbot', 'resourceGating', 'campaignBanner'] as const
export type FeatureFlag = (typeof FEATURE_FLAGS)[number]
/** PROPOSED default: chatbot (third-party service) and resource gating (forms/CRM) are integration flags. */
export const INTEGRATION_FLAGS: readonly FeatureFlag[] = ['chatbot', 'resourceGating']

/** Open Graph images: formats every major crawler renders (AVIF is not), at least the common 1200x630 card. PROPOSED default. */
export const OG_IMAGE_KINDS = ['jpeg', 'png', 'webp'] as const
export const OG_MIN_WIDTH = 1200
export const OG_MIN_HEIGHT = 630
const LOGO_KINDS = ['jpeg', 'png', 'webp', 'avif'] as const

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/
const PHONE = /^\+?[0-9][0-9 ()-]{4,22}[0-9]$/

export interface MediaRef {
  kind: string | null
  width?: number | null
  height?: number | null
}
export interface SettingsInput {
  contacts?: { email?: string | null; phone?: string | null } | null
  social?: readonly { network?: string | null; url?: string | null }[] | null
  notices?:
    | readonly {
        message?: string | null
        severity?: string | null
        startsAt?: string | null
        endsAt?: string | null
      }[]
    | null
  logos?: Readonly<Record<string, MediaRef | null | undefined>> | null
  defaultOgImage?: MediaRef | null
}

const isHttpsUrlOnHost = (raw: string, hosts: readonly string[]): boolean => {
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    return false
  }
  if (u.protocol !== 'https:' || u.username !== '' || u.password !== '') return false
  const h = u.hostname.toLowerCase()
  return hosts.some((x) => h === x || h.endsWith(`.${x}`))
}

const time = (v: string | null | undefined): number | null => {
  if (!v) return null
  const t = Date.parse(v)
  return Number.isNaN(t) ? Number.NaN : t
}

/** All problems with a settings draft, as editor-readable strings (empty = valid). */
export function settingsIssues(s: SettingsInput): string[] {
  const out: string[] = []
  const email = s.contacts?.email?.trim()
  if (email && !EMAIL.test(email)) out.push('The contact email is not a valid address.')
  const phone = s.contacts?.phone?.trim()
  if (phone && !PHONE.test(phone))
    out.push('The contact phone number is not valid (digits, spaces, brackets, hyphens, optional +).')

  const social = s.social ?? []
  if (social.length > SOCIAL_MAX) out.push(`At most ${String(SOCIAL_MAX)} social links.`)
  const seen = new Set<string>()
  for (const l of social) {
    const net = (SOCIAL_NETWORKS as readonly string[]).includes(l.network ?? '') ? (l.network as SocialNetwork) : null
    if (!net) {
      out.push('Choose a social network from the list.')
      continue
    }
    if (seen.has(net)) out.push(`Only one ${net} link is allowed.`)
    seen.add(net)
    if (!l.url || !isHttpsUrlOnHost(l.url, SOCIAL_HOSTS[net]))
      out.push(`The ${net} link must be an https:// address on ${SOCIAL_HOSTS[net].join(' or ')}.`)
  }

  const notices = s.notices ?? []
  if (notices.length > NOTICE_MAX) out.push(`At most ${String(NOTICE_MAX)} notices.`)
  notices.forEach((n, i) => {
    const label = `Notice ${String(i + 1)}`
    const msg = (n.message ?? '').trim()
    if (msg === '') out.push(`${label} needs text.`)
    else if (msg.length > NOTICE_TEXT_MAX) out.push(`${label} is longer than ${String(NOTICE_TEXT_MAX)} characters.`)
    if (!(NOTICE_SEVERITIES as readonly string[]).includes(n.severity ?? ''))
      out.push(`${label} needs a severity (info, warning or critical).`)
    const a = time(n.startsAt)
    const b = time(n.endsAt)
    if (Number.isNaN(a) || Number.isNaN(b)) out.push(`${label} has an invalid date.`)
    else if (a !== null && b !== null && b <= a) out.push(`${label} must end after it starts.`)
  })

  for (const [name, m] of Object.entries(s.logos ?? {}))
    if (m && !(LOGO_KINDS as readonly string[]).includes(m.kind ?? ''))
      out.push(`The ${name} logo must be an image (SVG and PDF are not accepted).`)

  const og = s.defaultOgImage
  if (og) {
    if (!(OG_IMAGE_KINDS as readonly string[]).includes(og.kind ?? ''))
      out.push('The default social image must be a JPEG, PNG or WebP.')
    else if ((og.width ?? 0) < OG_MIN_WIDTH || (og.height ?? 0) < OG_MIN_HEIGHT)
      out.push(`The default social image must be at least ${String(OG_MIN_WIDTH)}×${String(OG_MIN_HEIGHT)} pixels.`)
  }
  return out
}

/** Which areas of the settings changed between two saved states (top-level keys; deep-equal by JSON). */
export function changedAreas(
  before: Readonly<Record<string, unknown>> | null | undefined,
  after: Readonly<Record<string, unknown>>,
  areas: readonly string[],
): string[] {
  // Key order must not matter: a snapshot read back from jsonb has its keys reordered.
  const canon = (v: unknown): unknown =>
    Array.isArray(v)
      ? v.map(canon)
      : v && typeof v === 'object'
        ? Object.fromEntries(
            Object.entries(v as Record<string, unknown>)
              .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
              .map(([k, x]) => [k, canon(x)]),
          )
        : v
  const j = (v: unknown) => JSON.stringify(canon(v ?? null))
  return areas.filter((a) => j(before?.[a]) !== j(after[a]))
}

/** Feature flags whose value differs from `before`, so the server can require Administrator for integration ones. */
export function changedIntegrationFlags(
  before: Readonly<Partial<Record<FeatureFlag, boolean | null>>> | null | undefined,
  after: Readonly<Partial<Record<FeatureFlag, boolean | null>>> | null | undefined,
): FeatureFlag[] {
  return INTEGRATION_FLAGS.filter((f) => Boolean(before?.[f]) !== Boolean(after?.[f]))
}

export interface SettingsRoute {
  entityType: string
  path: string
}
export interface SettingsImpact {
  /** Every area is rendered in the global header/footer/layout, so a change reaches every published route. */
  scope: 'site-wide' | 'none'
  areas: string[]
  routeCount: number
  byType: Record<string, number>
  paths: string[]
}
/**
 * Impact report for a settings change (GLB-03): which published routes will show it once published. Snapshots do not carry
 * per-page social images yet, so the default social image is reported site-wide (conservative) rather than guessed.
 */
export function settingsImpact(
  areas: readonly string[],
  routes: readonly SettingsRoute[],
  limit = 200,
): SettingsImpact {
  if (areas.length === 0) return { scope: 'none', areas: [], routeCount: 0, byType: {}, paths: [] }
  const byType: Record<string, number> = {}
  for (const r of routes) byType[r.entityType] = (byType[r.entityType] ?? 0) + 1
  return {
    scope: 'site-wide',
    areas: [...areas],
    routeCount: routes.length,
    byType,
    paths: routes
      .map((r) => r.path)
      .sort()
      .slice(0, limit),
  }
}
