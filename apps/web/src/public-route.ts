import { renderSite } from '@enosis/ui'
import { loadSiteShell, resolvePage } from './content'
import { renderPublished } from './published-page'

// Keep the fallback bounded and match the Content API stale-if-error window.
const staleWindowMs = 24 * 60 * 60 * 1000
const routes = new Map<string, { version: number; html?: string; expiresAt?: number }>()
const cacheLimit = 64

export async function servePage(path: string): Promise<Response> {
  const current = routes.get(path) ?? { version: 0 }
  routes.delete(path)
  routes.set(path, current)
  if (routes.size > cacheLimit) {
    const oldest = routes.keys().next().value
    if (oldest !== undefined) routes.delete(oldest)
  }
  const version = ++current.version
  const result = await resolvePage(path)
  const headers = new Headers({
    'cache-control': 'no-store',
    'content-type': 'text/html; charset=utf-8',
    'x-robots-tag': 'noindex, nofollow',
  })
  const clear = () => {
    if (version === current.version) {
      delete current.html
      delete current.expiresAt
    }
  }
  if ('location' in result) {
    clear()
    headers.set('location', result.location)
    return new Response(null, { status: result.status, headers })
  }
  let status: 404 | 410 | 503 = result.status === 200 ? 503 : result.status
  if (result.status === 200) {
    const shell = await loadSiteShell()
    if (shell) {
      if (shell.pages.some((item) => item.path === path)) {
        const html = await renderPublished(result.page, shell)
        if (version === current.version) {
          current.html = html
          current.expiresAt = Date.now() + staleWindowMs
        }
        return new Response(html, { headers })
      }
      status = 404
    }
  }
  if (status === 503) {
    if (current.html && (current.expiresAt ?? 0) > Date.now()) return new Response(current.html, { headers })
    headers.set('retry-after', '30')
  }
  clear()
  const title = { 404: 'Page not found', 410: 'Page retired', 503: 'Content temporarily unavailable' }[status]
  const html = renderSite({
    key: '',
    current: path,
    doc: { title },
    blocks: [],
    otherSections: '',
    nav: { header: [], footer: [], utility: [] },
    settings: null,
    catalogue: '',
    articles: '',
    assetPath: '/site-assets/',
    homeHref: '/',
  })
  return new Response(html, { headers, status })
}
