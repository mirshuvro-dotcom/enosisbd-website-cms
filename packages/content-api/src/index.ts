import { randomUUID } from 'node:crypto'

/**
 * Public Content API (API-01, api/openapi.yaml `/api/public/v1`). Framework-free: `handle(Request) → Response`, so apps/web
 * mounts it from one catch-all route. It reads ONLY `pub.*` through a query function the host connects as the read-only
 * `enosis_public_ro` role: drafts, `cms.*` and `ops.*` are unreachable by construction (invariant 1). Never imports payload.
 *
 * Failure semantics (invariant 8): a backend failure is `503 + Retry-After`, never 404; a redirect is one hop; a retired
 * path is 410 (or the 404 it was retired with); unknown is 404.
 */
export type Query = (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>

const BASE = '/api/public/v1'
const COLLECTIONS: Record<string, string> = {
  services: 'service',
  industries: 'industry',
  'case-studies': 'case_study',
  articles: 'article',
}
const SITEMAP_PAGE = 5000
const RETRY_AFTER_SECONDS = '30'

export interface PublicApiOptions {
  query: Query
  /** Defaults to a random id; hosts pass the edge's request id. */
  requestId?: (req: Request) => string
}

const asString = (v: unknown): string => (typeof v === 'string' ? v : '')
const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : asString(v))

export function createPublicApi(opts: PublicApiOptions): { handle(req: Request): Promise<Response> } {
  const { query } = opts

  async function batchHeader(): Promise<Record<string, string>> {
    const r = (await query(`select max(seq) as seq from pub.publish_batch where status in ('committed','rolled_back')`))
      .rows[0]
    return { 'x-content-batch': String(Number(r?.['seq'] ?? 0)) }
  }

  async function respond(
    requestId: string,
    body: unknown,
    init: { status?: number; headers?: Record<string, string> } = {},
  ): Promise<Response> {
    const headers = new Headers({
      'content-type': 'application/json',
      'cache-control': 'public, s-maxage=30, stale-while-revalidate=60, stale-if-error=86400',
      'x-request-id': requestId,
      ...(await batchHeader()),
      ...init.headers,
    })
    return new Response(JSON.stringify(body), { status: init.status ?? 200, headers })
  }

  const problem = (status: number, title: string, requestId: string, headers: Record<string, string> = {}) =>
    new Response(JSON.stringify({ type: 'about:blank', title, status, requestId }), {
      status,
      headers: {
        'content-type': 'application/problem+json',
        'cache-control': status === 404 || status === 410 ? 'public, s-maxage=30' : 'no-store',
        'x-request-id': requestId,
        ...headers,
      },
    })

  async function resolve(req: Request, url: URL, requestId: string): Promise<Response> {
    const path = url.searchParams.get('path') ?? ''
    if (!path.startsWith('/') || path.length > 300)
      return problem(400, 'A path starting with "/" (max 300 characters) is required', requestId)
    const red = (await query(`select to_path, status_code from pub.redirect_map where from_path = $1`, [path])).rows[0]
    if (red) {
      const code = Number(red['status_code'])
      if (code === 410) return problem(410, 'Gone', requestId)
      const location = asString(red['to_path'])
      return respond(requestId, { status: code, location }, { status: code, headers: { location } })
    }
    const snap = (
      await query(
        `select entity_id, payload, content_hash, published_at from pub.snapshot where path = $1 and is_current and entity_type <> 'navigation'`,
        [path],
      )
    ).rows[0]
    if (snap) {
      const hash = asString(snap['content_hash'])
      if (req.headers.get('if-none-match') === `"${hash}"`)
        return new Response(null, { status: 304, headers: { etag: `"${hash}"` } })
      return respond(
        requestId,
        {
          ...(snap['payload'] as object),
          entityId: asString(snap['entity_id']),
          publishedAt: iso(snap['published_at']),
          contentHash: hash,
        },
        { headers: { etag: `"${hash}"` } },
      )
    }
    const gone = (await query(`select retired_status from pub.retired_path where path = $1`, [path])).rows[0]
    if (gone)
      return problem(
        Number(gone['retired_status']) === 404 ? 404 : 410,
        Number(gone['retired_status']) === 404 ? 'Not found' : 'Gone',
        requestId,
      )
    return problem(404, 'Not found', requestId)
  }

  async function navigation(req: Request, requestId: string): Promise<Response> {
    const r = (await query(`select payload from pub.snapshot where entity_type = 'navigation' and is_current`)).rows[0]
    return respond(requestId, r?.['payload'] ?? { header: [], footer: [], utility: [] })
  }

  async function siteSettings(req: Request, requestId: string): Promise<Response> {
    const r = (await query(`select payload from pub.snapshot where entity_type = 'site_settings' and is_current`))
      .rows[0]
    return respond(
      requestId,
      r?.['payload'] ?? {
        organization: {},
        logos: {},
        contacts: {},
        social: [],
        notices: [],
        features: { search: false, chatbot: false, resourceGating: false, campaignBanner: false },
      },
    )
  }

  async function siteShell(requestId: string): Promise<Response> {
    // One read keeps the menus, site settings and live destinations on the same database snapshot.
    const row = (
      await query(`select
      (select payload from pub.snapshot where entity_type = 'navigation' and is_current) as navigation,
      (select payload from pub.snapshot where entity_type = 'site_settings' and is_current) as settings,
      (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'path', path, 'collection', entity_type, 'title', payload->>'h1', 'summary', payload->>'summary',
        'slug', payload->'design'->>'slug', 'designKey', payload->'design'->>'key', 'category', payload->>'articleCategory'
      )) order by published_at desc, path), '[]'::jsonb) from pub.snapshot where is_current and path is not null) as pages`)
    ).rows[0]
    return respond(requestId, {
      navigation: row?.['navigation'] ?? null,
      settings: row?.['settings'] ?? null,
      pages: row?.['pages'] ?? [],
    })
  }

  async function list(req: Request, url: URL, collection: string, requestId: string): Promise<Response> {
    const type = COLLECTIONS[collection]
    if (!type) return problem(404, 'Not found', requestId)
    // Facet filters need card facets in the snapshot (not built yet): refuse rather than ignore them silently.
    for (const f of ['category', 'industry', 'service'])
      if (url.searchParams.has(f)) return problem(400, `The "${f}" filter is not supported yet`, requestId)
    const rawLimit = url.searchParams.get('limit')
    const limit = rawLimit === null ? 24 : Number(rawLimit)
    if (!Number.isInteger(limit) || limit < 1 || limit > 50)
      return problem(400, 'limit must be an integer from 1 to 50', requestId)
    const cursor = url.searchParams.get('cursor')
    if (cursor !== null && (cursor.length > 200 || !cursor.startsWith('/')))
      return problem(400, 'Invalid cursor', requestId)
    const rows = (
      await query(
        `select entity_id, path, payload->>'h1' as title, payload->>'summary' as summary from pub.snapshot
         where is_current and entity_type = $1 and path is not null and ($2::text is null or path > $2) order by path limit $3`,
        [type, cursor, limit + 1],
      )
    ).rows
    const page = rows.slice(0, limit)
    const items = page.map((r) => ({
      id: asString(r['entity_id']),
      title: asString(r['title']) || asString(r['path']),
      href: asString(r['path']),
      ...(asString(r['summary']) ? { summary: asString(r['summary']) } : {}),
    }))
    return respond(requestId, {
      items,
      nextCursor: rows.length > limit ? asString(page[page.length - 1]?.['path']) : null,
    })
  }

  async function sitemap(req: Request, url: URL, requestId: string): Promise<Response> {
    const cursor = url.searchParams.get('cursor')
    if (cursor !== null && (cursor.length > 300 || !cursor.startsWith('/')))
      return problem(400, 'Invalid cursor', requestId)
    const rows = (
      await query(
        `select path, lastmod from pub.snapshot where is_current and indexable and path is not null
           and entity_type <> 'navigation' and ($1::text is null or path > $1) order by path limit $2`,
        [cursor, SITEMAP_PAGE + 1],
      )
    ).rows
    const page = rows.slice(0, SITEMAP_PAGE)
    return respond(requestId, {
      entries: page.map((r) => ({
        path: asString(r['path']),
        ...(r['lastmod'] ? { lastmod: iso(r['lastmod']) } : {}),
      })),
      nextCursor: rows.length > SITEMAP_PAGE ? asString(page[page.length - 1]?.['path']) : null,
    })
  }

  return {
    async handle(req) {
      const requestId = opts.requestId?.(req) ?? randomUUID()
      const url = new URL(req.url)
      if (!url.pathname.startsWith(`${BASE}/`)) return problem(404, 'Not found', requestId)
      if (req.method !== 'GET' && req.method !== 'HEAD')
        return problem(405, 'Method not allowed', requestId, { allow: 'GET, HEAD' })
      const route = url.pathname.slice(BASE.length)
      try {
        if (route === '/routes/resolve') return await resolve(req, url, requestId)
        if (route === '/navigation') return await navigation(req, requestId)
        if (route === '/site-settings') return await siteSettings(req, requestId)
        if (route === '/site-shell') return await siteShell(requestId)
        if (route === '/sitemap') return await sitemap(req, url, requestId)
        const m = /^\/lists\/([a-z-]+)$/.exec(route)
        if (m?.[1]) return await list(req, url, m[1], requestId)
        return problem(404, 'Not found', requestId)
      } catch {
        // Never a 404 for a backend failure: the edge keeps serving its last good copy (stale-if-error) or shows a 503.
        return problem(503, 'Content temporarily unavailable', requestId, { 'retry-after': RETRY_AFTER_SECONDS })
      }
    },
  }
}
