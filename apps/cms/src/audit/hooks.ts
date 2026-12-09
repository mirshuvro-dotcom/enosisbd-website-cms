import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'
import { diffForAudit } from './redact'
import { idOf, writeAudit } from './write'

const asDoc = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : null)

/** Every mutation of an audited collection writes a row in the same transaction (invariant: no unaudited mutation). */
const afterChange: CollectionAfterChangeHook = async ({ collection, doc, previousDoc, operation, req }) => {
  const d = diffForAudit(operation === 'create' ? null : asDoc(previousDoc), asDoc(doc))
  await writeAudit(
    req,
    {
      action: `${collection.slug}.${operation}`,
      collection: collection.slug,
      entityId: idOf((doc as { id?: unknown }).id),
      ...d,
    },
    { inTransaction: true },
  )
}

const afterDelete: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  const d = diffForAudit(asDoc(doc), null)
  await writeAudit(
    req,
    {
      action: `${collection.slug}.delete`,
      collection: collection.slug,
      entityId: idOf((doc as { id?: unknown }).id),
      ...d,
    },
    { inTransaction: true },
  )
}

/** Spread into every collection: `hooks: { ...auditHooks }` (or merge with its own). A collection without these is a defect (see audit-coverage test). */
export const auditHooks = { afterChange: [afterChange], afterDelete: [afterDelete] }

/** Denials must not break the 403 they describe: if the audit write fails we still deny and report the failure (no PII) to the logger. */
export async function auditDenial(req: PayloadRequest, detail: Record<string, unknown>): Promise<void> {
  if (!req.user) return // unauthenticated = 401, not an authorization denial; logging it would let anyone grow the table
  const path = (() => {
    try {
      return new URL(req.url ?? '').pathname
    } catch {
      return null
    }
  })()
  try {
    await writeAudit(
      req,
      { action: 'access.denied', after: { ...detail, method: req.method ?? null, path } },
      { inTransaction: false },
    )
  } catch (error) {
    req.payload.logger.error({
      msg: 'audit write failed for access denial',
      err: error instanceof Error ? error.message : 'unknown',
    })
  }
}
