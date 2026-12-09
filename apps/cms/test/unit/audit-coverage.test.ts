import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ENTITY_TYPES } from '../../src/audit/write'
import { collections } from '../../src/collections'

describe('audit coverage (AUD-01)', () => {
  it('every registered collection audits changes and deletions', () => {
    for (const c of collections) {
      expect(c.hooks?.afterChange?.length, `${c.slug} needs auditHooks.afterChange`).toBeGreaterThan(0)
      expect(c.hooks?.afterDelete?.length, `${c.slug} needs auditHooks.afterDelete`).toBeGreaterThan(0)
    }
  })

  it('ENTITY_TYPES mirrors the cms.entity_type enum in the baseline migration (no drift)', () => {
    const sql = readFileSync(resolve(import.meta.dirname, '../../src/migrations/sql/baseline.up.sql'), 'utf8')
    const body = /CREATE TYPE cms\.entity_type\s+AS ENUM \(([^)]*)\)/.exec(sql)?.[1] ?? ''
    expect([...ENTITY_TYPES]).toEqual([...body.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]))
  })
})
