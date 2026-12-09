import type { Endpoint } from 'payload'
import { canWithMfa } from '../access/payload'
import { buildImpactReport } from './references'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const json = (body: unknown, status = 200) => Response.json(body, { status })

/**
 * GET /api/admin/v1/:entityType/:id/impact (api/openapi.yaml `getImpactReport`).
 * Needs `read.content`. Entity types are the registered content collections; users and anything unknown are 404.
 */
export const impactEndpoint: Endpoint = {
  path: '/admin/v1/:entityType/:id/impact',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return json({ error: 'Unauthorized' }, 401)
    if (!canWithMfa(req.user, 'read.content')) return json({ error: 'Forbidden' }, 403)
    const param = (k: string) => {
      const v = req.routeParams?.[k]
      return typeof v === 'string' ? v : ''
    }
    const entityType = param('entityType')
    const id = param('id')
    const known = req.payload.config.collections.some((c) => c.slug === entityType && c.slug !== 'users')
    if (!known || !UUID.test(id)) return json({ error: 'Not found' }, 404)
    const exists = await req.payload
      .findByID({
        collection: entityType as never,
        id,
        depth: 0,
        req,
        overrideAccess: false,
        user: req.user,
        disableErrors: true,
      })
      .catch(() => null)
    if (!exists) return json({ error: 'Not found' }, 404)
    return json(await buildImpactReport(req, entityType, id))
  },
}
