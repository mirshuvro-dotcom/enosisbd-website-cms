import { randomUUID } from 'node:crypto'
import { PRESETS, SECTIONS, planReset, type Preset, type PresetDiff } from '@enosis/sections'
import { requestIdOf } from '@enosis/observability'
import type { Endpoint, PayloadRequest } from 'payload'
import { z } from 'zod'
import { canWithMfa } from '../access/payload'
import { addMissingTemplateSections } from '../fields/sectionBlocks'

/**
 * Reset a page's sections to its template preset (SCT-03: "reset shows diff + confirm"). Two steps on one endpoint:
 *  - without `confirm`, returns the plan: what would be removed (their content is lost), moved and switched on, and which
 *    sections the template wants that are missing;
 *  - with `confirm: true` and the `versionNo` the editor saw, applies it as a new draft save (the usual stale-save check).
 * Sections the template wants but the page lacks (`diff.added`) are NOT created here: an empty section cannot be stored (its
 * form has required fields), so they are listed for the editor to add in the composer. Existing sections of allowed types keep
 * all their content. Nothing is published and approvals fall back to draft like any other edit.
 */
const bodySchema = z.object({
  confirm: z.boolean().optional(),
  versionNo: z.number().int().min(1).optional(),
  addMissing: z.boolean().optional(),
})

const problem = (status: number, title: string, req: PayloadRequest, extra: Record<string, unknown> = {}) =>
  Response.json(
    { type: 'about:blank', title, status, requestId: requestIdOf(req.headers), ...extra },
    { status, headers: { 'content-type': 'application/problem+json' } },
  )

type Block = Record<string, unknown> & { id: string; blockType: string; enabled?: boolean; variant?: string | null }

export function createTemplateResetEndpoint(presetFor: (key: string) => Preset | undefined): Endpoint {
  return {
    path: '/admin/v1/:entityType/:id/template-reset',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return problem(401, 'Unauthorized', req)
      if (!canWithMfa(req.user, 'content.edit')) return problem(403, 'Forbidden', req)
      const entityType = typeof req.routeParams?.['entityType'] === 'string' ? req.routeParams['entityType'] : ''
      const id = typeof req.routeParams?.['id'] === 'string' ? req.routeParams['id'] : ''
      const pageLike = req.payload.config.collections.some(
        (c) => c.slug === entityType && (c.custom as { pageLike?: boolean } | undefined)?.pageLike === true,
      )
      if (!pageLike || !z.uuid().safeParse(id).success) return problem(404, 'Not found', req)
      const parsed = bodySchema.safeParse(await (req as { json?: () => Promise<unknown> }).json?.().catch(() => ({})))
      if (!parsed.success) return problem(400, 'Invalid request', req)

      // `overrideAccess: false`: the caller can only reset what they could edit.
      const doc = (await req.payload
        .findByID({ collection: entityType as 'page', id, draft: true, depth: 0, req, overrideAccess: false })
        .catch(() => null)) as
        (Record<string, unknown> & { sections?: Block[]; templateKey?: string; versionNo?: number }) | null
      if (!doc) return problem(404, 'Not found', req)
      const preset = presetFor(doc.templateKey ?? '')
      if (!preset)
        return problem(422, 'This template has no preset to reset to', req, { template: doc.templateKey ?? null })

      const blocks = doc.sections ?? []
      if (parsed.data.addMissing === true) {
        if (parsed.data.versionNo !== (doc.versionNo ?? 1))
          return problem(409, 'The draft changed. Reload it before adding sections.', req)
        const sections = addMissingTemplateSections(preset, blocks)
        if (sections.length === blocks.length) return Response.json({ applied: false })
        await req.payload.update({
          collection: entityType as 'page',
          id,
          draft: true,
          data: { sections },
          req,
          overrideAccess: false,
          context: { ifMatch: doc.versionNo ?? 1 },
        })
        return Response.json({ applied: true })
      }
      const plan = planReset(
        preset,
        blocks.map((b, position) => ({
          id: b.id,
          type: b.blockType,
          position,
          enabled: b.enabled !== false,
          variant: b.variant ?? null,
          block: b,
        })),
        SECTIONS,
        randomUUID,
      )
      // Skeletons (no block) are only reported; see the header.
      const keptRows = plan.next.flatMap((s) => ('block' in s ? [{ ...s.block, enabled: s.enabled }] : []))
      const d: PresetDiff = plan.diff
      const willChange = d.removed.length > 0 || d.moved.length > 0 || d.enabled.length > 0
      const view = { template: preset.key, diff: plan.diff, versionNo: doc.versionNo ?? 1, willChange }
      if (parsed.data.confirm !== true) return Response.json({ ...view, applied: false })
      if (parsed.data.versionNo !== (doc.versionNo ?? 1))
        return problem(409, 'The page changed since the plan was shown; review it again', req, { code: 'stale' })
      if (!willChange) return Response.json({ ...view, applied: false })
      await req.payload.update({
        collection: entityType as 'page',
        id,
        draft: true,
        data: { sections: keptRows },
        req,
        overrideAccess: false,
        context: { ifMatch: doc.versionNo ?? 1 },
      })
      return Response.json({ ...view, applied: true })
    },
  }
}

export const templateResetEndpoint = createTemplateResetEndpoint((key) => PRESETS.find((p) => p.key === key))
