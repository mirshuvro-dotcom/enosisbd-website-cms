const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escape = (value: string) => value.replace(/[&<>"']/g, (character) => entities[character] ?? '')
export const localHref = (href: string) => /^\/(?!\/)[a-z0-9/_-]*(?:#[a-z0-9_-]+)?$/.test(href)
