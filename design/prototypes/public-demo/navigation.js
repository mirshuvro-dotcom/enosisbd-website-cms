const menu = document.querySelector('nav[aria-label="Main navigation"]')
const services = menu?.querySelector('.services-menu')
const sideBySide = window.matchMedia('(min-width: 64em) and (min-height: 35em)')
// Below this width the menu is a slide-out drawer; accordions replace the desktop dropdowns.
const compact = window.matchMedia('(max-width: 63.99em)')
const root = document.documentElement
const toggle = document.querySelector('.nav-toggle')
const closeButton = menu?.querySelector('.nav-close')
const backdrop = document.querySelector('.nav-backdrop')
const floatingMast = document.querySelector('.demo-redesigned-home .mast')
const backToTop = document.querySelector('.site-footer-top')

if (floatingMast || backToTop) {
  backToTop?.setAttribute('data-floating', '')
  const updateScrollState = () => {
    floatingMast?.toggleAttribute('data-scrolled', window.scrollY > 0)
    backToTop?.toggleAttribute('data-visible', window.scrollY >= window.innerHeight)
  }
  window.addEventListener('scroll', updateScrollState, { passive: true })
  window.addEventListener('resize', updateScrollState)
  window.addEventListener('pageshow', updateScrollState)
  updateScrollState()
}

function selectInitialCategory() {
  if (!services?.open || !sideBySide.matches || services.querySelector('.service-category[open]')) return
  const current = services.querySelector('[aria-current="page"]')?.closest('.service-category')
  const category = current ?? services.querySelector('.service-category')
  if (category) category.open = true
}

services?.addEventListener('toggle', selectInitialCategory)
sideBySide.addEventListener('change', selectInitialCategory)

services?.addEventListener('pointerover', (event) => {
  if (!sideBySide.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return
  const category = event.target.closest('.service-category > summary')?.parentElement
  // Keep the focused link visible while a keyboard user is inside the service list.
  if (!category || services.querySelector('.service-category > ul :focus, .service-category > ul:focus')) return
  category.open = true
})

services?.addEventListener('click', (event) => {
  if (sideBySide.matches && event.target instanceof Element && event.target.closest('.service-category[open] > summary')) {
    event.preventDefault()
  }
})

document.addEventListener('click', (event) => {
  const openMenu = menu?.querySelector('details[open]')
  if (!openMenu || !(event.target instanceof Element)) return
  if (!menu.contains(event.target) || event.target.closest('a[href]')) openMenu.open = false
})

menu?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || compact.matches) return
  const selector = sideBySide.matches ? 'details[name="site-navigation"][open]' : 'details[open]'
  const current = event.target instanceof Element ? event.target.closest(selector) : null
  const openMenu = current ?? menu.querySelector('details[open]')
  if (!openMenu) return
  openMenu.open = false
  openMenu.querySelector('summary')?.focus()
})

function revealCategory() {
  if (!location.hash) return
  const target = document.getElementById(location.hash.slice(1))
  if (target?.parentElement instanceof HTMLDetailsElement) target.parentElement.open = true
}

window.addEventListener('hashchange', revealCategory)
revealCategory()

// Drawer: everything outside the open menu is made inert, which also keeps focus inside it.
const outside = () =>
  ['main', '.site-footer', '.wordmark', '.mast-cta', '.skip', '.cms-preview-toolbar', '.nav-toggle']
    .map((selector) => document.querySelector(selector))
    .filter(Boolean)

function setDrawer(open, restoreFocus = true) {
  if (!menu || !toggle || root.classList.contains('nav-open') === open) return
  root.classList.toggle('nav-open', open)
  menu.toggleAttribute('data-open', open)
  toggle.setAttribute('aria-expanded', String(open))
  for (const element of outside()) element.inert = open
  if (open) closeButton?.focus()
  else if (restoreFocus) toggle.focus()
}

toggle?.addEventListener('click', () => setDrawer(!root.classList.contains('nav-open')))
closeButton?.addEventListener('click', () => setDrawer(false))
backdrop?.addEventListener('click', () => setDrawer(false))
menu?.addEventListener('click', (event) => {
  if (compact.matches && event.target instanceof Element && event.target.closest('a[href]')) setDrawer(false, false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && root.classList.contains('nav-open')) setDrawer(false)
})
menu?.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || !root.classList.contains('nav-open')) return
  const items = [...menu.querySelectorAll('button, a[href], summary')].filter((item) => item.checkVisibility?.() ?? true)
  const first = items[0]
  const last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
})
compact.addEventListener('change', () => {
  if (!compact.matches) setDrawer(false, false)
})

const trustFigures = document.querySelectorAll(
  '.demo-redesigned-home #trust .home-evidence dd, .demo-redesigned-home #trust .home-facts dd > strong',
)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function countUp(figure) {
  const finalValue = figure.textContent
  const match = /^(\d+)\+?$/.exec(finalValue)
  if (!match || reducedMotion.matches) return
  const target = Number(match[1])
  if (!Number.isSafeInteger(target) || target <= 0) return

  // Keep the final value in the accessibility tree and reserve its layout space.
  const final = document.createElement('span')
  final.textContent = finalValue
  const animated = document.createElement('span')
  animated.setAttribute('aria-hidden', 'true')
  animated.textContent = '0'
  figure.classList.add('home-count')
  figure.replaceChildren(final, animated)

  const start = performance.now()
  const duration = 800
  function frame(now) {
    const progress = Math.max(0, Math.min(1, (now - start) / duration))
    if (progress === 1 || reducedMotion.matches) {
      figure.replaceChildren(finalValue)
      figure.classList.remove('home-count')
      return
    }
    animated.textContent = String(Math.floor(target * (1 - (1 - progress) ** 3)))
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

if (trustFigures.length && 'IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio < 0.5) continue
      observer.unobserve(entry.target)
      countUp(entry.target)
    }
  }, { threshold: 0.5 })
  for (const figure of trustFigures) observer.observe(figure)
}
