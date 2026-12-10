import type { PayloadRequest } from 'payload'
import { canWithMfa } from '../access/payload'
import { sqlOf } from './service'

/**
 * Publish history (ADMN-01): the latest publish and rollback batches with who, why, what, and whether a batch can still be rolled
 * back. `rollbackBlocked` is the same condition `rollbackBatch` enforces (every snapshot of the batch must still be current); it
 * is shown so the button is not offered when the server would refuse, but the server stays the gate. Publisher only.
 */
export interface HistoryBatch {
  id: string
  seq: number
  kind: 'publish' | 'rollback'
  status: string
  reason: string | null
  by: string | null
  at: string | null
  rollbackOfSeq: number | null
  items: { entityType: string; path: string | null }[]
  rollbackBlocked: string | null
}

const LIMIT = 50

export async function publishHistory(req: PayloadRequest): Promise<HistoryBatch[]> {
  if (!req.user || !canWithMfa(req.user, 'publish')) return []
  const q = sqlOf(req.payload)
  const batches = (
    await q(
      `select b.id, b.seq, b.kind, b.status, b.reason, b.committed_at, b.created_at, u.email as by, r.seq as rollback_of_seq
       from pub.publish_batch b
       left join cms.users u on u.id = b.initiated_by
       left join pub.publish_batch r on r.id = b.rollback_of
       where b.status in ('committed','rolled_back')
       order by b.seq desc limit ${String(LIMIT)}`,
      [],
    )
  ).rows
  if (batches.length === 0) return []
  const snaps = (
    await q(
      `select batch_id, entity_type, path, is_current from pub.snapshot where batch_id = any($1::uuid[]) order by entity_type, path`,
      [batches.map((b) => b['id'])],
    )
  ).rows
  return batches.map((b) => {
    const mine = snaps.filter((s) => s['batch_id'] === b['id'])
    const kind = b['kind'] === 'rollback' ? 'rollback' : 'publish'
    const status = String(b['status'])
    const blocked =
      kind === 'rollback'
        ? 'A rollback is not rolled back; publish the earlier version again instead.'
        : status === 'rolled_back'
          ? 'Already rolled back.'
          : mine.some((s) => s['is_current'] !== true)
            ? 'Something in this batch was published again since; roll that back first.'
            : null
    const at = (b['committed_at'] ?? b['created_at']) as Date | string | null
    return {
      id: String(b['id']),
      seq: Number(b['seq']),
      kind,
      status,
      reason: (b['reason'] as string | null) ?? null,
      by: (b['by'] as string | null) ?? null,
      at: at ? new Date(at).toISOString() : null,
      rollbackOfSeq: b['rollback_of_seq'] === null ? null : Number(b['rollback_of_seq']),
      items: mine.map((s) => ({ entityType: String(s['entity_type']), path: (s['path'] as string | null) ?? null })),
      rollbackBlocked: blocked,
    }
  })
}
