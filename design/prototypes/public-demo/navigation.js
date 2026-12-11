const menu = document.querySelector('nav[aria-label="Main navigation"]')
const services = menu?.querySelector('.services-menu')
const sideBySide = window.matchMedia('(min-width: 48em) and (min-height: 35em)')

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
  if (event.key !== 'Escape') return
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
