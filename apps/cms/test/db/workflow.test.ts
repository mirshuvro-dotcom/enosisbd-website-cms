import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { hashOf } from '../../src/workflow/hash'
import { WorkflowError, createRevision, recordApproval, revisionApproval } from '../../src/workflow/revisions'
import type { SqlRunner } from '../../src/routes/registry'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb('enosis_wfl01', [], ['wfl01_revisions.up.sql'])
  q = (text, params) => t.sql.query(text, params) as never
})
afterAll(async () => {
  await t.stop()
})

const editor = () => t.ids.editor
const reviewer = (role: 'subject_reviewer' | 'seo_reviewer' | 'editor' = 'subject_reviewer') => ({
  id: t.ids[role],
  roles: [role],
})
const doc = (o: Record<string, unknown> = {}) => ({
  title: 'T',
  slug: 's',
  seo: { title: 'a' },
  internalName: 'n',
  ...o,
})
const rev = (entityId: string, content: Record<string, unknown>) =>
  createRevision(q, { entityType: 'page', entityId, content, authorId: editor() })
const err = (p: Promise<unknown>) =>
  p.then(
    () => 'ok',
    (e: unknown) => (e instanceof WorkflowError ? e.code : String(e)),
  )

describe('hashing', () => {
  it('is independent of key order and sensitive to every value', () => {
    expect(hashOf({ a: 1, b: { c: [1, 2], d: null } })).toBe(hashOf({ b: { d: null, c: [1, 2] }, a: 1 }))
    expect(hashOf({ a: 1 })).not.toBe(hashOf({ a: 2 }))
    expect(hashOf({ a: [1, 2] })).not.toBe(hashOf({ a: [2, 1] }))
    expect(hashOf({ a: undefined, b: 1 })).toBe(hashOf({ b: 1 }))
    expect(hashOf({})).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('WFL-01 revisions and approvals', () => {
  it('numbers revisions contiguously and records both hashes', async () => {
    const id = randomUUID()
    const a = await rev(id, doc())
    const b = await rev(id, doc({ title: 'T2' }))
    expect([a.revisionNo, b.revisionNo]).toEqual([1, 2])
    expect(a.contentHash).not.toBe(b.contentHash)
    expect(a.reviewedFieldsHash).not.toBe(b.reviewedFieldsHash)
  })

  it('editing a reviewed field after approval invalidates it; a non-reviewed edit does not', async () => {
    const id = randomUUID()
    const r1 = await rev(id, doc())
    await recordApproval(q, { revisionId: r1.id, kind: 'content', decision: 'approved', reviewer: reviewer() })
    expect((await revisionApproval(q, r1.id)).satisfied).toBe(true)

    const r2 = await rev(id, doc({ internalName: 'renamed' })) // non-reviewed field
    expect(r2.contentHash).not.toBe(r1.contentHash)
    expect(r2.reviewedFieldsHash).toBe(r1.reviewedFieldsHash)
    expect((await revisionApproval(q, r2.id)).satisfied).toBe(true)

    const r3 = await rev(id, doc({ title: 'Changed claim' })) // reviewed field
    expect(await revisionApproval(q, r3.id)).toMatchObject({ satisfied: false, missing: ['content'] })
    await recordApproval(q, { revisionId: r3.id, kind: 'content', decision: 'approved', reviewer: reviewer() })
    expect((await revisionApproval(q, r3.id)).satisfied).toBe(true)
  })

  it('a reviewer may approve their own revision; it is flagged as an override, and the database refuses it unflagged', async () => {
    const r = await rev(randomUUID(), doc())
    const self = { id: editor(), roles: ['subject_reviewer'] } // editor id holding a reviewer role: still the author
    expect(await recordApproval(q, { revisionId: r.id, kind: 'content', decision: 'approved', reviewer: self })).toEqual({
      override: true,
    })
    await expect(
      t.sql.query(
        `insert into cms.approval(revision_id,kind,decision,reviewer_id,content_hash) values ($1,'content','approved',$2,$3)`,
        [r.id, editor(), r.contentHash],
      ),
    ).rejects.toThrow(/author of a revision/)
  })

  it('requires the right role per kind', async () => {
    const r = await rev(randomUUID(), doc())
    expect(
      await err(
        recordApproval(q, {
          revisionId: r.id,
          kind: 'seo',
          decision: 'approved',
          reviewer: reviewer('subject_reviewer'),
        }),
      ),
    ).toBe('forbidden')
    expect(
      await err(
        recordApproval(q, {
          revisionId: r.id,
          kind: 'content',
          decision: 'approved',
          reviewer: reviewer('seo_reviewer'),
        }),
      ),
    ).toBe('forbidden')
    expect(
      await err(
        recordApproval(q, { revisionId: r.id, kind: 'content', decision: 'approved', reviewer: reviewer('editor') }),
      ),
    ).toBe('forbidden')
    await recordApproval(q, { revisionId: r.id, kind: 'seo', decision: 'approved', reviewer: reviewer('seo_reviewer') })
    expect(await revisionApproval(q, r.id, { seoChanged: true })).toMatchObject({
      satisfied: false,
      missing: ['content'],
    })
  })

  it('a rejection of the exact content blocks approval', async () => {
    const r = await rev(randomUUID(), doc())
    await recordApproval(q, {
      revisionId: r.id,
      kind: 'content',
      decision: 'rejected',
      reviewer: reviewer(),
      comment: 'claims unsupported',
    })
    expect(await revisionApproval(q, r.id)).toMatchObject({ satisfied: false, rejected: true })
  })

  it('unknown revision', async () => {
    expect(
      await err(
        recordApproval(q, { revisionId: randomUUID(), kind: 'content', decision: 'approved', reviewer: reviewer() }),
      ),
    ).toBe('not_found')
    expect(await err(revisionApproval(q, randomUUID()))).toBe('not_found')
  })
})

describe('WFL-01 the ledger is append-only in the database', () => {
  it('refuses update/delete of revisions and approvals, gaps in numbering, and mismatched hashes', async () => {
    const id = randomUUID()
    const r = await rev(id, doc())
    await recordApproval(q, { revisionId: r.id, kind: 'content', decision: 'approved', reviewer: reviewer() })
    const sql = (text: string, p?: unknown[]) => t.sql.query(text, p)
    await expect(sql(`update cms.revision set content='{}' where id=$1`, [r.id])).rejects.toThrow(/append-only/)
    await expect(sql(`delete from cms.revision where id=$1`, [r.id])).rejects.toThrow(/append-only/)
    await expect(sql(`update cms.approval set decision='rejected' where revision_id=$1`, [r.id])).rejects.toThrow(
      /append-only/,
    )
    await expect(sql(`delete from cms.approval where revision_id=$1`, [r.id])).rejects.toThrow(/append-only/)
    const h = 'a'.repeat(64)
    const ins = (no: number, hash = h) =>
      sql(
        `insert into cms.revision(entity_type,entity_id,revision_no,content,content_hash,reviewed_fields_hash) values ('page',$1,$2,'{}',$3,$3)`,
        [id, no, hash],
      )
    await expect(ins(3)).rejects.toThrow(/revision_no must be 2/)
    await expect(ins(2, 'nothex')).rejects.toThrow(/hash_ck/)
    await expect(
      sql(
        `insert into cms.approval(revision_id,kind,decision,reviewer_id,content_hash) values ($1,'seo','approved',$2,$3)`,
        [r.id, t.ids.seo_reviewer, h],
      ),
    ).rejects.toThrow(/does not match the revision/)
  })
})
