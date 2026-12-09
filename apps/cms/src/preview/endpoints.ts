import { randomUUID } from 'node:crypto'
import { loadEnv } from '@enosis/config'
import { PRESETS, SECTIONS } from '@enosis/sections'
import { signPreviewToken, verifyPreviewToken } from '@enosis/webhook'
import type { Endpoint, PayloadRequest } from 'payload'
import { z } from 'zod'
import { canWithMfa } from '../access/payload'
import { pageSource } from '../publish/pageSource'
import { sqlOf } from '../workflow/service'

/**
 * Preview (PVW-01, openapi `createPreviewToken` / `getPreview`). A signed ≤30-minute token authenticates ONE entity for the
 * actor who minted it; what it renders is the LIVE DRAFT through the same assembly publish uses (`pageSource.preview`), so a
 * preview cannot drift from what would be published. Responses are `noindex, nofollow` and `no-store`; nothing is written
 * (no revision, no snapshot, no sitemap entry, no audit of content). The actor is re-checked at use: a demoted or deleted
 * user's outstanding tokens stop working.
 */
type PreviewSource = ReturnType<typeof pageSource>
const UUID = z.uuid()

const problem = (status: number, title: string, req: PayloadRequest, headers: Record<string, string> = {}) =>
  Response.json(
    { type: 'about:blank', title, status, requestId: req.headers.get('x-request-id') ?? randomUUID() },
    { status, headers: { 'content-type': 'application/problem+json', 'cache-control': 'no-store', ...headers } },
  )

const param = (req: PayloadRequest, k: string): string => {
  const v = req.routeParams?.[k]
  return typeof v === 'string' ? v : ''
}

const isPageLike = (req: PayloadRequest, slug: string): boolean =>
  req.payload.config.collections.some(
    (c) => c.slug === slug && (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true,
  )

const defaultSource = (): PreviewSource =>
  pageSource({
    registry: SECTIONS,
    siteUrl: loadEnv(process.env).PUBLIC_SITE_URL,
    now: () => new Date(),
    presetFor: (key) => PRESETS.find((p) => p.key === key),
  })

export function createPreviewEndpoints(
  sourceFor: () => PreviewSource,
  secretFor: () => string = () => loadEnv(process.env).PREVIEW_SECRET,
  now: () => Date = () => new Date(),
): Endpoint[] {
  const mint: Endpoint = {
    path: '/admin/v1/:entityType/:id/preview-token',
    method: 'post',
    handler: async (req) => {
      const user = req.user as { id?: unknown } | null
      if (!user) return problem(401, 'Unauthorized', req)
      if (!canWithMfa(req.user, 'read.content')) return problem(403, 'Forbidden', req)
      const entityType = param(req, 'entityType')
      const id = param(req, 'id')
      if (!isPageLike(req, entityType) || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
      // The minter must be able to READ the draft (access control on).
      const doc = await req.payload
        .findByID({
          collection: entityType as never,
          id,
          depth: 0,
          draft: true,
          overrideAccess: false,
          user: req.user,
          disableErrors: true,
        })
        .catch(() => null)
      if (!doc) return problem(404, 'Not found', req)
      const { token, expiresAt } = signPreviewToken(
        secretFor(),
        { entityType, entityId: id, actorId: String(user.id) },
        now(),
      )
      return Response.json({ token, expiresAt: expiresAt.toISOString() }, { headers: { 'cache-control': 'no-store' } })
    },
  }

  const view: Endpoint = {
    path: '/public/v1/preview/:token',
    method: 'get',
    handler: async (req) => {
      const noindex = { 'x-robots-tag': 'noindex, nofollow' }
      const checked = verifyPreviewToken(secretFor(), param(req, 'token'), now())
      if (!checked.ok) return problem(401, 'Invalid or expired preview link', req, noindex)
      const { entityType, entityId, actorId } = checked.claims
      if (!isPageLike(req, entityType)) return problem(404, 'Not found', req, noindex)
      // Re-check the actor NOW: their roles may have changed since the token was minted.
      const actor = (await req.payload
        .findByID({ collection: 'users', id: actorId, depth: 0, overrideAccess: true, disableErrors: true })
        .catch(() => null)) as { roles?: unknown; mfaEnrolled?: unknown } | null
      if (!actor || !canWithMfa(actor, 'read.content'))
        return problem(401, 'Invalid or expired preview link', req, noindex)
      const doc = (await req.payload
        .findByID({
          collection: entityType as never,
          id: entityId,
          depth: 0,
          draft: true,
          overrideAccess: true,
          disableErrors: true,
        })
        .catch(() => null)) as unknown as Record<string, unknown> | null
      if (!doc) return problem(404, 'Not found', req, noindex)
      const rawAsOf = new URL(req.url ?? 'http://localhost').searchParams.get('asOf')
      const asOf = rawAsOf ? new Date(rawAsOf) : undefined
      if (asOf && Number.isNaN(asOf.getTime())) return problem(400, 'asOf must be an ISO date-time', req, noindex)
      try {
        const snapshot = await sourceFor().preview({ entityType, entityId }, doc, sqlOf(req.payload), asOf)
        return Response.json(
          { ...snapshot, preview: true, asOf: (asOf ?? now()).toISOString() },
          { headers: { ...noindex, 'cache-control': 'no-store' } },
        )
      } catch (e) {
        // A draft the builder rejects (e.g. a section failing its schema) is still previewable as an error, not a crash.
        const message = e instanceof Error ? e.message : 'Preview failed'
        return problem(422, message.slice(0, 300), req, noindex)
      }
    },
  }
  return [mint, view]
}

export const previewEndpoints: Endpoint[] = createPreviewEndpoints(defaultSource)
