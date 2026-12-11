import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { SqlRunner } from '../../src/routes/registry'
import { WorkflowError, createRevision, recordApproval, revisionApproval } from '../../src/workflow/revisions'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
let q: SqlRunner
beforeAll(async () => {
  t = await startTestDb('enosis_override', [], ['wfl01_revisions.up.sql'])
  q = (text, params) => t.sql.query(text, params) as never
})
afterAll(async () => {
  await t.stop()
})

const as = (role: 'administrator' | 'superadmin' | 'editor' | 'publisher') => ({ id: t.ids[role], roles: [role] })
const code = (p: Promise<unknown>) =>
  p.then(
    () => 'ok',
    (e: unknown) => (e instanceof WorkflowError ? e.code : String(e)),
  )
const newRev = (author: ReturnType<typeof as>) =>
  createRevision(q, {
    entityType: 'page',
    entityId: randomUUID(),
    content: { title: 'T', slug: 's', seo: { title: 'a' }, internalName: 'n' },
    authorId: author.id,
  })

describe('audited approval override (Administrator / Super Admin approving their own work)', () => {
  it.each(['administrator', 'superadmin'] as const)('%s can approve own revision only with a reason', async (role) => {
    const me = as(role)
    const r = await newRev(me)
    expect(
      await code(recordApproval(q, { revisionId: r.id, kind: 'content', decision: 'approved', reviewer: me })),
    ).toBe('override_reason')
    expect(
      await code(
        recordApproval(q, {
          revisionId: r.id,
          kind: 'content',
          decision: 'approved',
          reviewer: me,
          overrideReason: 'too short',
        }),
      ),
    ).toBe('override_reason')
    expect((await revisionApproval(q, r.id)).satisfied).toBe(false)

    const out = await recordApproval(q, {
      revisionId: r.id,
      kind: 'content',
      decision: 'approved',
      reviewer: me,
      overrideReason: 'Urgent typo fix, no second reviewer available',
    })
    expect(out.override).toBe(true)
    expect((await revisionApproval(q, r.id)).satisfied).toBe(true)
    const row: unknown = (await t.sql.query('select override, override_reason from cms.approval where revision_id=$1', [r.id]))
      .rows[0]
    expect(row).toMatchObject({ override: true, override_reason: 'Urgent typo fix, no second reviewer available' })
  })

  it('an ordinary approval by someone else is not an override', async () => {
    const r = await newRev(as('administrator'))
    const out = await recordApproval(q, {
      revisionId: r.id,
      kind: 'content',
      decision: 'approved',
      reviewer: as('superadmin'),
    })
    expect(out.override).toBe(false)
  })

  it('an editor (or publisher) can never approve their own work, with or without a reason', async () => {
    for (const role of ['editor', 'publisher'] as const) {
      const me = as(role)
      const r = await newRev(me)
      expect(
        await code(
          recordApproval(q, {
            revisionId: r.id,
            kind: 'content',
            decision: 'approved',
            reviewer: me,
            overrideReason: 'please let me approve this',
          }),
        ),
      ).toBe('forbidden')
    }
  })

  it('rejecting your own work is not an approval path and stays refused', async () => {
    const me = as('administrator')
    const r = await newRev(me)
    expect(
      await code(
        recordApproval(q, {
          revisionId: r.id,
          kind: 'content',
          decision: 'rejected',
          reviewer: me,
          overrideReason: 'a long enough reason',
        }),
      ),
    ).toBe('own_revision')
  })

  it('the database itself refuses a self-approval that is not flagged as an override, or has no reason', async () => {
    const me = as('administrator')
    const r = await newRev(me)
    const insert = (override: boolean, reason: string | null) =>
      t.sql.query(
        `insert into cms.approval(revision_id, kind, decision, reviewer_id, content_hash, override, override_reason) values ($1,'content','approved',$2,$3,$4,$5)`,
        [r.id, me.id, r.contentHash, override, reason],
      )
    await expect(insert(false, null)).rejects.toThrow(/cannot review it without an explicit override/)
    await expect(insert(true, 'short')).rejects.toThrow(/approval_override_reason_ck/)
    await expect(insert(true, 'a proper reason here')).resolves.toBeTruthy()
  })

  it('editing the reviewed content after an override invalidates it (the new content needs its own approval)', async () => {
    const me = as('administrator')
    const id = randomUUID()
    const doc = (title: string) => ({ title, slug: 's', seo: { title: 'a' }, internalName: 'n' })
    const r1 = await createRevision(q, { entityType: 'page', entityId: id, content: doc('A'), authorId: me.id })
    await recordApproval(q, {
      revisionId: r1.id,
      kind: 'content',
      decision: 'approved',
      reviewer: me,
      overrideReason: 'Emergency correction approved by owner',
    })
    const r2 = await createRevision(q, { entityType: 'page', entityId: id, content: doc('B'), authorId: me.id })
    expect((await revisionApproval(q, r2.id)).satisfied).toBe(false)
  })
})
