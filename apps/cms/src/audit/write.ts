import { sql } from '@payloadcms/db-postgres/drizzle'
import type { PayloadRequest } from 'payload'
import { ROLE_KEYS } from '../access/permissions'
import { requestIdFrom } from './redact'

/** Entity types that exist in cms.entity_type (baseline.up.sql; a unit test keeps this list in sync). Anything else is stored with entity_type NULL. */
export const ENTITY_TYPES = [
  'service_category', 'service', 'service_offer', 'industry', 'case_study', 'article', 'author', 'page',
  'technology', 'client', 'testimonial', 'resource', 'form', 'navigation', 'site_settings', 'shared_block',
] as const // prettier-ignore

interface AuditEntry {
  action: string
  /** Collection slug; mapped to entity_type when it is a known content entity. */
  collection?: string
  entityId?: string | null
  reason?: string | null
  before?: Record<string, unknown> | null
  after?: Record<string, unknown> | null
  /** Overrides req.user (e.g. a failed second factor, where the request is not authenticated yet). */
  actorId?: string | null
}

type Db = { execute: (q: ReturnType<typeof sql>) => Promise<unknown> }
interface Adapter {
  drizzle: Db
  sessions?: Record<string, { db: Db } | undefined>
}

/** Ids are strings (uuid) here; anything else yields '' (stored as NULL). */
export const idOf = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v) : '')

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isEntityType = (v: string | undefined): v is (typeof ENTITY_TYPES)[number] =>
  (ENTITY_TYPES as readonly string[]).includes(v ?? '')

/** One id per request (client-supplied x-request-id if it looks sane), shared by every row that request writes. */
function requestId(req: PayloadRequest): string {
  // Payload always sets req.context; hand-built requests (tests, scripts) may not.
  ;(req as { context?: object }).context ??= {}
  const ctx = req.context as Record<string, unknown>
  const existing = ctx['requestId']
  if (typeof existing === 'string') return existing
  const created = requestIdFrom(req.headers.get('x-request-id'))
  ctx['requestId'] = created
  return created
}

function reasonOf(req: PayloadRequest, explicit?: string | null): string | null {
  const ctx = (req.context as Record<string, unknown> | undefined)?.['auditReason']
  const raw = explicit ?? (typeof ctx === 'string' ? ctx : req.headers.get('x-audit-reason'))
  return raw ? raw.trim().slice(0, 500) || null : null
}

/**
 * Appends one row to ops.audit_log (append-only; DB triggers reject UPDATE/DELETE/TRUNCATE).
 * `inTransaction: true` joins the request's transaction, so the row commits or rolls back WITH the change it describes
 * (a mutation can never commit without its audit row). `false` uses a separate connection: denials must persist even
 * though the request that caused them is rejected.
 */
export async function writeAudit(
  req: PayloadRequest,
  entry: AuditEntry,
  opts: { inTransaction: boolean },
): Promise<void> {
  const adapter = req.payload.db as unknown as Adapter
  const txId = opts.inTransaction && req.transactionID ? String(await req.transactionID) : null
  const db = (txId ? adapter.sessions?.[txId]?.db : undefined) ?? adapter.drizzle

  const user = req.user as { id?: unknown; roles?: unknown } | null
  const actorId = entry.actorId !== undefined ? entry.actorId : user?.id === undefined ? null : idOf(user.id)
  const roles = (Array.isArray(user?.roles) ? user.roles : []).filter((r): r is (typeof ROLE_KEYS)[number] =>
    ROLE_KEYS.includes(r as never),
  )
  const entityType = isEntityType(entry.collection)
    ? entry.collection
    : entry.collection === 'nav_item'
      ? 'navigation'
      : null // menu items audit as `navigation`
  const entityId = entry.entityId && UUID.test(entry.entityId) ? entry.entityId : null

  await db.execute(sql`
    insert into "ops"."audit_log" ("actor_id","actor_roles","action","entity_type","entity_id","reason","before","after","request_id")
    values (${actorId && UUID.test(actorId) ? actorId : null}::uuid, ${`{${roles.join(',')}}`}::cms.role_key[], ${entry.action},
            ${entityType}::cms.entity_type, ${entityId}::uuid, ${reasonOf(req, entry.reason)},
            ${entry.before ? JSON.stringify(entry.before) : null}::jsonb, ${entry.after ? JSON.stringify(entry.after) : null}::jsonb, ${requestId(req)})`)
}
