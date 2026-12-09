import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SLUG_MAX_LENGTH, isValidCanonicalOverride, isValidSlug } from '../src/page-rules'

describe('slug rule (one implementation; mirrors the SQL CHECK)', () => {
  it('accepts lowercase kebab-case up to 80 chars', () => {
    for (const ok of ['a', 'ai-proof-of-concept-development', 'web3', '2026-plan', 'a'.repeat(SLUG_MAX_LENGTH)])
      expect(isValidSlug(ok), ok).toBe(true)
  })
  it('rejects everything else', () => {
    for (const bad of [
      '',
      'A',
      'Has-Caps',
      'has space',
      'under_score',
      '-lead',
      'trail-',
      'dou--ble',
      '/path',
      'a/b',
      'é',
      'a'.repeat(SLUG_MAX_LENGTH + 1),
      'x\n',
    ]) {
      expect(isValidSlug(bad), JSON.stringify(bad)).toBe(false)
    }
    expect(isValidSlug(undefined)).toBe(false)
    expect(isValidSlug(42)).toBe(false)
  })
  it('agrees with the SQL constraint in db/reference-schema.sql on a corpus (no drift)', () => {
    const sql = readFileSync(resolve(import.meta.dirname, '../../../db/reference-schema.sql'), 'utf8')
    const pattern = /slug text NOT NULL CHECK \(slug ~ '([^']+)' AND length\(slug\) <= (\d+)\)/.exec(sql)
    expect(pattern, 'slug CHECK not found in reference schema').not.toBeNull()
    const re = new RegExp(pattern?.[1] ?? '')
    expect(Number(pattern?.[2])).toBe(SLUG_MAX_LENGTH)
    for (const s of ['a', 'a-b', 'A', 'a--b', '-a', 'a-', 'a_b', '', 'x'.repeat(80), 'x'.repeat(81), '9-9']) {
      expect(isValidSlug(s), s).toBe(re.test(s) && s.length <= SLUG_MAX_LENGTH)
    }
  })
})

describe('canonical override rule', () => {
  it('accepts absolute https URLs only', () => {
    expect(isValidCanonicalOverride('https://enosisbd.com/services/x')).toBe(true)
    for (const bad of [
      'http://enosisbd.com/x',
      '/relative',
      'https://',
      'https://user:pw@enosisbd.com/',
      'javascript:alert(1)',
      'https://a b.com/',
      '',
      ' https://enosisbd.com/',
      'https://enosisbd.com/x#frag',
    ]) {
      expect(isValidCanonicalOverride(bad), bad).toBe(false)
    }
    expect(isValidCanonicalOverride(undefined)).toBe(false)
  })
  it('is at least as strict as the SQL CHECK (^https://)', () => {
    const re = /^https:\/\//
    for (const s of ['https://enosisbd.com/', 'http://x', 'ftp://x', 'https://'])
      if (isValidCanonicalOverride(s)) expect(re.test(s)).toBe(true)
  })
})
