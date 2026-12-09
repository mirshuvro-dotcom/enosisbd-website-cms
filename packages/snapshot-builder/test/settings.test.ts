import { describe, expect, it } from 'vitest'
import { buildSiteSettings, type MediaFacts } from '../src'

const M: Record<string, MediaFacts> = {
  logo: { id: 'logo', kind: 'png', url: '/m/logo.png', alt: null, width: 400, height: 100 },
  og: { id: 'og', kind: 'jpeg', url: '/m/og.jpg', alt: 'Team', width: 1200, height: 630 },
  small: { id: 'small', kind: 'jpeg', url: '/m/s.jpg', alt: 'x', width: 300, height: 200 },
  pdf: { id: 'pdf', kind: 'pdf', url: '/m/a.pdf', alt: null, width: null, height: null },
}
const media = (id: string) => M[id]

describe('buildSiteSettings', () => {
  it('builds an empty-but-valid snapshot with every flag false', () => {
    const r = buildSiteSettings({}, media)
    expect(r.ok && r.snapshot).toMatchObject({
      organization: {},
      logos: {},
      contacts: {},
      social: [],
      notices: [],
      features: { search: false, chatbot: false, resourceGating: false, campaignBanner: false },
    })
  })
  it('resolves media, drops disabled notices and blank values, falls back to org name for logo alt', () => {
    const r = buildSiteSettings(
      {
        organization: { displayName: ' Example Co ', legalName: ' ' },
        logos: { light: 'logo' },
        defaultOgImage: 'og',
        contacts: { email: 'a@example.test', phone: '', address: ' 1 Road ' },
        social: [{ network: 'github', url: 'https://github.com/example' }],
        notices: [
          { message: 'Live', severity: 'info', enabled: true },
          { message: 'Off', severity: 'info', enabled: false },
        ],
        features: { search: true, chatbot: null },
      },
      media,
    )
    if (!r.ok) throw new Error(r.issues.join())
    expect(r.snapshot.organization).toEqual({ displayName: 'Example Co' })
    expect(r.snapshot.logos.light).toEqual({ url: '/m/logo.png', alt: 'Example Co', width: 400, height: 100 })
    expect(r.snapshot.defaultOg?.alt).toBe('Team')
    expect(r.snapshot.contacts).toEqual({ email: 'a@example.test', address: '1 Road' })
    expect(r.snapshot.notices.map((n) => n.message)).toEqual(['Live'])
    expect(r.snapshot.features).toMatchObject({ search: true, chatbot: false })
  })
  it('refuses to build an invalid draft', () => {
    const r = buildSiteSettings({ logos: { light: 'pdf' }, defaultOgImage: 'small', contacts: { email: 'x' } }, media)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.issues.length).toBeGreaterThanOrEqual(3)
  })
  it('refuses missing media references', () => {
    const r = buildSiteSettings({ logos: { dark: 'gone' }, defaultOgImage: 'gone' }, media)
    expect(r).toMatchObject({ ok: false })
  })
})
