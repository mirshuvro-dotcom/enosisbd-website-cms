import { z } from 'zod'
import { escape, localHref } from './html'

type Link = { label: string; href: string }
type Section = { id?: string | undefined; anchor?: string | undefined; heading?: string | undefined; type: string; data: unknown }
const row = z.object({ title: z.string(), text: z.string() })
const rows = z.object({ items: z.array(row) })
const action = z.object({ label: z.string(), targetRef: z.string() })
const hero = z.object({ eyebrow: z.string().optional(), lede: z.string(), primary: action, secondary: action.optional() })
const text = z.object({ text: z.string() })

function cardList(items: readonly { title: string; text?: string | undefined; href?: string | undefined }[], type = 'ul'): string {
  if (!items.length) return ''
  const tag = type === 'ol' ? 'ol' : 'ul'
  return `<${tag} class="home-cards">${items.map((item) => `<li><h3>${item.href && localHref(item.href) ? `<a href="${escape(item.href)}">${escape(item.title)}</a>` : escape(item.title)}</h3>${item.text ? `<p>${escape(item.text)}</p>` : ''}</li>`).join('')}</${tag}>`
}

export function renderHomepage(input: {
  h1: string; summary?: string | undefined; assetPath: string; sections: readonly Section[];
  resolve: (id: string) => string | undefined; resources: ReadonlyMap<string, string>;
  related?: Readonly<Record<string, { items: { path: string; title: string }[] }>> | undefined;
  email?: string | undefined; published?: boolean | undefined;
}): string | undefined {
  const source = input.sections.find((section) => section.type === 'hero')
  if (!source) return undefined // Existing homepage revisions use their existing layout until the redesign is approved.
  const heroCopy = hero.safeParse(source.data).data
  const button = (link: Link | undefined, secondary = false): string =>
    link && (localHref(link.href) || /^#[a-z][a-z0-9-]*$/.test(link.href) || /^mailto:[^\s?]+$/.test(link.href))
      ? `<a class="button${secondary ? ' home-secondary' : ''}" href="${escape(link.href)}">${escape(link.label)}</a>` : ''
  const resolve = (value: z.infer<typeof action> | undefined): Link | undefined => {
    const href = value ? input.resolve(value.targetRef) : undefined
    return href && value ? { href, label: value.label } : undefined
  }
  const email = z.email().safeParse(input.email).data
  const emailAction = email ? { href: 'mailto:' + email, label: 'Email Enosis' } : undefined
  const heroAction = resolve(heroCopy?.primary) ?? emailAction
  const illustration = (file: string, width: number, height: number, eager = false) =>
    `<img class="home-illustration" src="${escape(input.assetPath + file)}" alt="" width="${String(width)}" height="${String(height)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
  const actions = button(heroAction) + button(resolve(heroCopy?.secondary), true)
  const heroHtml = `<div class="hero home-hero"><div class="wrap hero-inner home-hero-grid"><div>${heroCopy?.eyebrow ? `<p class="eyebrow">${escape(heroCopy.eyebrow)}</p>` : ''}<h1>${escape(input.h1)}</h1>${heroCopy?.lede || input.summary ? `<p class="lede">${escape(heroCopy?.lede ?? input.summary ?? '')}</p>` : ''}${actions ? `<div class="hero-actions">${actions}</div>` : ''}</div>${illustration('hero-engineering.svg', 900, 640, true)}</div></div>`

  function sectionBody(section: Section): string {
    const data = section.data
    switch (section.type) {
      case 'direct_summary': {
        const overview = text.safeParse(data).data
        const about = input.resources.get('about')
        return overview ? `<p>${escape(overview.text)}</p>${about && localHref(about) ? `<p><a href="${escape(about)}">About Enosis Solutions</a></p>` : ''}` : ''
      }
      case 'challenges':
        return cardList(z.object({ pairs: z.array(z.object({ problem: z.string(), response: z.string() })) }).safeParse(data).data?.pairs.map(({ problem, response }) => ({ title: problem, text: response })) ?? [])
      case 'capabilities': {
        const groups = z.object({ groups: z.array(z.object({ items: z.array(row) })) }).safeParse(data).data?.groups ?? []
        return cardList(groups.flatMap(({ items }) => items.map((item) => ({ ...item, href: input.resources.get(item.title) }))))
      }
      case 'governance': {
        const cards = cardList(rows.safeParse(data).data?.items ?? [])
        return cards ? `<div class="home-ai-content">${cards}${illustration('ai-engineering.svg', 1000, 450)}</div>` : ''
      }
      case 'why_enosis':
        return cardList(rows.safeParse(data).data?.items ?? [])
      case 'approach':
        return cardList(z.object({ steps: z.array(row) }).safeParse(data).data?.steps ?? [], 'ol')
      case 'engagement_models':
        return cardList(z.object({ items: z.array(z.object({ name: z.string(), text: z.string() })) }).safeParse(data).data?.items.map(({ name, text: description }) => ({ title: name, text: description })) ?? [])
      case 'offering': {
        const offering = z.object({ text: z.string(), bullets: z.array(z.string()) }).safeParse(data).data
        return offering ? `<p>${escape(offering.text)}</p>${cardList(offering.bullets.map((title) => ({ title, href: input.resources.get(title) })))}` : ''
      }
      case 'stats': {
        if (!input.published) return ''
        const facts = z.object({ items: z.array(z.object({ label: z.string(), value: z.string(), unit: z.string().optional(), period: z.string() })) }).safeParse(data).data?.items ?? []
        return facts.length ? `<dl class="home-facts">${facts.map((fact) => `<div><dt>${escape(fact.label)}</dt><dd><strong>${escape(fact.value + (fact.unit ?? ''))}</strong><span>${escape(fact.period)}</span></dd></div>`).join('')}</dl>` : ''
      }
      case 'case_cards':
      case 'related_insights':
      case 'related_industries': {
        const records = section.id ? input.related?.[section.id]?.items ?? [] : []
        return cardList(records.filter((item) => [...input.resources.values()].includes(item.path)).map(({ title, path }) => ({ title, href: path })))
      }
      case 'entity_cards': {
        const cards = z.object({ items: z.array(z.object({ title: z.string(), path: z.string(), summary: z.string().optional() })) }).safeParse(data).data?.items ?? []
        return cardList(cards.filter(({ path }) => [...input.resources.values()].includes(path)).map(({ title, path, summary }) => ({ title, href: path, text: summary })))
      }
      case 'faq': {
        const faq = z.object({ items: z.array(z.object({ question: z.string(), answer: z.string() })) }).safeParse(data).data?.items ?? []
        return faq.length ? `<div class="home-faq">${faq.map(({ question, answer }) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</div>` : ''
      }
      case 'testimonial': {
        if (!input.published) return ''
        const quote = z.object({ quote: z.string(), attribution: z.string() }).safeParse(data).data
        return quote ? `<figure><blockquote>${escape(quote.quote)}</blockquote><figcaption>${escape(quote.attribution)}</figcaption></figure>` : ''
      }
      case 'cta_block': {
        const close = z.object({ headline: z.string(), text: z.string().optional(), cta: action }).safeParse(data).data
        const cta = close ? button(resolve(close.cta) ?? emailAction) : ''
        return close && cta ? `${close.text ? `<p>${escape(close.text)}</p>` : ''}${cta}` : ''
      }
      default:
        return ''
    }
  }

  const sections = input.sections.filter((section) => section !== source).map((section) => {
    const html = sectionBody(section)
    if (!html) return ''
    const close = section.type === 'cta_block' ? z.object({ headline: z.string() }).safeParse(section.data).data?.headline : undefined
    const heading = close ?? section.heading ?? section.type.replaceAll('_', ' ')
    const anchor = section.anchor ?? section.type.replaceAll('_', '-')
    return `<section id="${escape(anchor)}" class="home-band${section.type === 'cta_block' ? ' home-contact' : ''}"><h2>${escape(heading)}</h2>${html}</section>`
  }).join('')
  return `<main id="main" tabindex="-1" class="home-page">${heroHtml}<div class="wrap home-content">${sections}</div></main>`
}
