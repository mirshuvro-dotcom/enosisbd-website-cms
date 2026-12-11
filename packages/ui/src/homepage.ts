import { z } from 'zod'
import { escape, localHref } from './html'

type Link = { label: string; href: string }
type Question = { question: string; answer: string }
export interface HomepageReviewSection {
  anchor: string
  before: string
  heading: string
  note?: string
  facts?: readonly { label: string; value: string }[]
  cards?: readonly { title: string; text: string; image: string; alt: string; target?: string }[]
  questions?: readonly Question[]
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
const actionsBySection: Readonly<Record<string, { label: string; target: string }>> = {
  services: { label: 'Explore all services', target: 'services' },
  ai: { label: 'Explore our engineering approach', target: 'engineering-approach' },
  engagement: { label: 'Compare engagement models', target: 'engagement-models' },
  'quick-start': { label: 'Explore quick-start services', target: 'Quick-Start Services' },
}

function faqList(items: readonly Question[]) {
  return items.length
    ? `<div class="home-faq">${items.map(({ question, answer }) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</div>`
    : ''
}

const actionLink = (label: string, href: string | undefined) =>
  href && (localHref(href) || z.url({ protocol: /^https$/ }).safeParse(href).success)
    ? `<a class="home-action-link" href="${escape(href)}">${escape(label)}</a>`
    : ''

function reviewContent(section: HomepageReviewSection, assets: string, resources: ReadonlyMap<string, string>) {
  const facts = section.facts?.map(
    ({ label, value }) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`,
  )
  const cards = section.cards?.map(({ title, text, image, alt, target }) => {
    const path = escape(assets + image)
    const href = target ? resources.get(target) : undefined
    return `<li><figure><img src="${path}-480.webp" srcset="${path}-480.webp 480w, ${path}-960.webp 960w" sizes="(min-width: 64em) 30vw, (min-width: 40em) 47vw, 90vw" alt="${escape(alt)}" width="480" height="320" loading="lazy" decoding="async"><figcaption>Concept illustration</figcaption></figure><h3>${href ? actionLink(title, href) : escape(title)}</h3><p>${escape(text)}</p></li>`
  })
  const link = section.link
    ? actionLink(section.link.label, 'target' in section.link ? resources.get(section.link.target) : section.link.href)
    : ''
  return `${section.note ? `<p class="home-review-note">${escape(section.note)}</p>` : ''}${facts?.length ? `<dl class="home-evidence">${facts.join('')}</dl>` : ''}${cards?.length ? `<ul class="home-image-cards">${cards.join('')}</ul>` : ''}${faqList(section.questions ?? [])}${link}`
}

function cardList(
  items: readonly { title: string; text?: string | undefined; href?: string | undefined }[],
  type = 'ul',
): string {
  if (!items.length) return ''
  const tag = type === 'ol' ? 'ol' : 'ul'
  return `<${tag} class="home-cards">${items.map((item) => `<li><h3>${item.href && localHref(item.href) ? `<a href="${escape(item.href)}">${escape(item.title)}</a>` : escape(item.title)}</h3>${item.text ? `<p>${escape(item.text)}</p>` : ''}</li>`).join('')}</${tag}>`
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

  function sectionBody(section: Section): string {
    const data = section.data
    switch (section.type) {
      case 'direct_summary': {
        const overview = text.safeParse(data).data
        const about = input.resources.get('about')
        return overview
          ? `<p>${escape(overview.text)}</p>${about && localHref(about) ? `<p><a href="${escape(about)}">About Enosis Solutions</a></p>` : ''}`
          : ''
      }
      case 'challenges':
        return cardList(
          z
            .object({ pairs: z.array(z.object({ problem: z.string(), response: z.string() })) })
            .safeParse(data)
            .data?.pairs.map(({ problem, response }) => ({ title: problem, text: response })) ?? [],
        )
      case 'capabilities': {
        const groups =
          z.object({ groups: z.array(z.object({ items: z.array(row) })) }).safeParse(data).data?.groups ?? []
        return cardList(
          groups.flatMap(({ items }) => items.map((item) => ({ ...item, href: input.resources.get(item.title) }))),
        )
      }
      case 'governance': {
        const cards = cardList(rows.safeParse(data).data?.items ?? [])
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
            .object({ items: z.array(z.object({ name: z.string(), text: z.string() })) })
            .safeParse(data)
            .data?.items.map(({ name, text: description }) => ({ title: name, text: description })) ?? [],
        )
      case 'offering': {
        const offering = z.object({ text: z.string(), bullets: z.array(z.string()) }).safeParse(data).data
        const items =
          offering?.bullets.flatMap((title) => {
            const href = input.resources.get(title)
            return input.published && !href ? [] : [{ title, href }]
          }) ?? []
        return offering ? `<p>${escape(offering.text)}</p>${cardList(items)}` : ''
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
        const emailLink = contact && emailAction ? `<a href="${escape(emailAction.href)}">Email Enosis</a>` : ''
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
      const html = sectionBody(section)
      if (!html) return []
      const close =
        section.type === 'cta_block'
          ? z.object({ headline: z.string() }).safeParse(section.data).data?.headline
          : undefined
      const heading = close ?? section.heading ?? section.type.replaceAll('_', ' ')
      const anchor = section.anchor ?? section.type.replaceAll('_', '-')
      const action = actionsBySection[anchor]
      const link = action ? actionLink(action.label, input.resources.get(action.target)) : ''
      return [{ anchor, heading, html: html + link, close: section.type === 'cta_block' }]
    })
  for (const section of (review ?? []).toReversed()) {
    if (sections.some(({ anchor }) => anchor === section.anchor)) continue
    const index = sections.findIndex(({ anchor }) => anchor === section.before)
    sections.splice(index < 0 ? sections.length : index, 0, {
      anchor: section.anchor,
      heading: section.heading,
      html: reviewContent(section, input.assetPath, input.resources),
      close: false,
    })
  }
  const bands = sections
    .map(({ anchor, heading, html, close }) => {
      const id = escape(anchor)
      const title = `<h2 id="${id}-title">${escape(heading)}</h2>`
      return `<section id="${id}" aria-labelledby="${id}-title" class="home-band${close ? ' home-contact' : ''}"><div class="wrap home-band-inner">${title}${html}</div></section>`
    })
    .join('')
  return `<main id="main" tabindex="-1" class="home-page">${heroHtml}<div class="home-content">${bands}</div></main>`
}
