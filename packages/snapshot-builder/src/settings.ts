import { FEATURE_FLAGS, settingsIssues, type FeatureFlag } from '@enosis/content-rules'

/**
 * Site settings snapshot (SET-01). PURE. Builds the public, fully resolved settings from the draft document:
 * media references become {url, alt, size}, disabled notices and empty values are dropped, flags are all present booleans
 * (default false). Re-validates with the same rules the editor hit, so an invalid draft can never be published.
 */
export interface MediaFacts {
  id: string
  kind: string | null
  url: string | null
  alt: string | null
  width: number | null
  height: number | null
}
export interface SettingsDraft {
  organization?: { displayName?: string | null; legalName?: string | null } | null
  logos?: { light?: string | null; dark?: string | null; mark?: string | null } | null
  contacts?: { email?: string | null; phone?: string | null; address?: string | null } | null
  social?: readonly { network?: string | null; url?: string | null }[] | null
  defaultOgImage?: string | null
  notices?:
    | readonly {
        message?: string | null
        severity?: string | null
        startsAt?: string | null
        endsAt?: string | null
        enabled?: boolean | null
      }[]
    | null
  features?: Partial<Record<FeatureFlag, boolean | null>> | null
}
export interface MediaImage {
  url: string
  alt: string
  width: number | null
  height: number | null
}
export interface SiteSettingsSnapshot {
  organization: { displayName?: string; legalName?: string }
  logos: { light?: MediaImage; dark?: MediaImage; mark?: MediaImage }
  contacts: { email?: string; phone?: string; address?: string }
  social: { network: string; url: string }[]
  defaultOg?: MediaImage
  notices: { message: string; severity: string; startsAt?: string; endsAt?: string }[]
  features: Record<FeatureFlag, boolean>
}

const text = (v: string | null | undefined): string | undefined => {
  const t = v?.trim()
  return t ? t : undefined
}

export function buildSiteSettings(
  d: SettingsDraft,
  media: (id: string) => MediaFacts | undefined,
): { ok: true; snapshot: SiteSettingsSnapshot } | { ok: false; issues: string[] } {
  const refs = {
    light: d.logos?.light ?? null,
    dark: d.logos?.dark ?? null,
    mark: d.logos?.mark ?? null,
  }
  const facts = (id: string | null): MediaFacts | undefined => (id ? media(id) : undefined)
  const ogFacts = facts(d.defaultOgImage ?? null)
  const issues = settingsIssues({
    ...(d.contacts ? { contacts: d.contacts } : {}),
    ...(d.social ? { social: d.social } : {}),
    ...(d.notices ? { notices: d.notices.filter((n) => n.enabled !== false) } : {}),
    logos: Object.fromEntries(
      Object.entries(refs).flatMap(([k, id]) => {
        const f = facts(id)
        return f ? [[k, { kind: f.kind }]] : []
      }),
    ),
    ...(ogFacts ? { defaultOgImage: { kind: ogFacts.kind, ...dims(ogFacts) } } : {}),
  })
  for (const [k, id] of Object.entries(refs))
    if (id && !facts(id)) issues.push(`The ${k} logo refers to missing media.`)
  if (d.defaultOgImage && !facts(d.defaultOgImage)) issues.push('The default social image refers to missing media.')
  if (issues.length > 0) return { ok: false, issues }

  const image = (id: string | null | undefined, label: string): MediaImage | undefined => {
    const f = facts(id ?? null)
    if (!f?.url) return undefined
    // Alt text is required on every image (invariant: a11y): fall back to the organisation name for logos, never to nothing.
    const alt = text(f.alt) ?? text(d.organization?.displayName) ?? label
    return { url: f.url, alt, width: f.width, height: f.height }
  }
  const logos: SiteSettingsSnapshot['logos'] = {}
  const light = image(refs.light, 'Logo')
  const dark = image(refs.dark, 'Logo')
  const mark = image(refs.mark, 'Logo mark')
  if (light) logos.light = light
  if (dark) logos.dark = dark
  if (mark) logos.mark = mark
  const og = image(d.defaultOgImage, 'Default social image')

  const organization: SiteSettingsSnapshot['organization'] = {}
  const dn = text(d.organization?.displayName)
  const ln = text(d.organization?.legalName)
  if (dn) organization.displayName = dn
  if (ln) organization.legalName = ln
  const contacts: SiteSettingsSnapshot['contacts'] = {}
  for (const k of ['email', 'phone', 'address'] as const) {
    const v = text(d.contacts?.[k])
    if (v) contacts[k] = v
  }
  const features = Object.fromEntries(FEATURE_FLAGS.map((f) => [f, d.features?.[f] === true])) as Record<
    FeatureFlag,
    boolean
  >
  return {
    ok: true,
    snapshot: {
      organization,
      logos,
      contacts,
      social: (d.social ?? []).map((s) => ({ network: s.network ?? '', url: (s.url ?? '').trim() })),
      ...(og ? { defaultOg: og } : {}),
      notices: (d.notices ?? [])
        .filter((n) => n.enabled !== false)
        .map((n) => ({
          message: (n.message ?? '').trim(),
          severity: n.severity ?? 'info',
          ...(n.startsAt ? { startsAt: n.startsAt } : {}),
          ...(n.endsAt ? { endsAt: n.endsAt } : {}),
        })),
      features,
    },
  }
}

const dims = (f: MediaFacts) => ({ width: f.width, height: f.height })
