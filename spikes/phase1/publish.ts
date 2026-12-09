// SPK-02: atomic multi-entity publish into pub.snapshot, one transaction, validator can veto the whole batch.
import { REGISTRY, validateSection } from './sections'
export function validateDoc(doc: any): string[] {
  const errs: string[] = []
  if (!doc.h1) errs.push('PUB-H1-001 missing h1')
  if (!doc.seo?.metaTitle) errs.push('PUB-META-001 missing metaTitle')
  const enabled = (doc.sections ?? []).filter((s: any) => s.enabled !== false)
  if (!enabled.some((s: any) => s.blockType === 'direct_summary')) errs.push('PUB-TPL-001 direct_summary required')
  for (const s of enabled) { const r = validateSection(s.blockType, s.variant, s.data); if (r !== true) errs.push(`PUB-SEC-001 ${s.blockType}: ${r}`) }
  return errs
}
export async function publishBatch(payload: any, ids: string[], actor: any, key: string) {
  const pool = payload.db.pool; const c = await pool.connect()
  try {
    await c.query('BEGIN')
    const dup = await c.query('select id from pub.publish_batch where idempotency_key=$1', [key]); if (dup.rowCount) { await c.query('ROLLBACK'); return { status: 200, body: { batchId: dup.rows[0].id, replay: true } } }
    const report: any[] = []; const snaps: any[] = []
    for (const id of ids) {
      const doc = await payload.findByID({ collection: 'services', id, draft: true, depth: 0, overrideAccess: true })
      const errs = validateDoc(doc); if (errs.length) report.push({ id, errs })
      else snaps.push({ id, path: `/services/${doc.id}`, payload: { h1: doc.h1, sections: (doc.sections ?? []).filter((s: any) => s.enabled !== false) } })
    }
    if (report.length) { await c.query('ROLLBACK'); return { status: 422, body: { ok: false, blocking: report } } }
    const b = await c.query("insert into pub.publish_batch(status,idempotency_key,initiated_by) values ('committed',$1,$2) returning id", [key, String(actor)])
    for (const s of snaps) {
      await c.query("update pub.snapshot set is_current=false where entity_id=$1 and is_current", [s.id])
      await c.query('insert into pub.snapshot(batch_id,entity_id,path,payload) values ($1,$2,$3,$4)', [b.rows[0].id, s.id, s.path, s.payload])
    }
    await c.query('COMMIT'); return { status: 202, body: { batchId: b.rows[0].id } }
  } catch (e: any) { await c.query('ROLLBACK').catch(() => {}); return { status: 500, body: { error: e.message } } } finally { c.release() }
}
