import { describe, expect, it } from 'vitest'
import {
  EVIDENCE_STATES,
  INDUSTRY_TIERS,
  PERMISSION_STATES,
  clientVisibility,
  industryPublishBlockers,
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
