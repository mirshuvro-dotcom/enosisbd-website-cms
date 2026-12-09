import { describe, expect, it } from 'vitest'
import {
  EVIDENCE_STATES,
  INDUSTRY_TIERS,
  PERMISSION_STATES,
  caseClientDisplay,
  clientVisibility,
  industryPublishBlockers,
  testimonialShowable,
  visibleCaseResults,
  renderableCredentials,
} from '../src/proof-rules'

describe('vocabularies mirror the SQL enums (AGENTS invariant 7)', () => {
  it('has exactly these states', () => {
    expect([...INDUSTRY_TIERS]).toEqual(['core', 'conditional', 'validate'])
    expect([...EVIDENCE_STATES]).toEqual(['unverified', 'in_validation', 'approved', 'rejected'])
    expect([...PERMISSION_STATES]).toEqual([
      'not_requested',
      'requested',
      'named_approved',
      'anonymized_approved',
      'denied',
    ])
  })
})

describe('industryPublishBlockers: conditional/validate tiers need approved evidence', () => {
  it('core industries are not gated by evidence', () => {
    expect(industryPublishBlockers({ tier: 'core', evidenceState: 'unverified' })).toEqual([])
  })
  it.each(['conditional', 'validate'] as const)('%s needs evidence_state=approved', (tier) => {
    for (const evidenceState of ['unverified', 'in_validation', 'rejected'] as const)
      expect(industryPublishBlockers({ tier, evidenceState }), `${tier}/${evidenceState}`).toHaveLength(1)
    expect(industryPublishBlockers({ tier, evidenceState: 'approved' })).toEqual([])
  })
})

describe('clientVisibility: named clients need permission; anonymised shows a withheld label', () => {
  const now = new Date('2026-12-09T00:00:00Z')
  it('maps permission to what may be shown', () => {
    expect(clientVisibility({ permissionState: 'named_approved' }, now)).toBe('named')
    expect(clientVisibility({ permissionState: 'anonymized_approved' }, now)).toBe('anonymised')
    for (const s of ['not_requested', 'requested', 'denied'] as const)
      expect(clientVisibility({ permissionState: s }, now), s).toBe('hidden')
  })
  it('expired permission hides the client; the expiry day itself is still valid', () => {
    expect(clientVisibility({ permissionState: 'named_approved', permissionExpiresAt: '2026-12-08' }, now)).toBe(
      'hidden',
    )
    expect(clientVisibility({ permissionState: 'named_approved', permissionExpiresAt: '2026-12-09' }, now)).toBe(
      'named',
    )
  })
})

describe('renderableCredentials: unverified credentials are never rendered', () => {
  it('keeps only items verified by someone at some time', () => {
    const items = [
      { title: 'A', verifiedBy: 'u1', verifiedAt: '2026-01-01' },
      { title: 'B', verifiedBy: 'u1' },
      { title: 'C', verifiedAt: '2026-01-01' },
      { title: 'D' },
    ]
    expect(renderableCredentials(items).map((c) => c.title)).toEqual(['A'])
  })
})

describe('case study proof (MOD-04): results, client display, testimonials', () => {
  const now = new Date('2026-12-09T00:00:00Z')
  const result = (o: Partial<Parameters<typeof visibleCaseResults>[0][number]> = {}) => ({
    statement: 'Reduced review time',
    source: 'Client report 2026-06',
    approvalState: 'approved' as const,
    ...o,
  })

  it('a result is shown only when approved, sourced and unexpired', () => {
    expect(visibleCaseResults([result()], now)).toHaveLength(1)
    for (const bad of [
      result({ approvalState: 'unverified' }),
      result({ approvalState: 'in_validation' }),
      result({ approvalState: 'rejected' }),
      result({ source: '' }),
      result({ source: '   ' }),
      result({ expiresAt: '2026-12-08' }),
    ])
      expect(visibleCaseResults([bad], now), JSON.stringify(bad)).toEqual([])
    expect(visibleCaseResults([result({ expiresAt: '2026-12-09' })], now)).toHaveLength(1)
  })

  it('keeps the editor order of the results it shows', () => {
    const rs = [
      result({ statement: 'B' }),
      result({ statement: 'X', approvalState: 'unverified' }),
      result({ statement: 'A' }),
    ]
    expect(visibleCaseResults(rs, now).map((r) => r.statement)).toEqual(['B', 'A'])
  })

  it('names the client only when the flag, the case permission and the client permission all allow it', () => {
    const ok = { isAnonymized: false, casePermission: 'named_approved', clientPermission: 'named_approved' } as const
    expect(caseClientDisplay(ok, now)).toBe('named')
    expect(caseClientDisplay({ ...ok, isAnonymized: true }, now)).toBe('anonymised') // flag wins: "Client name withheld"
    expect(caseClientDisplay({ ...ok, casePermission: 'anonymized_approved' }, now)).toBe('anonymised')
    expect(caseClientDisplay({ ...ok, clientPermission: 'anonymized_approved' }, now)).toBe('anonymised')
    expect(caseClientDisplay({ ...ok, casePermission: 'requested' }, now)).toBe('hidden')
    expect(caseClientDisplay({ ...ok, clientPermission: 'denied' }, now)).toBe('hidden')
    expect(caseClientDisplay({ ...ok, clientPermissionExpiresAt: '2026-01-01' }, now)).toBe('hidden')
    expect(
      caseClientDisplay({ isAnonymized: true, casePermission: 'anonymized_approved', clientPermission: null }, now),
    ).toBe('anonymised')
    expect(
      caseClientDisplay({ isAnonymized: false, casePermission: 'named_approved', clientPermission: null }, now),
    ).toBe('hidden') // no client record
  })

  it('a testimonial needs a case or client, approval, a source and no expiry', () => {
    const t = {
      caseStudyId: 'c1',
      clientId: null,
      approvalState: 'approved',
      source: 'email',
      expiresAt: null,
    } as const
    expect(testimonialShowable(t, now)).toBe(true)
    expect(testimonialShowable({ ...t, caseStudyId: null }, now)).toBe(false) // orphan
    expect(testimonialShowable({ ...t, caseStudyId: null, clientId: 'k1' }, now)).toBe(true)
    expect(testimonialShowable({ ...t, approvalState: 'unverified' }, now)).toBe(false)
    expect(testimonialShowable({ ...t, source: ' ' }, now)).toBe(false)
    expect(testimonialShowable({ ...t, expiresAt: '2026-01-01' }, now)).toBe(false)
  })
})
