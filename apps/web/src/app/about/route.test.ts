import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const page = {
  path: '/about',
  template: { key: 'page-company' },
  h1: 'About Enosis Solutions',
  seo: {
    title: 'About Enosis Solutions',
    description: 'Company overview',
    canonical: 'https://www.enosisbd.com/about',
  },
  sections: [],
}
const shell = {
  navigation: { header: [], utility: [], footer: [] },
  settings: null,
  pages: [{ path: page.path, title: page.h1, collection: 'page' }],
}

describe('About page during a content outage', () => {
  const fetchContent = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.resetModules()
    fetchContent.mockReset()
    vi.stubGlobal('fetch', fetchContent)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  function publishResponse() {
    fetchContent.mockResolvedValueOnce(Response.json(page)).mockResolvedValueOnce(Response.json(shell))
  }

  it('serves the last published page during a transient outage', async () => {
    const { GET } = await import('./route')
    publishResponse()
    const published = await (await GET()).text()
    expect(published).toContain('<h1>About Enosis Solutions</h1>')

    fetchContent.mockResolvedValueOnce(new Response(null, { status: 503 }))
    const stale = await GET()
    expect(stale.status).toBe(200)
    expect(await stale.text()).toBe(published)
  })

  it('returns 503 with a retry interval when there is no cached page', async () => {
    const { GET } = await import('./route')
    fetchContent.mockRejectedValueOnce(new Error('CMS offline'))
    const response = await GET()
    expect(response.status).toBe(503)
    expect(response.headers.get('retry-after')).toBe('30')
  })

  it('renders social metadata and structured data from the visible published overview', async () => {
    const { GET } = await import('./route')
    const summary = 'Engineering services for product teams.'
    fetchContent.mockResolvedValueOnce(
      Response.json({ ...page, sections: [{ type: 'direct_summary', data: { text: summary } }] }),
    )
    fetchContent.mockResolvedValueOnce(Response.json(shell))
    const html = await (await GET()).text()

    expect(html).toContain('<meta property="og:title" content="About Enosis Solutions">')
    expect(html).toContain(`<p class="lede">${summary}</p>`)
    const script = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1]
    expect(JSON.parse(script ?? '')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: page.h1,
      url: page.seo.canonical,
      description: summary,
    })
  })

  it('removes withdrawn pages from a previously published header and footer', async () => {
    const { GET } = await import('./route')
    const live = { id: 'live', label: 'Company Overview', href: '/about' }
    const withdrawn = { id: 'offline', label: 'Withdrawn Service', href: '/services/offline' }
    fetchContent.mockResolvedValueOnce(Response.json(page)).mockResolvedValueOnce(
      Response.json({
        ...shell,
        navigation: { header: [live, withdrawn], utility: [], footer: [live, withdrawn] },
      }),
    )
    const response = await GET()
    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('Company Overview')
    expect(html).not.toContain('Withdrawn Service')
    expect(html).not.toContain('/services/offline')
  })

  it.each([301, 404, 410])('discards the cached page after receiving %i', async (status) => {
    const { GET } = await import('./route')
    publishResponse()
    await GET()

    fetchContent.mockResolvedValueOnce(new Response(null, { status, headers: { location: '/company' } }))
    expect((await GET()).status).toBe(status)
    fetchContent.mockResolvedValueOnce(new Response(null, { status: 503 }))
    expect((await GET()).status).toBe(503)
  })

  it('expires the fallback after the published API stale window', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const { GET } = await import('./route')
    publishResponse()
    await GET()

    vi.setSystemTime(Date.now() + 24 * 60 * 60 * 1000)
    fetchContent.mockResolvedValueOnce(new Response(null, { status: 503 }))
    expect((await GET()).status).toBe(503)
  })
})
