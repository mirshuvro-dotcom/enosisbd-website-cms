/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-assignment -- reads untyped Payload documents */
import { resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Industry } from '../../src/collections/Industry'
import { Service } from '../../src/collections/Service'
import { ServiceCategory } from '../../src/collections/ServiceCategory'
import { ServiceOffer } from '../../src/collections/ServiceOffer'
import { Technology } from '../../src/collections/Technology'
import { loadSeed, renderImportReport, runSeedImport } from '../../src/import/seed'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
const seed = loadSeed(resolve(import.meta.dirname, '../../../../data/seed'))
beforeAll(async () => {
  t = await startTestDb(
    'enosis_imp01',
    [ServiceCategory, Service, ServiceOffer, Industry, Technology],
    ['mod02_constraints.up.sql'],
  )
})
afterAll(async () => {
  await t.stop()
})

const count = async (collection: 'service_category' | 'service' | 'service_offer' | 'industry') =>
  (await t.payload.count({ collection, overrideAccess: true })).totalDocs
const all = async (collection: 'service_category' | 'service' | 'service_offer' | 'industry') =>
  (await t.payload.find({ collection, draft: true, limit: 0, depth: 0, overrideAccess: true }))
    .docs as unknown as Record<
    string,
    any // eslint-disable-line @typescript-eslint/no-explicit-any
  >[]

describe('IMP-01 seed importer', () => {
  it('dry run writes nothing and reports what would be created', async () => {
    const r = await runSeedImport(t.payload, seed, { apply: false })
    expect(r.written).toEqual([])
    expect(r.summary.counts.service.create).toBe(36)
    expect([
      await count('service_category'),
      await count('service'),
      await count('service_offer'),
      await count('industry'),
    ]).toEqual([0, 0, 0, 0])
    expect(renderImportReport(r)).toMatch(/Services: \*\*36\*\*/)
  })

  it('apply creates the seed as drafts with relations, evidence unverified, and an import log', async () => {
    const r = await runSeedImport(t.payload, seed, { apply: true, runId: 'test-run' })
    expect(r.failures).toEqual([])
    expect(r.written).toHaveLength(8 + 36 + 9 + 20)
    expect([
      await count('service_category'),
      await count('service'),
      await count('service_offer'),
      await count('industry'),
    ]).toEqual([8, 36, 9, 20])
    for (const kind of ['service_category', 'service', 'industry'] as const)
      for (const d of await all(kind)) expect(d.workflowStatus).toBe('draft')
    const industries = await all('industry')
    expect(industries.every((d) => d.evidenceState === 'unverified')).toBe(true)
    expect(
      industries
        .map((d) => d.tier)
        .sort()
        .filter((x, i, a) => a.indexOf(x) === i),
    ).toEqual(['conditional', 'core', 'validate'])
    const svc = (await all('service')).find((d) => d.sourceId === 'SVC-01')
    const cat = (await all('service_category')).find((d) => d.id === svc?.category)
    expect(cat?.slug).toBe('quick-start-services')
    expect(svc).toMatchObject({ variant: 'quickstart', templateKey: 'service-quickstart', usMonthlySv: 1900 })
    const off = (await all('service_offer')).find((d) => d.sourceId === 'OFR-01')
    expect(off?.parentService).toBe(svc?.id)
    const log = await t.payload.db.drizzle.execute(
      (await import('@payloadcms/db-postgres/drizzle'))
        .sql`select count(*)::int as n from ops.audit_log where action = 'import.seed' and reason like '%test-run%'`,
    )
    expect((log.rows[0] as { n: number }).n).toBe(1)
    const perDoc = await t.payload.db.drizzle.execute(
      (await import('@payloadcms/db-postgres/drizzle'))
        .sql`select count(*)::int as n from ops.audit_log where action like '%.create' and reason like '%test-run%'`,
    )
    expect((perDoc.rows[0] as { n: number }).n).toBeGreaterThanOrEqual(73)
  })

  it('a rerun creates 0 duplicates and changes nothing', async () => {
    const r = await runSeedImport(t.payload, seed, { apply: true })
    expect(r.written).toEqual([])
    expect(r.plan.ops.every((o) => o.action === 'unchanged')).toBe(true)
    expect([
      await count('service_category'),
      await count('service'),
      await count('service_offer'),
      await count('industry'),
    ]).toEqual([8, 36, 9, 20])
  })

  it('an editor change is reported as drift and survives; update refreshes only untouched-status drafts', async () => {
    const svc = (await all('service')).find((d) => d.sourceId === 'SVC-02')
    await t.payload.update({
      collection: 'service',
      id: svc?.id,
      draft: true,
      data: { title: 'Edited by an editor' },
      ...(await t.as('editor')),
    } as never)
    let r = await runSeedImport(t.payload, seed, { apply: true })
    expect(r.written).toEqual([])
    expect(r.plan.ops.find((o) => o.sourceId === 'SVC-02')).toMatchObject({ action: 'drift', changed: ['title'] })
    expect(renderImportReport(r)).toMatch(/SVC-02.*drift/)
    expect((await all('service')).find((d) => d.sourceId === 'SVC-02')?.title).toBe('Edited by an editor')
    r = await runSeedImport(t.payload, seed, { apply: true, update: true })
    expect(r.written).toHaveLength(1)
    expect((await all('service')).find((d) => d.sourceId === 'SVC-02')?.title).toBe(
      'AI Proof of Concept (PoC) Development',
    )
  })

  it('never touches a row past draft, never deletes unknown rows (slug clashes are unit-tested)', async () => {
    // Move SVC-03 out of draft the way only the workflow may (server-only field, overrideAccess), after an edit.
    const svc = (await all('service')).find((d) => d.sourceId === 'SVC-03')
    const upd = { collection: 'service', id: svc?.id, draft: true, overrideAccess: true } as const
    await t.payload.update({ ...upd, data: { title: 'Approved copy' } } as never)
    await t.payload.update({ ...upd, data: { workflowStatus: 'approved' } } as never)
    const stray = await t.payload.create({
      collection: 'service',
      draft: true,
      overrideAccess: true,
      data: {
        internalName: 'x',
        title: 'Stray',
        slug: 'stray',
        templateKey: 'service-technical',
        category: (await all('service_category'))[0]?.id,
      },
    })
    await t.payload.update({
      collection: 'service',
      id: stray.id,
      data: { sourceId: 'SVC-99' },
      overrideAccess: true,
    } as never)
    const r = await runSeedImport(t.payload, seed, { apply: true, update: true })
    expect(r.plan.ops.find((o) => o.sourceId === 'SVC-03')).toMatchObject({ action: 'drift' })
    expect(r.plan.unknown).toEqual([{ kind: 'service', sourceId: 'SVC-99', id: String(stray.id) }])
    expect(await count('service')).toBe(37)
    expect((await all('service')).find((d) => d.sourceId === 'SVC-03')?.title).toBe('Approved copy')
  })
})
