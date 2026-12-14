import { z } from 'zod'
import { offeringPayload, type QuickStartCard } from '@enosis/sections'
import { escape, localHref } from './html'

type Link = { label: string; href: string }
type Question = { question: string; answer: string }
export interface HomepageReviewSection {
  anchor: string
  before: string
  heading?: string
  note?: string
  facts?: readonly { label: string; value: string }[]
  cards?: readonly {
    title: string
    text: string
    image: string
    alt: string
    target?: string
    category?: string
    action?: string
  }[]
  questions?: readonly Question[]
  reviews?: readonly { rating: number; quote: string; role: string; company: string }[]
  badge?: { platform: string; count: string; href: string }
  banner?: { image: string; alt: string; width: number; height: number }
  link?: { label: string; target: string } | Link
}
type Section = {
  id?: string | undefined
  anchor?: string | undefined
  heading?: string | undefined
  type: string
  data: unknown
}
const row = z.object({ title: z.string(), text: z.string() })
const rows = z.object({ items: z.array(row) })
const action = z.object({ label: z.string(), targetRef: z.string() })
const hero = z.object({
  eyebrow: z.string().optional(),
  lede: z.string(),
  primary: action,
  secondary: action.optional(),
})
const text = z.object({ text: z.string() })
const actionsBySection: Readonly<
  Record<string, { label: string; target: string; fallback?: string; outlined?: boolean }>
> = {
  services: { label: 'Explore all services', target: 'services', outlined: true },
  ai: { label: 'Explore our engineering approach', target: 'engineering-approach', outlined: true },
  engagement: { label: 'Compare engagement models', target: 'engagement-models', outlined: true },
  'quick-start': {
    label: 'Explore all quick-start services',
    target: 'Quick-Start Services',
    fallback: 'services',
    outlined: true,
  },
}

function faqList(items: readonly Question[]) {
  return items.length
    ? `<div class="home-faq">${items.map(({ question, answer }, index) => `<details${index === 0 ? ' open' : ''}><summary><span>${escape(question)}</span><span class="home-faq-icon" aria-hidden="true"></span></summary><p>${escape(answer)}</p></details>`).join('')}</div>`
    : ''
}

const contactArtwork = `<svg class="home-contact-art" viewBox="0 0 240 240" width="240" height="240" aria-hidden="true" focusable="false">
  <circle class="home-contact-art-orbit" cx="120" cy="120" r="115"/>
  <circle class="home-contact-art-orbit" cx="120" cy="120" r="86"/>
  <path class="home-contact-art-orbit" d="M120 34v28m0 116v28M34 120h28m116 0h28"/>
  <circle class="home-contact-art-center" cx="120" cy="120" r="58"/>
  <path class="home-contact-art-code" d="m94 101-21 19 21 19m52-38 21 19-21 19m-15-44-22 50"/>
  <g class="home-contact-art-points"><circle cx="120" cy="5" r="5"/><circle cx="201" cy="39" r="5"/><circle cx="235" cy="120" r="5"/><circle cx="120" cy="235" r="5"/><circle cx="39" cy="201" r="5"/><circle cx="5" cy="120" r="5"/></g>
</svg>`

const actionLink = (label: string, href: string | undefined, outlined = false) =>
  href && (localHref(href) || z.url({ protocol: /^https$/ }).safeParse(href).success)
    ? `<a class="home-action-link${outlined ? ' home-action-outline' : ''}" href="${escape(href)}">${escape(label)}</a>`
    : ''

function bannerFigure(banner: NonNullable<HomepageReviewSection['banner']>, assets: string) {
  const path = escape(assets + banner.image)
  return `<figure class="home-banner"><img src="${path}-1000.webp" srcset="${path}-1000.webp 1000w, ${path}-2000.webp 2000w" sizes="(min-width: 80em) 75rem, 92vw" alt="${escape(banner.alt)}" width="${String(banner.width)}" height="${String(banner.height)}" loading="lazy" decoding="async"></figure>`
}

/** Client reviews as a slowly running strip (CSS only). The second copy is hidden from assistive technology. */
function reviewMarquee(reviews: NonNullable<HomepageReviewSection['reviews']>): string {
  const star = (rating: number) => {
    const steps = Math.round(rating * 2) / 2
    return `home-stars-${String(steps).replace('.', '')}`
  }
  const card = ({ rating, quote, role, company }: (typeof reviews)[number]) =>
    `<li class="home-review"><p class="home-review-rating"><strong>${escape(rating.toFixed(1))}</strong><span class="home-stars ${star(rating)}" aria-hidden="true">\u2605\u2605\u2605\u2605\u2605</span><span class="home-visually-hidden">Rated ${escape(rating.toFixed(1))} out of 5</span></p><blockquote><p>\u201c${escape(quote)}\u201d</p></blockquote><p class="home-review-by"><strong>${escape(role)}</strong><span>${escape(company)}</span></p></li>`
  const items = reviews.map(card).join('')
  return `<div class="home-review-marquee"><div class="home-review-viewport" role="region" aria-label="Client reviews" tabindex="0"><ul class="home-review-track">${items}</ul><ul class="home-review-track" aria-hidden="true">${items}</ul></div></div>`
}

/** A Clutch-widget style badge: platform, stars and review count. No rating figure is stated; each card carries its own. */
function reviewBadge(badge: NonNullable<HomepageReviewSection['badge']>): string {
  const body = `<span class="home-badge-label">Reviewed on</span><strong>${escape(badge.platform)}</strong><span class="home-stars home-stars-5" aria-hidden="true">\u2605\u2605\u2605\u2605\u2605</span><span class="home-badge-count">${escape(badge.count)}</span>`
  return z.url({ protocol: /^https$/ }).safeParse(badge.href).success
    ? `<a class="home-review-badge" href="${escape(badge.href)}" rel="noopener">${body}</a>`
    : `<p class="home-review-badge">${body}</p>`
}

/** Section labels (the red-dash kicker above a band's heading), proposed defaults for editorial review. */
const KICKERS: Record<string, string> = {
  industries: 'Industries We Serve',
  engagement: 'Engagement Models',
  why: 'Why Enosis',
  process: 'Our Process',
  insights: 'Insights',
  recognition: 'Client Reviews',
}

/** Bands whose heading row holds the closing link as an outlined button, and whose cards are framed. */
const framedBand = (anchor: string) =>
  anchor === 'work' || anchor === 'industries' || anchor === 'insights' || anchor === 'recognition'

function reviewContent(section: HomepageReviewSection, assets: string, resources: ReadonlyMap<string, string>) {
  const facts = section.facts?.map(
    ({ label, value }) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`,
  )
  const cards = section.cards?.map(({ title, text, image, alt, target, category, action }) => {
    const path = escape(assets + image)
    const href = target ? resources.get(target) : undefined
    return `<li><figure><img src="${path}-480.webp" srcset="${path}-480.webp 480w, ${path}-960.webp 960w" sizes="(min-width: 64em) 30vw, (min-width: 40em) 47vw, 90vw" alt="${escape(alt)}" width="480" height="320" loading="lazy" decoding="async"></figure>${category || action || framedBand(section.anchor) ? `<div class="home-card-body">${category ? `<p class="home-card-category">${escape(category)}</p>` : ''}<h3>${href && !action ? actionLink(title, href) : escape(title)}</h3><p>${escape(text)}</p>${action && href ? actionLink(action, href) : ''}</div>` : `<h3>${href ? actionLink(title, href) : escape(title)}</h3><p>${escape(text)}</p>`}</li>`
  })
  const link = reviewLink(section, resources)
  return `${section.note ? `<p class="home-review-note">${escape(section.note)}</p>` : ''}${facts?.length ? `<dl class="home-evidence">${facts.join('')}</dl>` : ''}${cards?.length ? `<ul class="home-image-cards">${cards.join('')}</ul>` : ''}${section.badge ? reviewBadge(section.badge) : ''}${section.reviews?.length ? reviewMarquee(section.reviews) : ''}${section.banner ? bannerFigure(section.banner, assets) : ''}${faqList(section.questions ?? [])}${framedBand(section.anchor) ? '' : link}`
}

/** The section's closing link; the "work" band shows it in its heading row instead, as an outlined button. */
function reviewLink(section: HomepageReviewSection, resources: ReadonlyMap<string, string>) {
  return section.link
    ? actionLink(
        section.link.label,
        'target' in section.link ? resources.get(section.link.target) : section.link.href,
        framedBand(section.anchor),
      )
    : ''
}

/** Line icons for the challenge cards, chosen from the card's title; unknown titles get the generic one. */
const challengeIcons: readonly (readonly [RegExp, string])[] = [
  [/legacy|moderni[sz]/i, '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8m0-5v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16m0 5v-5h5"/>'],
  [
    /\bai\b|artificial|machine/i,
    '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M7 7l2 2m6 6 2 2M17 7l-2 2M9 15l-2 2"/><circle cx="12" cy="12" r="3"/>',
  ],
  [
    /team|hire|talent|staff/i,
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1M16 5.2a3 3 0 0 1 0 5.6M21 20v-1a5 5 0 0 0-3.5-4.8"/>',
  ],
  [/quality|test|defect|bug/i, '<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>'],
  [
    /infrastructure|cloud|devops|cost|deploy/i,
    '<path d="M6 19a4 4 0 0 1-.8-7.9 6 6 0 0 1 11.6-1.4A4.7 4.7 0 0 1 17 19Z"/>',
  ],
  [/build|new|product|launch|develop/i, '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9m0-9L4 7.5"/>'],
]
const challengeIcon = (title: string) =>
  challengeIcons.find(([pattern]) => pattern.test(title))?.[1] ??
  '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>'

function cardList(
  items: readonly {
    title: string
    text?: string | undefined
    href?: string | undefined
    bestFor?: string | undefined
    icon?: string | undefined
  }[],
  type = 'ul',
): string {
  if (!items.length) return ''
  const tag = type === 'ol' ? 'ol' : 'ul'
  return `<${tag} class="home-cards">${items
    .map((item) => {
      const title =
        item.href && localHref(item.href)
          ? `<a href="${escape(item.href)}">${escape(item.title)}</a>`
          : escape(item.title)
      const description = item.text ? `<p>${escape(item.text)}</p>` : ''
      const bestFor = item.bestFor
        ? `<p class="home-card-detail"><strong>Best for</strong> ${escape(item.bestFor)}</p>`
        : ''
      const icon = item.icon
        ? `<span class="home-card-icon"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${item.icon}</svg></span>`
        : ''
      return `<li>${icon}<h3>${title}</h3>${description}${bestFor}</li>`
    })
    .join('')}</${tag}>`
}

function serviceCards(items: readonly { title: string; text: string; href: string | undefined }[]): string {
  if (!items.length) return ''
  const partnership = items.find(({ title }) => title === 'Long-Term Engineering Partnerships')
  const ordered = partnership ? [...items.filter((item) => item !== partnership), partnership] : items
  return `<ul class="home-service-grid">${ordered
    .map((item) => {
      const title =
        item.href && localHref(item.href)
          ? `<a href="${escape(item.href)}">${escape(item.title)}</a>`
          : escape(item.title)
      const card = `<div class="home-service-card"><h3>${title}</h3><p>${escape(item.text)}</p></div>`
      return `<li${item === partnership ? ' class="home-service-featured"' : ''}>${card}</li>`
    })
    .join('')}</ul>`
}

const principleIcons = [
  '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  '<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  '<path d="M5 6h14M5 12h14M5 18h14M9 4v4m6 2v4m-5 2v4"/>',
] as const

const quickStartIcons = {
  readiness:
    '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M5 8v3h14V8m-7 3v5"/>',
  prototype: '<path d="M9 3h6m-5 0v6l-5 8a2 2 0 0 0 2 4h10a2 2 0 0 0 2-4l-5-8V3M8 14h8"/>',
  code: principleIcons[0],
  architecture:
    '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  quality: principleIcons[1],
  cloud: '<path d="M6 19a4 4 0 0 1-.8-7.9 6 6 0 0 1 11.6-1.4A4.7 4.7 0 0 1 17 19Z"/>',
} satisfies Record<QuickStartCard['icon'], string>

export type QuickStartCopy = Omit<QuickStartCard, 'serviceRef'>

function quickStartGrid(items: readonly (Partial<QuickStartCopy> & { title: string; href: string | undefined })[]) {
  if (!items.length) return ''
  return `<ul class="home-service-grid home-quick-start-grid">${items
    .map((item) => {
      const title =
        item.href && localHref(item.href)
          ? `<a href="${escape(item.href)}">${escape(item.title)}</a>`
          : escape(item.title)
      const icon = quickStartIcons[item.icon ?? 'code']
      const description = item.description ? `<p>${escape(item.description)}</p>` : ''
      const deliverable = item.deliverable
        ? `<dl class="home-quick-start-deliverable"><dt>What You Get</dt><dd>${escape(item.deliverable)}</dd></dl>`
        : ''
      return `<li><div class="home-service-card"><svg class="home-quick-start-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icon}</svg><h3>${title}</h3>${description}${deliverable}</div></li>`
    })
    .join('')}</ul>`
}

function aiDelivery(items: readonly z.infer<typeof row>[], link: string): string {
  const intro = items[0]?.text
  if (!intro) return ''
  const principles = items
    .map(({ title, text: description }, index) => {
      const icon = principleIcons[index] ?? principleIcons[2]
      return `<li><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icon}</svg><div><h3>${escape(title)}</h3>${index === 0 ? '' : `<p>${escape(description)}</p>`}</div></li>`
    })
    .join('')
  return `<div class="home-ai-principles"><p>${escape(intro)}</p><ul>${principles}</ul>${link}</div>
    <figure class="home-ai-workflow">
      <figcaption>AI accelerates the work. Engineers own the outcome.</figcaption>
      <p>Human oversight at every stage</p>
      <ol role="list">
        <li><strong>Assist</strong><span>AI supports engineering tasks.</span></li>
        <li><strong>Verify</strong><span>Engineers review changes and test the software.</span></li>
        <li><strong>Release</strong><span>Engineers approve software that meets release criteria.</span></li>
      </ol>
    </figure>`
}

export function renderHomepage(input: {
  h1: string
  summary?: string | undefined
  assetPath: string
  sections: readonly Section[]
  resolve: (id: string) => string | undefined
  resources: ReadonlyMap<string, string>
  related?: Readonly<Record<string, { items: { path: string; title: string }[] }>> | undefined
  email?: string | undefined
  published?: boolean | undefined
  redesign?: boolean | undefined
  review?: readonly HomepageReviewSection[] | undefined
  quickStartReview?: readonly QuickStartCopy[] | undefined
}): string | undefined {
  const source = input.sections.find((section) => section.type === 'hero')
  const redesigned =
    input.redesign ||
    source ||
    input.sections.some((section) => section.anchor === 'quick-start' || section.anchor === 'ai')
  if (!redesigned) return undefined
  const heroCopy = hero.safeParse(source?.data).data
  const button = (link: Link | undefined, secondary = false): string =>
    link && (localHref(link.href) || /^#[a-z][a-z0-9-]*$/.test(link.href) || /^mailto:[^\s?]+$/.test(link.href))
      ? `<a class="button${secondary ? ' home-secondary' : ''}" href="${escape(link.href)}">${escape(link.label)}</a>`
      : ''
  const resolve = (value: z.infer<typeof action> | undefined): Link | undefined => {
    const href = value ? input.resolve(value.targetRef) : undefined
    return href && value ? { href, label: value.label } : undefined
  }
  const email = z.email().safeParse(input.email).data
  const emailAction = email ? { href: 'mailto:' + email, label: 'Email Enosis' } : undefined
  const heroAction = heroCopy ? (resolve(heroCopy.primary) ?? emailAction) : undefined
  const illustration = (file: string, width: number, height: number) =>
    `<img class="home-illustration" src="${escape(input.assetPath + file)}" alt="" width="${String(width)}" height="${String(height)}" loading="lazy" decoding="async">`
  // Decorative: the H1, lede and actions carry the meaning. Sized for the LCP slot at each breakpoint.
  const art = escape(input.assetPath + 'hero-engineering')
  const heroArt = `<img class="home-illustration home-hero-art" src="${art}.webp" srcset="${art}-480.webp 480w, ${art}.webp 724w" sizes="(min-width: 64em) min(31.5rem, 40vw), (min-width: 48em) min(42vw, 26rem), min(78vw, 18.75rem)" alt="" width="724" height="828" fetchpriority="high" decoding="async">`
  const actions = button(heroAction) + button(resolve(heroCopy?.secondary), true)
  const review = input.published ? undefined : input.review
  const heroHtml = `<section id="hero" aria-labelledby="home-title" class="hero home-hero"><div class="wrap hero-inner${source ? ' home-hero-grid' : ''}"><div>${heroCopy?.eyebrow ? `<p class="eyebrow">${escape(heroCopy.eyebrow)}</p>` : ''}<h1 id="home-title">${escape(input.h1)}</h1>${heroCopy?.lede || input.summary ? `<p class="lede">${escape(heroCopy?.lede ?? input.summary ?? '')}</p>` : ''}${actions ? `<div class="hero-actions">${actions}</div>` : ''}</div>${source ? heroArt : ''}</div></section>`
  const livePaths = new Set(input.resources.values())

  function sectionBody(section: Section, link: string): string {
    const data = section.data
    switch (section.type) {
      case 'direct_summary': {
        const overview = text.safeParse(data).data
        if (!overview) return ''
        const about = input.resources.get('about')
        const summary = `<p>${escape(overview.text)}</p>`
        if (section.anchor === 'about') {
          const link = about && localHref(about) ? actionLink('About Enosis Solutions', about, true) : ''
          return `<div class="home-about-copy">${summary}${link}</div>`
        }
        return (
          summary + (about && localHref(about) ? `<p><a href="${escape(about)}">About Enosis Solutions</a></p>` : '')
        )
      }
      case 'challenges': {
        const cards = cardList(
          z
            .object({ pairs: z.array(z.object({ problem: z.string(), response: z.string() })) })
            .safeParse(data)
            .data?.pairs.map(({ problem, response }) => ({
              title: problem,
              text: response,
              ...(section.anchor === 'challenges' ? { icon: challengeIcon(problem) } : {}),
            })) ?? [],
        )
        if (!cards || section.anchor !== 'challenges') return cards
        const contact = input.resources.get('contact')
        const talk = contact && localHref(contact) ? actionLink('Talk to our team', contact, true) : ''
        return cards + (talk ? `<div class="home-challenges-contact"><p>Not sure where to start?</p>${talk}</div>` : '')
      }
      case 'capabilities': {
        const groups =
          z.object({ groups: z.array(z.object({ items: z.array(row) })) }).safeParse(data).data?.groups ?? []
        const items = groups.flatMap(({ items }) =>
          items.map((item) => ({ ...item, href: input.resources.get(item.title) })),
        )
        return section.anchor === 'services' ? serviceCards(items) : cardList(items)
      }
      case 'governance': {
        const items = rows.safeParse(data).data?.items ?? []
        if (section.anchor === 'ai') return aiDelivery(items, link)
        const cards = cardList(items)
        return cards
          ? `<div class="home-ai-content">${cards}${illustration('ai-engineering.svg', 1000, 450)}</div>`
          : ''
      }
      case 'why_enosis':
        return cardList(rows.safeParse(data).data?.items ?? [])
      case 'approach':
        return cardList(z.object({ steps: z.array(row) }).safeParse(data).data?.steps ?? [], 'ol')
      case 'engagement_models':
        return cardList(
          z
            .object({
              items: z.array(z.object({ name: z.string(), text: z.string(), bestFor: z.string().optional() })),
            })
            .safeParse(data)
            .data?.items.map(({ name, text: description, bestFor }) => ({ title: name, text: description, bestFor })) ??
            [],
        )
      case 'offering': {
        const offering = offeringPayload.safeParse(data).data
        if (!offering) return ''
        if (section.anchor === 'quick-start') {
          const reviewCopy = new Map(
            input.published ? [] : (input.quickStartReview ?? []).map((card) => [card.title, card] as const),
          )
          const cards = offering.quickStartCards
            ? offering.quickStartCards.map((card) => ({ ...card, href: input.resolve(card.serviceRef) }))
            : offering.bullets.map((title) => ({ ...reviewCopy.get(title), title, href: input.resources.get(title) }))
          const grid = quickStartGrid(input.published ? cards.filter(({ href }) => href && localHref(href)) : cards)
          const contact = input.resources.get('contact') ?? emailAction?.href
          const primary = contact ? button({ label: 'Discuss Your Requirements', href: contact }) : ''
          const next = primary
            ? `<div class="home-quick-start-next"><div><h3>Not sure where to start?</h3><p>Discuss the scope, deliverables and timing for your next step.</p></div><div class="home-quick-start-actions">${primary}</div></div>`
            : ''
          return `<p class="home-quick-start-intro">${escape(offering.text)}</p>${grid}${next}`
        }
        const items = offering.bullets.flatMap((title) => {
          const href = input.resources.get(title)
          return input.published && !href ? [] : [{ title, href }]
        })
        return `<p>${escape(offering.text)}</p>${cardList(items)}`
      }
      case 'stats': {
        if (!input.published) return ''
        const facts =
          z
            .object({
              items: z.array(
                z.object({ label: z.string(), value: z.string(), unit: z.string().optional(), period: z.string() }),
              ),
            })
            .safeParse(data).data?.items ?? []
        return facts.length
          ? `<dl class="home-facts">${facts.map((fact) => `<div><dt>${escape(fact.label)}</dt><dd><strong>${escape(fact.value + (fact.unit ?? ''))}</strong><span>${escape(fact.period)}</span></dd></div>`).join('')}</dl>`
          : ''
      }
      case 'proof_strip': {
        if (!input.published) return ''
        const items =
          z
            .object({
              items: z.array(
                z.object({
                  proof: z.object({ statement: z.string(), approvalState: z.literal('approved') }).optional(),
                }),
              ),
            })
            .safeParse(data).data?.items ?? []
        return cardList(items.flatMap(({ proof }) => (proof ? [{ title: proof.statement }] : [])))
      }
      case 'case_cards':
      case 'related_insights':
      case 'related_industries': {
        const records = section.id ? (input.related?.[section.id]?.items ?? []) : []
        return cardList(
          records.filter((item) => livePaths.has(item.path)).map(({ title, path }) => ({ title, href: path })),
        )
      }
      case 'entity_cards': {
        const cards =
          z
            .object({
              items: z.array(z.object({ title: z.string(), path: z.string(), summary: z.string().optional() })),
            })
            .safeParse(data).data?.items ?? []
        return cardList(
          cards
            .filter(({ path }) => livePaths.has(path))
            .map(({ title, path, summary }) => ({ title, href: path, text: summary })),
        )
      }
      case 'faq': {
        const faq =
          z.object({ items: z.array(z.object({ question: z.string(), answer: z.string() })) }).safeParse(data).data
            ?.items ?? []
        return faqList(faq)
      }
      case 'testimonial': {
        if (!input.published) return ''
        const quote = z.object({ quote: z.string(), attribution: z.string() }).safeParse(data).data
        return quote
          ? `<figure><blockquote>${escape(quote.quote)}</blockquote><figcaption>${escape(quote.attribution)}</figcaption></figure>`
          : ''
      }
      case 'cta_block': {
        const close = z.object({ headline: z.string(), text: z.string().optional(), cta: action }).safeParse(data).data
        const contact = close ? resolve(close.cta) : undefined
        const cta = button(contact ?? emailAction)
        const emailLink =
          contact && emailAction
            ? `<a class="home-contact-email" href="${escape(emailAction.href)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>Email Us</a>`
            : ''
        return close && cta
          ? `${close.text ? `<p>${escape(close.text)}</p>` : ''}<div class="home-contact-actions">${cta}${emailLink}</div>`
          : ''
      }
      default:
        return ''
    }
  }

  const sections = input.sections
    .filter((section) => section !== source)
    .flatMap((section) => {
      const anchor = section.anchor ?? section.type.replaceAll('_', '-')
      const action = actionsBySection[anchor]
      const fallback = action?.fallback ? input.resources.get(action.fallback) : undefined
      const link = action
        ? actionLink(action.label, input.resources.get(action.target) ?? fallback, action.outlined)
        : ''
      const html = sectionBody(section, link)
      if (!html) return []
      const close =
        section.type === 'cta_block'
          ? z.object({ headline: z.string() }).safeParse(section.data).data?.headline
          : undefined
      const heading = close ?? section.heading ?? section.type.replaceAll('_', ' ')
      return [
        {
          anchor,
          heading,
          html,
          link: section.type === 'governance' && anchor === 'ai' ? '' : link,
          close: section.type === 'cta_block',
        },
      ]
    })
  for (const section of (review ?? []).toReversed()) {
    if (sections.some(({ anchor }) => anchor === section.anchor)) continue
    const index = sections.findIndex(({ anchor }) => anchor === section.before)
    sections.splice(index < 0 ? sections.length : index, 0, {
      anchor: section.anchor,
      heading: section.heading ?? '',
      html: reviewContent(section, input.assetPath, input.resources),
      link: framedBand(section.anchor) ? reviewLink(section, input.resources) : '',
      close: false,
    })
  }
  const bands = sections
    .map(({ anchor, heading, html, link, close }) => {
      const id = escape(anchor)
      const title = heading ? `<h2 id="${id}-title">${escape(heading)}</h2>` : ''
      const labelledBy = heading ? ` aria-labelledby="${id}-title"` : ''
      let content = title + html + link
      if (
        (anchor === 'services' || anchor === 'quick-start' || anchor === 'engagement' || framedBand(anchor)) &&
        link
      ) {
        content = `<div class="home-services-heading">${title}${link}</div>${html}`
      }
      if (anchor === 'ai')
        content = `<div class="home-ai-heading"><p class="home-section-kicker">Our Engineering Approach</p>${title}</div>${html}${link}`
      const kicker = KICKERS[anchor]
      if (anchor === 'why')
        content = `<div class="home-why-heading"><p class="home-section-kicker">${escape(kicker ?? '')}</p>${title}</div>${html}${link}`
      else if (kicker && anchor !== 'work' && anchor !== 'ai')
        content = `<p class="home-section-kicker">${escape(kicker)}</p>${content}`
      if (anchor === 'work') content = `<p class="home-section-kicker">Our Work</p>${content}`
      if (anchor === 'quick-start')
        content = `<p class="home-section-kicker">Quick-Start Engineering Services</p>${content}`
      if (anchor === 'about')
        content = `<div class="home-about-heading"><p class="home-section-kicker">About Enosis</p>${title}</div>${html}${link}`
      if (anchor === 'challenges') content = `<p class="home-section-kicker">How We Help</p>${content}`
      if (anchor === 'services') content = `<p class="home-section-kicker">Our Services</p>${content}`
      if (anchor === 'faq') {
        content = `<div class="home-faq-heading"><p class="home-section-kicker">Common questions</p>${title}<p>Answers to common questions about our engineering services, development practices and ways of working.</p></div>${html}`
      }
      if (close) content = `<div class="home-contact-copy">${content}</div>${contactArtwork}`
      return `<section id="${id}"${labelledBy} class="home-band${close ? ' home-contact' : ''}"><div class="wrap home-band-inner">${content}</div></section>`
    })
    .join('')
  return `<main id="main" tabindex="-1" class="home-page">${heroHtml}<div class="home-content">${bands}</div></main>`
}
