import { z } from 'zod'
import { escape } from './html'

/**
 * The Quick-Start service page layout (template A): hero with one action, a main column of titled bands, an "at a glance" panel
 * beside it, and one closing call to action. Same markup and classes as the approved Software Architecture Review design
 * (`design/prototypes/public-demo`), driven by the page's sections so every Quick-Start service reads the same way.
 * PURE: no I/O. Section types it does not lay out are handed to `fallback`, never dropped.
 */
type Section = {
  id?: string | undefined
  anchor?: string | undefined
  heading?: string | undefined
  type: string
  data: unknown
}
const action = z.object({ label: z.string(), targetRef: z.string() })
const text = z.object({ text: z.string() })
const schemas = {
  hero: z.object({ eyebrow: z.string().optional(), lede: z.string(), primary: action }),
  summary: text,
  challenges: z.object({ pairs: z.array(z.object({ problem: z.string(), response: z.string() })) }),
  who: z.object({ triggers: z.array(z.string()), notAFit: z.array(z.string()).default([]) }),
  offering: z.object({ text: z.string(), bullets: z.array(z.string()).default([]) }),
  deliverables: z.object({ items: z.array(z.object({ title: z.string() })) }),
  steps: z.object({
    steps: z.array(z.object({ title: z.string(), text: z.string(), deliverable: z.string().optional() })),
  }),
  scope: z.object({ included: z.array(z.string()), excluded: z.array(z.string()) }),
  faq: z.object({ items: z.array(z.object({ question: z.string(), answer: z.string() })) }),
  glance: z.object({ items: z.array(z.object({ kind: z.string(), value: z.string() })) }),
  cta: z.object({ headline: z.string(), text: z.string().optional(), cta: action }),
}
/** One consistent heading per type, so a Quick-Start page does not depend on what an editor typed. */
const HEADING: Record<string, string> = {
  direct_summary: 'What it is',
  challenges: 'Why teams start here',
  who_its_for: 'Who it is for',
  offering: 'What we cover',
  deliverables: 'What you receive',
  approach: 'How it works',
  scope_boundaries: 'Scope',
  next_steps: 'What happens next',
  faq: 'Frequently asked questions',
}
const GLANCE: Record<string, string> = {
  duration: 'Duration',
  scope: 'Scope',
  deliverables: 'Deliverables',
  client_involvement: 'Your time',
  pricing: 'Pricing',
  format: 'Format',
}
const list = (items: readonly string[]) => `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`
const para = (value: string) => `<p>${escape(value)}</p>`
const dl = (rows: readonly { term: string; detail: string }[]) =>
  `<dl>${rows.map((r) => `<div><dt>${escape(r.term)}</dt><dd>${escape(r.detail)}</dd></div>`).join('')}</dl>`
const band = (heading: string, body: string, id?: string) =>
  `<section class="band"${id ? ` id="${escape(id)}"` : ''}><h2>${escape(heading)}</h2>${body}</section>`
const button = (label: string, href: string | undefined) =>
  href ? `<a href="${escape(href)}" class="button">${escape(label)}</a>` : ''

export function renderQuickStart(input: {
  h1: string
  summary: string
  sections: readonly Section[]
  resolve: (id: string) => string | undefined
  fallback: (section: Section) => string
}): string {
  const { sections } = input
  const find = (type: string) => sections.find((s) => s.type === type)?.data
  const hero = schemas.hero.safeParse(find('hero')).data
  const glance = schemas.glance.safeParse(find('service_glance')).data
  const close = schemas.cta.safeParse(find('cta_block')).data
  const heroLink = hero ? input.resolve(hero.primary.targetRef) : undefined
  const body = sections
    .map((section): string => {
      const data = section.data
      const id = section.anchor
      const heading = HEADING[section.type]
      switch (section.type) {
        case 'hero':
        case 'service_glance':
        case 'cta_block':
        case 'related_services':
          return ''
        case 'direct_summary': {
          const v = schemas.summary.safeParse(data).data
          return v && heading ? band(heading, para(v.text), id) : ''
        }
        case 'challenges': {
          const v = schemas.challenges.safeParse(data).data
          return v && heading
            ? band(heading, v.pairs.map((p) => `<h3>${escape(p.problem)}</h3>${para(p.response)}`).join(''), id)
            : ''
        }
        case 'who_its_for': {
          const v = schemas.who.safeParse(data).data
          return v && heading
            ? band(heading, list(v.triggers) + (v.notAFit.length ? `<h3>Not a fit</h3>${list(v.notAFit)}` : ''), id)
            : ''
        }
        case 'offering': {
          const v = schemas.offering.safeParse(data).data
          return v && heading ? band(heading, para(v.text) + (v.bullets.length ? list(v.bullets) : ''), id) : ''
        }
        case 'deliverables': {
          const v = schemas.deliverables.safeParse(data).data
          return v && heading ? band(heading, list(v.items.map((i) => i.title)), id) : ''
        }
        case 'approach':
        case 'next_steps': {
          const v = schemas.steps.safeParse(data).data
          return v && heading
            ? band(
                heading,
                `<ol>${v.steps.map((s) => `<li><strong>${escape(s.title)}.</strong> ${escape(s.text)}</li>`).join('')}</ol>`,
                id,
              )
            : ''
        }
        case 'scope_boundaries': {
          const v = schemas.scope.safeParse(data).data
          return v && heading
            ? band(heading, `<h3>Included</h3>${list(v.included)}<h3>Not included</h3>${list(v.excluded)}`, id)
            : ''
        }
        case 'faq': {
          const v = schemas.faq.safeParse(data).data
          return v && heading
            ? band(heading, v.items.map((q) => `<h3>${escape(q.question)}</h3>${para(q.answer)}`).join(''), id)
            : ''
        }
        default:
          return input.fallback(section)
      }
    })
    .join('')
  const aside = glance
    ? `<aside class="assessment-price" aria-labelledby="glance-heading"><h2 id="glance-heading">At a glance</h2>${dl(
        glance.items.map((i) => ({ term: GLANCE[i.kind] ?? i.kind, detail: i.value })),
      )}${hero ? button(hero.primary.label, heroLink) : ''}</aside>`
    : ''
  const closing = close
    ? `<section class="band" id="contact"><h2>${escape(close.headline)}</h2>${close.text ? para(close.text) : ''}${button(close.cta.label, input.resolve(close.cta.targetRef))}</section>`
    : ''
  return `<main id="main" tabindex="-1"><div class="hero"><div class="wrap hero-inner">${hero?.eyebrow ? `<p class="eyebrow">${escape(hero.eyebrow)}</p>` : ''}<h1>${escape(input.h1)}</h1>${hero?.lede || input.summary ? `<p class="lede">${escape(hero?.lede ?? input.summary)}</p>` : ''}${hero ? button(hero.primary.label, heroLink) : ''}</div></div><div class="wrap"><div class="assessment-grid"><div>${body}</div>${aside}</div>${closing}</div></main>`
}
