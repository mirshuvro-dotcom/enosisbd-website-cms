import { PRESETS, SECTIONS } from '@enosis/sections'
import { loadEnv } from '@enosis/config'
import { requestIdOf } from '@enosis/observability'
import type { Endpoint, PayloadRequest } from 'payload'
import { z } from 'zod'
import { canWithMfa } from '../access/payload'
import { pageSource } from '../publish/pageSource'
import { navInputsFromDocs, publishNavigation } from '../publish/navigation'
import { reviewQueue } from './queue'
import { templateResetEndpoint } from './templateReset'
import { publishHistory } from './publishHistory'
import { publishQueue } from './publishQueue'
import {
  mediaFactsFromDoc,
  publishSettings,
  settingsDraftFromDoc,
  settingsImpactReport,
  type SettingsSource,
} from '../publish/settings'
import { changeRoutePath } from '../publish/slug'
import { withdrawPublication } from '../publish/visibility'
import {
  activateRedirects,
  dryRunRedirects,
  proposeRedirects,
  RedirectError,
  rejectRedirects,
} from '../routes/redirects'
import {
  PublishError,
  publishBatch,
  rollbackBatch,
  type Actor,
  type Database,
  type PublishSource,
} from '../publish/publish'
import { schedulePublish } from '../publish/schedule'
import { findStaleEmbeds, refreshStaleEmbeds } from '../publish/refresh'
import { documentWorkflowState } from './documentState'
import {
  HttpError,
  checkGuidedPublish,
  assertPublishable,
  markPublished,
  approveAll,
  recordDecision,
  sqlOf,
  submitForReview,
  toReport,
} from './service'

const UUID = z.uuid()
const problem = (status: number, title: string, req: PayloadRequest, extra: Record<string, unknown> = {}) =>
  Response.json(
    { type: 'about:blank', title, status, requestId: requestIdOf(req.headers), ...extra },
    { status, headers: { 'content-type': 'application/problem+json' } },
  )

const param = (req: PayloadRequest, k: string): string => {
  const v = req.routeParams?.[k]
  return typeof v === 'string' ? v : ''
}
const entityTypeOf = (req: PayloadRequest): string | null => {
  const t = param(req, 'entityType')
  return req.payload.config.collections.some(
    (c) => c.slug === t && (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true,
  )
    ? t
    : null
}
const body = async (req: PayloadRequest): Promise<unknown> => {
  try {
    return await (req as { json?: () => Promise<unknown> }).json?.()
  } catch {
    return undefined
  }
}

/** The page source, built from validated settings (siteUrl) and the shipped presets; one instance per request. */
export function defaultSource(): PublishSource {
  const env = loadEnv(process.env)
  return pageSource({
    registry: SECTIONS,
    siteUrl: env.PUBLIC_SITE_URL,
    now: () => new Date(),
    presetFor: (key) => PRESETS.find((p) => p.key === key),
  })
}
/** The database's own pool satisfies `Database` (connect → client with query/release). */
const dbOf = (req: PayloadRequest): Database => (req.payload.db as unknown as { pool: Database }).pool

const actorOf = (req: PayloadRequest): Actor | null => {
  const u = req.user as { id?: unknown; roles?: unknown } | null
  return u ? { id: String(u.id), roles: Array.isArray(u.roles) ? u.roles.map(String) : [] } : null
}

const guard = async (req: PayloadRequest, fn: () => Promise<Response>): Promise<Response> => {
  if (!req.user) return problem(401, 'Unauthorized', req)
  try {
    return await fn()
  } catch (e) {
    if (e instanceof HttpError) return problem(e.status, e.message, req, e.extra)
    if (e instanceof RedirectError) {
      const status = { forbidden: 403, invalid: 422, not_found: 404, four_eyes: 409, empty: 400 }[e.code]
      return problem(status, e.message, req, { code: e.code, issues: e.issues })
    }
    if (e instanceof PublishError) {
      const status =
        (
          {
            forbidden: 403,
            validation_failed: 422,
            not_found: 404,
            superseded: 409,
            already_rolled_back: 409,
            route_changed: 409,
            path_conflict: 409,
            idempotency_conflict: 409,
            route_not_live: 409,
            path_taken: 409,
            unchanged_path: 409,
            already_current: 409,
          } as Record<string, number>
        )[e.code] ?? 400
      return problem(
        status,
        e.message,
        req,
        e.code === 'validation_failed' ? { report: toReport(Object.values(e.report).flat()) } : { code: e.code },
      )
    }
    throw e
  }
}

const approveAllBody = z.object({
  reviewedHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  /** Optional: when absent the latest revision is approved (a document in review cannot change without leaving review). */
  contentHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  comment: z.string().max(2000).optional(),
  overrideReason: z.string().trim().max(1000).optional(),
})

const decisionBody = z
  .object({
    kind: z.enum(['content', 'seo', 'legal']),
    decision: z.enum(['approved', 'rejected']),
    contentHash: z.string().regex(/^[a-f0-9]{64}$/),
    comment: z.string().max(2000).optional(),
    overrideReason: z.string().trim().max(1000).optional(),
  })
  // A rejection tells the editor what to change: it needs a comment (WFL-02).
  .refine((b) => b.decision !== 'rejected' || (b.comment ?? '').trim() !== '', {
    path: ['comment'],
    error: 'A rejection needs a comment saying what to change.',
  })
const publishBody = z.object({
  reviewedHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  reason: z.string().trim().min(1).max(500),
  scheduledFor: z.iso.datetime().optional(),
  items: z
    .array(z.object({ entityType: z.string().min(1), entityId: UUID, revisionId: UUID }))
    .min(1)
    .max(100),
})
const pathBody = z.object({ path: z.string().min(1).max(200), reason: z.string().trim().min(1).max(500) })
const csvBody = z.object({ csv: z.string().min(1).max(2_000_000) })
const idsBody = z.object({ ids: z.array(UUID).min(1).max(500) })
const rollbackBodySchema = z.object({ reason: z.string().trim().min(10).max(500) })
const idempotencyKey = (req: PayloadRequest): string | null => {
  const k = req.headers.get('idempotency-key')
  return k && k.length >= 16 && k.length <= 80 ? k : null
}

/** `sourceFor` is injectable so tests run without the full environment; production uses `defaultSource`. */
export function createWorkflowEndpoints(sourceFor: () => PublishSource): Endpoint[] {
  const reviewQueueEndpoint: Endpoint = {
    path: '/admin/v1/review-queue',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        if (!canWithMfa(req.user, 'read.content')) return problem(403, 'Forbidden', req)
        return Response.json({ items: await reviewQueue(req) })
      }),
  }

  const publishQueueEndpoint: Endpoint = {
    path: '/admin/v1/publish-queue',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        if (!canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        return Response.json({ items: await publishQueue(req, dbOf(req), sourceFor()) })
      }),
  }

  const publishHistoryEndpoint: Endpoint = {
    path: '/admin/v1/publish-history',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        if (!canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        return Response.json({ batches: await publishHistory(req) })
      }),
  }

  const staleEmbedsEndpoint: Endpoint = {
    path: '/admin/v1/stale-embeds',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        if (!canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        const conn = await dbOf(req).connect()
        try {
          await conn.query('begin read only', [])
          return Response.json(await findStaleEmbeds((t, p) => conn.query(t, p), sourceFor()))
        } finally {
          await Promise.resolve(conn.query('rollback', [])).catch(() => undefined)
          conn.release()
        }
      }),
  }

  const refreshEmbedsEndpoint: Endpoint = {
    path: '/admin/v1/refresh-embeds',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        const parsed = z.object({ reason: z.string().trim().min(1).max(500) }).safeParse(await body(req))
        if (!parsed.success) return problem(400, 'A reason is required', req)
        const r = await refreshStaleEmbeds(dbOf(req), sourceFor(), {
          actor,
          reason: parsed.data.reason,
          requestId: requestIdOf(req.headers),
        })
        return Response.json(r)
      }),
  }

  const submitReviewEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/submit-review',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const entityType = entityTypeOf(req)
        const id = param(req, 'id')
        if (!entityType || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
        const parsed = z
          .object({
            reviewedHash: z
              .string()
              .regex(/^[a-f0-9]{64}$/)
              .optional(),
          })
          .safeParse((await body(req)) ?? {})
        if (!parsed.success) return problem(400, 'Invalid review request', req)
        const r = await submitForReview(req, entityType, id, sourceFor(), parsed.data.reviewedHash)
        return Response.json({ ...r.report, revisionId: r.revisionId, revisionNo: r.revisionNo })
      }),
  }

  const publishCheckEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/publish-check',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        const entityType = entityTypeOf(req)
        const id = param(req, 'id')
        if (!entityType || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
        const check = await checkGuidedPublish(req, entityType, id, sourceFor())
        return Response.json(
          {
            ...check,
            siteUrl: loadEnv(process.env).PUBLIC_SITE_URL,
            canPublishNavigation: canWithMfa(req.user, 'publish.global'),
          },
          { headers: { 'cache-control': 'no-store' } },
        )
      }),
  }

  const decisionEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/decisions',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const entityType = entityTypeOf(req)
        const id = param(req, 'id')
        if (!entityType || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
        const parsed = decisionBody.safeParse(await body(req))
        if (!parsed.success)
          return problem(400, 'Invalid request', req, {
            errors: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
          })
        const { comment, overrideReason, ...rest } = parsed.data
        const r = await recordDecision(req, entityType, id, {
          ...rest,
          ...(comment ? { comment } : {}),
          ...(overrideReason ? { overrideReason } : {}),
        })
        return Response.json(r, { status: 201 })
      }),
  }

  const documentStateEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/workflow-state',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        const entityType = entityTypeOf(req)
        const id = param(req, 'id')
        if (!entityType || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
        return Response.json(await documentWorkflowState(req, entityType, id))
      }),
  }

  const approveAllEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/approve-all',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const entityType = entityTypeOf(req)
        const id = param(req, 'id')
        if (!entityType || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
        const parsed = approveAllBody.safeParse(await body(req))
        if (!parsed.success)
          return problem(400, 'Invalid request', req, {
            errors: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
          })
        if (parsed.data.reviewedHash) {
          if (!parsed.data.contentHash) return problem(400, 'The revision hash is required', req)
          await checkGuidedPublish(req, entityType, id, sourceFor(), parsed.data.reviewedHash)
        }
        const r = await approveAll(req, entityType, id, {
          ...(parsed.data.contentHash ? { contentHash: parsed.data.contentHash } : {}),
          ...(parsed.data.comment ? { comment: parsed.data.comment } : {}),
          ...(parsed.data.overrideReason ? { overrideReason: parsed.data.overrideReason } : {}),
        })
        return Response.json(r, { status: 201 })
      }),
  }

  const publishEndpoint: Endpoint = {
    path: '/admin/v1/publish',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        const key = idempotencyKey(req)
        if (!key) return problem(400, 'An Idempotency-Key header (16-80 characters) is required', req)
        const parsed = publishBody.safeParse(await body(req))
        if (!parsed.success)
          return problem(400, 'Invalid request', req, {
            errors: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
          })
        const known = new Set(
          req.payload.config.collections
            .filter((c) => (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true)
            .map((c) => c.slug),
        )
        if (parsed.data.items.some((i) => !known.has(i.entityType))) return problem(400, 'Unknown entity type', req)
        const source = sourceFor()
        const requestId = requestIdOf(req.headers)
        if (parsed.data.reviewedHash) {
          const [item] = parsed.data.items
          if (!item || parsed.data.items.length !== 1 || parsed.data.scheduledFor)
            return problem(400, 'Guided publishing requires one page and publishes immediately', req)
          await checkGuidedPublish(req, item.entityType, item.entityId, source, parsed.data.reviewedHash)
        }
        if (parsed.data.scheduledFor) {
          if (parsed.data.items.length !== 1) return problem(400, 'A schedule takes exactly one item', req)
          const item = parsed.data.items[0]
          if (!item) return problem(400, 'Invalid request', req)
          await assertPublishable(req, [item])
          const scheduleId = await schedulePublish(sqlOf(req.payload), {
            item,
            runAt: new Date(parsed.data.scheduledFor),
            actor,
            now: new Date(),
          })
          return Response.json({ scheduleId, status: 'scheduled' }, { status: 202 })
        }
        await assertPublishable(req, parsed.data.items, parsed.data.reviewedHash)
        const r = await publishBatch(dbOf(req), source, {
          items: parsed.data.items,
          actor,
          reason: parsed.data.reason,
          idempotencyKey: key,
          ...(requestId ? { requestId } : {}),
        })
        if (!r.replayed) await markPublished(req, parsed.data.items)
        return Response.json({ batchId: r.batchId, seq: r.seq, status: 'committed' }, { status: 202 })
      }),
  }

  const rollbackEndpoint: Endpoint = {
    path: '/admin/v1/publish/:batchId/rollback',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        const batchId = param(req, 'batchId')
        if (!UUID.safeParse(batchId).success) return problem(404, 'Not found', req)
        if (!idempotencyKey(req)) return problem(400, 'An Idempotency-Key header (16-80 characters) is required', req)
        const parsed = rollbackBodySchema.safeParse(await body(req))
        if (!parsed.success) return problem(400, 'A reason of 10-500 characters is required', req)
        const requestId = requestIdOf(req.headers)
        const r = await rollbackBatch(dbOf(req), {
          batchId,
          actor,
          reason: parsed.data.reason,
          ...(requestId ? { requestId } : {}),
        })
        return Response.json({ batchId: r.batchId, seq: r.seq, status: 'committed' }, { status: 202 })
      }),
  }

  const pathEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/path',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        const entityType = entityTypeOf(req)
        const id = param(req, 'id')
        if (!entityType || !UUID.safeParse(id).success) return problem(404, 'Not found', req)
        const parsed = pathBody.safeParse(await body(req))
        if (!parsed.success) return problem(400, 'A path and a reason are required', req)
        const requestId = requestIdOf(req.headers)
        const r = await changeRoutePath(dbOf(req), sourceFor(), {
          entityType,
          entityId: id,
          newPath: parsed.data.path,
          actor,
          reason: parsed.data.reason,
          ...(requestId ? { requestId } : {}),
        })
        return Response.json({
          oldPath: r.oldPath,
          newPath: r.newPath,
          batchId: r.batchId,
          republished: r.republished.length,
        })
      }),
  }

  const redirectEndpoint = (
    suffix: string,
    run: (req: PayloadRequest, actor: Actor, data: unknown) => Promise<unknown>,
    schema: z.ZodType,
  ): Endpoint => ({
    path: `/admin/v1/redirects${suffix}`,
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !(canWithMfa(req.user, 'redirect.create') || canWithMfa(req.user, 'redirect.activate')))
          return problem(403, 'Forbidden', req)
        const parsed = schema.safeParse(await body(req))
        if (!parsed.success) return problem(400, 'Invalid request body', req)
        return Response.json(await run(req, actor, parsed.data))
      }),
  })
  const reqId = (req: PayloadRequest) => requestIdOf(req.headers)
  const redirectEndpoints = [
    redirectEndpoint(
      '/dry-run',
      async (req, a, d) => {
        const c = await dbOf(req).connect()
        try {
          return await dryRunRedirects((text, params) => c.query(text, params), a, (d as { csv: string }).csv)
        } finally {
          c.release()
        }
      },
      csvBody,
    ),
    redirectEndpoint(
      '',
      (req, a, d) => proposeRedirects(dbOf(req), a, (d as { csv: string }).csv, reqId(req)),
      csvBody,
    ),
    redirectEndpoint(
      '/activate',
      (req, a, d) => activateRedirects(dbOf(req), a, (d as { ids: string[] }).ids, reqId(req)),
      idsBody,
    ),
    redirectEndpoint(
      '/reject',
      (req, a, d) => rejectRedirects(dbOf(req), a, (d as { ids: string[] }).ids, reqId(req)),
      idsBody,
    ),
  ]

  const navigationEndpoint: Endpoint = {
    path: '/admin/v1/navigation/publish',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish.global')) return problem(403, 'Forbidden', req)
        const parsed = z.object({ reason: z.string().trim().min(1).max(500) }).safeParse(await body(req))
        if (!parsed.success) return problem(400, 'A reason is required', req)
        const requestId = requestIdOf(req.headers)
        const payload = req.payload
        const r = await publishNavigation(
          dbOf(req),
          {
            load: async () =>
              navInputsFromDocs(
                (await payload.find({ collection: 'nav_item', limit: 0, depth: 0, overrideAccess: true })).docs,
              ),
          },
          { actor, reason: parsed.data.reason, ...(requestId ? { requestId } : {}) },
        )
        return Response.json({ batchId: r.batchId, seq: r.seq, status: 'committed' }, { status: 202 })
      }),
  }

  /** Loads the single settings draft with the media it references (Local API, depth 0; access is checked by the endpoint). */
  const settingsSource = (payload: PayloadRequest['payload']): SettingsSource => ({
    load: async () => {
      const doc = (await payload.find({ collection: 'site_settings', limit: 1, depth: 0, overrideAccess: true }))
        .docs[0]
      if (!doc) return null
      const { draft, mediaIds } = settingsDraftFromDoc(doc)
      const media =
        mediaIds.length === 0
          ? []
          : (
              await payload.find({
                collection: 'media',
                where: { id: { in: mediaIds } },
                limit: mediaIds.length,
                depth: 0,
                overrideAccess: true,
              })
            ).docs
              .map((m) => mediaFactsFromDoc(m as unknown as Record<string, unknown>))
              .filter((m) => m !== null)
      return { draft, media }
    },
  })

  const settingsPublishEndpoint: Endpoint = {
    path: '/admin/v1/site-settings/publish',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish.global')) return problem(403, 'Forbidden', req)
        const parsed = z.object({ reason: z.string().trim().min(1).max(500) }).safeParse(await body(req))
        if (!parsed.success) return problem(400, 'A reason is required', req)
        const requestId = requestIdOf(req.headers)
        const r = await publishSettings(dbOf(req), settingsSource(req.payload), {
          actor,
          reason: parsed.data.reason,
          ...(requestId ? { requestId } : {}),
        })
        return Response.json({ batchId: r.batchId, seq: r.seq, status: 'committed' }, { status: 202 })
      }),
  }

  const settingsImpactEndpoint: Endpoint = {
    path: '/admin/v1/site-settings/impact',
    method: 'get',
    handler: (req) =>
      guard(req, async () => {
        if (!canWithMfa(req.user, 'read.content')) return problem(403, 'Forbidden', req)
        return Response.json(await settingsImpactReport(dbOf(req), settingsSource(req.payload)))
      }),
  }

  const visibilityEndpoint: Endpoint = {
    path: '/admin/v1/:entityType/:id/publication',
    method: 'post',
    handler: (req) =>
      guard(req, async () => {
        const actor = actorOf(req)
        if (!actor || !canWithMfa(req.user, 'publish')) return problem(403, 'Forbidden', req)
        const entityType = entityTypeOf(req)
        const entityId = UUID.safeParse(param(req, 'id')).data
        if (!entityType || !entityId) return problem(404, 'Unknown page', req)
        const base = { snapshotId: UUID, reason: z.string().trim().min(1).max(500) }
        const parsed = z
          .discriminatedUnion('action', [
            z.object({ ...base, action: z.literal('withdraw') }),
            z.object({ ...base, action: z.literal('restore'), revisionId: UUID }),
          ])
          .safeParse(await body(req))
        if (!parsed.success) return problem(400, 'Select a publication and provide an audit reason', req)
        const { reason, snapshotId } = parsed.data
        const requestId = requestIdOf(req.headers)
        const context = { actor, reason, ...(requestId ? { requestId } : {}) }
        if (parsed.data.action === 'withdraw') {
          return Response.json(await withdrawPublication(dbOf(req), { ...context, entityType, entityId, snapshotId }))
        }
        return Response.json(
          await publishBatch(dbOf(req), sourceFor(), {
            ...context,
            items: [{ entityType, entityId, revisionId: parsed.data.revisionId }],
            restoreSnapshotId: snapshotId,
          }),
        )
      }),
  }

  return [
    reviewQueueEndpoint,
    settingsPublishEndpoint,
    settingsImpactEndpoint,
    navigationEndpoint,
    visibilityEndpoint,
    submitReviewEndpoint,
    decisionEndpoint,
    approveAllEndpoint,
    documentStateEndpoint,
    publishQueueEndpoint,
    publishEndpoint,
    rollbackEndpoint,
    publishHistoryEndpoint,
    staleEmbedsEndpoint,
    refreshEmbedsEndpoint,
    pathEndpoint,
    publishCheckEndpoint,
    templateResetEndpoint,
    ...redirectEndpoints,
  ]
}

export const workflowEndpoints: Endpoint[] = createWorkflowEndpoints(defaultSource)
