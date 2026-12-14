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

const as = (role: 'administrator' | 'superadmin' | 'editor' | 'publisher' | 'subject_reviewer') => ({ id: t.ids[role], roles: [role] })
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

describe('audited self-review override (any reviewer deciding their own work)', () => {
  it.each(['administrator', 'superadmin'] as const)('%s can approve own revision with no reason', async (role) => {
    const me = as(role)
    const r = await newRev(me)
    expect(await recordApproval(q, { revisionId: r.id, kind: 'content', decision: 'approved', reviewer: me })).toEqual({
      override: true,
    })
    expect((await revisionApproval(q, r.id)).satisfied).toBe(true)
    const row: unknown = (await t.sql.query('select override, override_reason from cms.approval where revision_id=$1', [r.id]))
      .rows[0]
    expect(row).toMatchObject({ override: true, override_reason: null })
  })

  it.each(['administrator', 'superadmin'] as const)('%s keeps any reason given, however short', async (role) => {
    const me = as(role)
    const r = await newRev(me)
    const out = await recordApproval(q, {
      revisionId: r.id,
      kind: 'content',
      decision: 'approved',
      reviewer: me,
      overrideReason: 'typo',
    })
    expect(out.override).toBe(true)
    expect((await revisionApproval(q, r.id)).satisfied).toBe(true)
    const row: unknown = (await t.sql.query('select override, override_reason from cms.approval where revision_id=$1', [r.id]))
      .rows[0]
    expect(row).toMatchObject({ override: true, override_reason: 'typo' })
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

  it('an editor (or publisher) holds no review capability, so cannot approve anything, own work included', async () => {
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

  it('a subject reviewer (not an admin) can approve and reject their own revisions', async () => {
    const me = as('subject_reviewer')
    const a = await newRev(me)
    expect(await recordApproval(q, { revisionId: a.id, kind: 'content', decision: 'approved', reviewer: me })).toEqual({
      override: true,
    })
    const b = await newRev(me)
    expect(await recordApproval(q, { revisionId: b.id, kind: 'content', decision: 'rejected', reviewer: me })).toEqual({
      override: true,
    })
  })

  it('an Administrator can reject their own revision; it is flagged as an override and blocks', async () => {
    const me = as('administrator')
    const r = await newRev(me)
    expect(
      await recordApproval(q, { revisionId: r.id, kind: 'content', decision: 'rejected', reviewer: me, comment: 'redo' }),
    ).toEqual({ override: true })
    expect((await revisionApproval(q, r.id)).rejected).toBe(true)
  })

  it('the database itself refuses a self-approval that is not flagged as an override; the reason is optional', async () => {
    const me = as('administrator')
    const r = await newRev(me)
    const insert = (override: boolean, reason: string | null) =>
      t.sql.query(
        `insert into cms.approval(revision_id, kind, decision, reviewer_id, content_hash, override, override_reason) values ($1,'content','approved',$2,$3,$4,$5)`,
        [r.id, me.id, r.contentHash, override, reason],
      )
    await expect(insert(false, null)).rejects.toThrow(/cannot review it without an explicit override/)
    await expect(insert(false, 'a reason on a non-override')).rejects.toThrow(/cannot review it without an explicit override/)
    await expect(insert(true, null)).resolves.toBeTruthy()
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
          })
    const r2 = await createRevision(q, { entityType: 'page', entityId: id, content: doc('B'), authorId: me.id })
    expect((await revisionApproval(q, r2.id)).satisfied).toBe(false)
  })
})
