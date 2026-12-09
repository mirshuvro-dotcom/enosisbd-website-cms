import { canTransition, retiredStatusValid, routePathError, type RouteState } from '@enosis/content-rules'

/** Minimal SQL runner so the registry runs inside whatever transaction the caller (publish batch, RTE-02) already holds. */
export type SqlRunner = (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>

export class RouteError extends Error {
  constructor(
    readonly code:
      | 'invalid_path'
      | 'path_taken'
      | 'redirect_collision'
      | 'entity_has_route'
      | 'not_found'
      | 'bad_transition'
      | 'bad_status',
    message: string,
  ) {
    super(message)
  }
}

interface RouteRow {
  id: string
  path: string
  entityType: string
  entityId: string
  state: RouteState
  retiredStatus: number | null
}
const toRow = (r: Record<string, unknown>): RouteRow => ({
  id: String(r['id']),
  path: String(r['path']),
  entityType: String(r['entity_type']),
  entityId: String(r['entity_id']),
  state: r['state'] as RouteState,
  retiredStatus: r['retired_status'] === null ? null : Number(r['retired_status']),
})
const COLS = 'id, path, entity_type, entity_id, state, retired_status'

/**
 * Reserve a path for an entity (state `reserved`). Readable errors up front; the unique indexes in the database remain
 * the last line of defence against races. One active (reserved/live) route per entity, global path uniqueness
 * (retired and withdrawn paths stay taken), and no collision with an existing redirect source.
 */
export async function reserveRoute(
  q: SqlRunner,
  input: { path: string; entityType: string; entityId: string },
): Promise<RouteRow> {
  const bad = routePathError(input.path)
  if (bad) throw new RouteError('invalid_path', bad)
  if ((await q('select 1 from cms.route where path = $1', [input.path])).rows.length > 0)
    throw new RouteError('path_taken', `${input.path} is already registered.`)
  if ((await q('select 1 from cms.redirect where from_path = $1', [input.path])).rows.length > 0)
    throw new RouteError('redirect_collision', `${input.path} is the source of a redirect.`)
  if (
    (
      await q(`select 1 from cms.route where entity_type = $1 and entity_id = $2 and state in ('reserved','live')`, [
        input.entityType,
        input.entityId,
      ])
    ).rows.length > 0
  )
    throw new RouteError('entity_has_route', 'This entity already has an active route.')
  const res = await q(`insert into cms.route(path, entity_type, entity_id) values ($1,$2,$3) returning ${COLS}`, [
    input.path,
    input.entityType,
    input.entityId,
  ])
  return toRow(res.rows[0] ?? {})
}

/** Move a route along its state machine. `retired` needs 404 or 410; going live again needs the entity to have no other active route (the unique index decides). */
export async function transitionRoute(
  q: SqlRunner,
  id: string,
  to: RouteState,
  opts: { retiredStatus?: 404 | 410 } = {},
): Promise<RouteRow> {
  const cur = (await q(`select ${COLS} from cms.route where id = $1 for update`, [id])).rows[0]
  if (!cur) throw new RouteError('not_found', 'No such route.')
  const from = toRow(cur).state
  if (!canTransition(from, to)) throw new RouteError('bad_transition', `A ${from} route cannot become ${to}.`)
  const status = to === 'retired' ? (opts.retiredStatus ?? null) : null
  if (!retiredStatusValid(to, status)) throw new RouteError('bad_status', 'A retired route needs status 404 or 410.')
  const res = await q(`update cms.route set state = $2, retired_status = $3 where id = $1 returning ${COLS}`, [
    id,
    to,
    status,
  ])
  return toRow(res.rows[0] ?? {})
}

/** What the public site must do for a path: the live entity, a one-hop redirect, or the intent of a retired one. Reserved and withdrawn paths are not served. */
export async function resolvePath(
  q: SqlRunner,
  path: string,
): Promise<
  | { kind: 'live'; route: RouteRow }
  | { kind: 'redirect'; to: string; status: 301 | 302 | 308 }
  | { kind: 'retired'; status: 404 | 410 }
  | { kind: 'unknown' }
> {
  // A redirect wins over the retired route it was created for (RTE-02): old → one-hop 301 → new.
  const red = (await q('select to_path, status_code from cms.redirect where from_path = $1', [path])).rows[0]
  if (red) {
    const code = Number(red['status_code'])
    if (code === 410) return { kind: 'retired', status: 410 }
    return { kind: 'redirect', to: String(red['to_path']), status: code === 302 || code === 308 ? code : 301 }
  }
  const r = (await q(`select ${COLS} from cms.route where path = $1`, [path])).rows[0]
  if (!r) return { kind: 'unknown' }
  const row = toRow(r)
  if (row.state === 'live') return { kind: 'live', route: row }
  if (row.state === 'retired') return { kind: 'retired', status: row.retiredStatus === 404 ? 404 : 410 }
  return { kind: 'unknown' }
}
