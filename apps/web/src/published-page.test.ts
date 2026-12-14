import { describe, expect, it } from 'vitest'
import type { PublishedPage, SiteShell } from './content'
import { renderHomepage } from '@enosis/ui'
import { renderPublished } from './published-page'

const home: PublishedPage = {
  path: '/',
  h1: 'Software engineering company',
  summary: 'Visible CMS summary',
  template: { key: 'page-home' },
  design: { slug: 'home', copyOffset: 0, homepageRedesign: true },
  seo: {
    title: 'CMS metadata',
    description: 'CMS description',
    openGraph: { title: 'CMS social title' },
    canonical: 'https://example.test/',
  },
  links: { contact: { path: '/contact', title: 'Contact' } },
  related: {},
  sections: [
    {
      type: 'hero',
      data: {
        eyebrow: 'Custom eyebrow',
        lede: 'CMS hero introduction',
        primary: { label: 'Get in touch', targetRef: 'contact' },
      },
    },
    { type: 'direct_summary', heading: 'Editable overview', data: { text: 'Page overview' } },
    {
      type: 'offering',
      anchor: 'quick-start',
      data: { text: 'Quick start explanation', bullets: ['Code Audit', 'Hidden Service'] },
    },
  ],
}
const shell: SiteShell = {
  settings: { organization: { displayName: 'Enosis Solutions' } },
  pages: [
    { path: '/contact', title: 'Contact', collection: 'page', designKey: 'contact' },
    { path: '/services/code-audit', title: 'Code Audit', collection: 'service' },
  ],
  navigation: null,
}

describe('published homepage', () => {
  it('uses CMS copy and metadata, and only links to live destinations', async () => {
    const html = await renderPublished(home, shell)
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).toContain('CMS hero introduction')
    expect(html).toContain(
      'src="/site-assets/hero-engineering.webp" srcset="/site-assets/hero-engineering-480.webp 480w, /site-assets/hero-engineering.webp 724w"',
    )
    expect(html).toMatch(
      /<img class="home-illustration home-hero-art"[^>]*alt="" width="724" height="828" fetchpriority="high"/,
    )
    expect(html).toContain('CMS social title')
    expect(html).toContain('"@type":"Organization"')
    expect(html).toContain('href="/contact">Get in touch')
    expect(html).toContain('href="/services/code-audit">Code Audit')
    expect(html).not.toContain('Hidden Service')
    expect(html).not.toContain('Concept illustration')
    expect(html).not.toContain('Project enquiry form preview')
  })

  it('puts an "About Enosis" kicker (red dash, uppercase by CSS) above the about heading', async () => {
    const about = {
      type: 'direct_summary',
      anchor: 'about',
      heading: 'Your Long-Term Software Engineering Partner',
      data: { text: 'Enosis Solutions is a software company.' },
    }
    const html = await renderPublished({ ...home, sections: [...home.sections, about] }, shell)
    expect(html).toContain(
      '<div class="home-about-heading"><p class="home-section-kicker">About Enosis</p><h2 id="about-title">Your Long-Term Software Engineering Partner</h2></div>',
    )
  })

  it('gives each challenge card an icon chosen from its title', async () => {
    const challenges = {
      type: 'challenges',
      anchor: 'challenges',
      data: {
        pairs: [
          { problem: 'Modernize legacy systems', response: 'Plan changes.' },
          { problem: 'Something unrecognised', response: 'Still gets a generic icon.' },
        ],
      },
    }
    const html = await renderPublished({ ...home, sections: [...home.sections, challenges] }, shell)
    expect(html.match(/class="home-card-icon"/g)).toHaveLength(2)
    expect(html).toContain('<path d="M3 12a9 9 0 0 1 15.5-6.2')
  })

  it('renders client reviews as a marquee with one hidden duplicate track and a banner', () => {
    const html = renderHomepage({
      h1: 'Home',
      assetPath: '/assets',
      sections: [],
      resolve: () => undefined,
      resources: new Map(),
      redesign: true,
      review: [
        {
          anchor: 'recognition',
          before: '',
          heading: 'Trusted by Clients. Recognized by the Industry.',
          badge: { platform: 'Clutch', count: '31 reviews', href: 'https://clutch.co/profile/x' },
          reviews: [{ rating: 4.5, quote: 'Solid work.', role: 'CEO', company: 'Example Co' }],
          banner: { image: 'clutch-global-2026', alt: 'Clutch Global 2026 badge', width: 2000, height: 500 },
        },
      ],
    })
    expect(html).toContain('Client Reviews')
    expect(html?.match(/class="home-review"/g)).toHaveLength(2)
    expect(html?.match(/class="home-review-track" aria-hidden="true"/g)).toHaveLength(1)
    expect(html).toContain('Rated 4.5 out of 5')
    expect(html).toContain('31 reviews')
    expect(html).not.toContain('Pause scrolling reviews')
    expect(html).toContain('alt="Clutch Global 2026 badge"')
  })

  it('retains the CMS section order and omits hidden hero content while keeping one H1', async () => {
    const html = await renderPublished({ ...home, sections: home.sections.slice(1).reverse() }, shell)
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html.indexOf('Quick start explanation')).toBeLessThan(html.indexOf('Editable overview'))
    expect(html).not.toContain('Custom eyebrow')
    expect(html).not.toContain('hero-engineering')
    expect(html).not.toContain('Get in touch')
  })

  it('renders CMS quick-start deliverables and only links to available service pages', async () => {
    const quickStart = {
      type: 'offering',
      anchor: 'quick-start',
      data: {
        text: 'Start with a focused audit.',
        quickStartCards: [
          {
            title: 'Code Audit',
            serviceRef: 'audit',
            description: 'Review code risks.',
            deliverable: 'Prioritized findings',
            icon: 'code',
          },
          {
            title: 'Hidden Assessment',
            serviceRef: 'hidden',
            description: 'Review readiness.',
            deliverable: 'Readiness report',
            icon: 'readiness',
          },
        ],
      },
    }
    const html = await renderPublished(
      {
        ...home,
        links: {
          ...home.links,
          audit: { path: '/services/code-audit', title: 'Code Audit' },
          hidden: { path: '/services/hidden', title: 'Hidden Assessment' },
        },
        sections: [quickStart],
      },
      {
        ...shell,
        pages: [...shell.pages, { path: '/services', title: 'Services', collection: 'page', designKey: 'services' }],
      },
    )
    expect(html).toContain('Prioritized findings')
    expect(html).toContain('href="/services/code-audit">Code Audit')
    expect(html).toContain('href="/contact">Discuss Your Requirements')
    expect(html).toContain('href="/services">Explore all quick-start services')
    expect(html.indexOf('Explore all quick-start services')).toBeLessThan(html.indexOf('home-quick-start-grid'))
    expect(html.match(/Explore all quick-start services/g)).toHaveLength(1)
    expect(html).not.toContain('Hidden Assessment')
    expect(html).not.toContain('Readiness report')
  })

  it('renders the editable AI principles and workflow only when the AI section is published', async () => {
    const ai = {
      type: 'governance',
      anchor: 'ai',
      heading: 'AI-enabled engineering',
      data: {
        items: [
          { title: 'AI support', text: 'CMS introduction' },
          { title: 'Oversight', text: 'CMS review practice' },
          { title: 'Safeguards', text: 'CMS project safeguards' },
        ],
      },
    }
    const html = await renderPublished({ ...home, sections: [...home.sections, ai] }, shell)
    expect(html).toContain('<h2 id="ai-title">AI-enabled engineering</h2>')
    expect(html.match(/CMS introduction/g)).toHaveLength(1)
    expect(html).toContain('CMS review practice')
    expect(html).toContain('CMS project safeguards')
    expect(html).toContain('<figcaption>AI accelerates the work. Engineers own the outcome.</figcaption>')
    expect(html).not.toContain('ai-engineering.svg')
    expect(html).not.toContain('Explore our engineering approach')
    expect(await renderPublished(home, shell)).not.toContain('home-ai-workflow')
  })

  it('renders the correct logo on each surface, social links and closing contact options', async () => {
    const closing = {
      type: 'cta_block',
      anchor: 'contact',
      data: {
        headline: 'Discuss your project',
        cta: { label: 'Get in touch', targetRef: 'contact' },
      },
    }
    const html = await renderPublished(
      { ...home, sections: [...home.sections, closing] },
      {
        ...shell,
        settings: {
          contacts: { email: 'hello@example.test' },
          social: [
            { network: 'linkedin', url: 'https://bd.linkedin.com/company/example' },
            { network: 'facebook', url: 'https://www.facebook.com/example/' },
            { network: 'github', url: 'https://example.test/invalid-profile' },
          ],
        },
      },
    )
    expect(html).toMatch(/class="wordmark"[^>]*><img src="\/site-assets\/enosis-logo-light\.svg"/)
    expect(html).toMatch(/class="site-footer-brand"[^>]*><img src="\/site-assets\/enosis-logo\.png"/)
    expect(html).toContain('href="https://bd.linkedin.com/company/example" aria-label="LinkedIn"><svg')
    expect(html).toContain('href="https://www.facebook.com/example/" aria-label="Facebook"><svg')
    expect(html).not.toContain('invalid-profile')
    expect(html).toContain('class="site-footer-top" href="#top"')
    expect(html).toContain('<body id="top" tabindex="-1"')
    const contact = html.slice(html.indexOf('<section id="contact"'))
    expect(contact).toContain('href="/contact">Get in touch')
    expect(contact).toContain('class="home-contact-email" href="mailto:hello@example.test"')
    expect(contact).toContain('Email Us</a>')
    expect(contact).not.toContain('<fieldset')
  })

  it('adds a compact-header menu control that drives the CMS navigation list, without duplicating links', async () => {
    const html = await renderPublished(home, {
      ...shell,
      navigation: {
        header: [
          {
            id: 'services',
            label: 'Services',
            children: [{ id: 'ca', label: 'Code Audit', href: '/services/code-audit' }],
          },
        ],
        utility: [{ id: 'talk', label: 'Let’s Talk', href: '/contact' }],
        footer: [],
      },
    })
    expect(html).toContain('width=device-width, initial-scale=1, viewport-fit=cover')
    expect(html).toMatch(
      /<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-navigation">/,
    )
    expect(html).toMatch(
      /<nav id="site-navigation" aria-label="Main navigation"><button type="button" class="nav-close" aria-label="Close menu">/,
    )
    const header = html.slice(html.indexOf('<header class="mast">'), html.indexOf('</header>'))
    expect(header.match(/href="\/services\/code-audit"/g)).toHaveLength(1)
    expect(html.match(/<nav aria-label="Main navigation"|<nav id="site-navigation"/g)).toHaveLength(1)
    expect(html).toContain('<noscript><style>')
    expect(html.match(/<h1\b/g)).toHaveLength(1)
  })
})
