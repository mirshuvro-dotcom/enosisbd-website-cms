import { z } from 'zod'

export const ANCHOR = /^[a-z][a-z0-9-]{0,40}$/

/** The common fields of one section on a page (mirrors `cms.section_instance`). The payload is validated per type by the registry. */
export const sectionInstanceSchema = z
  .object({
    id: z.string().min(1),
    type: z.string().min(1),
    schemaVersion: z.number().int().min(1),
    position: z.number().int().min(0),
    enabled: z.boolean().default(true),
    anchor: z.string().regex(ANCHOR).nullish(),
    variant: z.string().nullish(),
    payload: z.unknown().optional(),
    visibleFrom: z.iso.datetime().nullish(),
    visibleUntil: z.iso.datetime().nullish(),
    sharedBlockId: z.string().nullish(),
    overrides: z.record(z.string(), z.unknown()).default({}),
  })
  .refine((s) => !s.visibleFrom || !s.visibleUntil || s.visibleUntil > s.visibleFrom, {
    error: 'visibleUntil must be after visibleFrom',
    path: ['visibleUntil'],
  })
export type SectionInstance = z.infer<typeof sectionInstanceSchema>
