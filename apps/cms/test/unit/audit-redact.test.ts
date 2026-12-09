import { describe, expect, it } from 'vitest'
import { diffForAudit, redact, requestIdFrom } from '../../src/audit/redact'

describe('audit redaction (no secrets or credentials ever reach ops.audit_log)', () => {
  it('redacts credential-like keys at any depth, by pattern not by list', () => {
    const out = redact({
      email: 'a@example.test',
      hash: 'h',
      salt: 's',
      password: 'p',
      sessions: [{ id: 'x' }],
      resetPasswordToken: 't',
      mfaSecret: 'm',
      mfaPendingSecret: 'm',
      apiKey: 'k',
      nested: { clientSecret: 'c', accessToken: 'a', ok: 1 },
      list: [{ webhookSecret: 'w', name: 'n' }],
    }) as Record<string, unknown>
    expect(JSON.stringify(out)).not.toMatch(/"(h|s|p|t|m|k|c|a|w)"/)
    expect(out['email']).toBe('a@example.test')
    expect((out['nested'] as Record<string, unknown>)['ok']).toBe(1)
    expect(out['password']).toBe('[redacted]')
  })

  it('keeps non-secret mfa status', () => {
    expect((redact({ mfaEnrolled: true }) as Record<string, unknown>)['mfaEnrolled']).toBe(true)
  })

  it('caps very large values instead of storing them', () => {
    const out = redact({ body: 'x'.repeat(50_000), short: 'ok' }) as Record<string, unknown>
    expect(String(out['body'])).toMatch(/^\[large value: 50000 bytes\]$/)
    expect(out['short']).toBe('ok')
  })

  it('caps a whole payload that is large only because it has many fields', () => {
    const many = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => [`f${String(i)}`, 'y'.repeat(9000)]))
    expect(diffForAudit(null, many).after).toEqual({ _truncated: 'payload exceeded 100000 bytes' })
  })

  it('diff keeps only changed fields on both sides and ignores timestamps', () => {
    const d = diffForAudit(
      { id: '1', title: 'a', slug: 's', updatedAt: '1' },
      { id: '1', title: 'b', slug: 's', updatedAt: '2' },
    )
    expect(d).toEqual({ before: { title: 'a' }, after: { title: 'b' } })
  })

  it('diff ignores fields present on only one side (hidden/internal fields in previousDoc)', () => {
    expect(diffForAudit({ id: '1', title: 'a', hash: 'h', salt: 's' }, { id: '1', title: 'b' })).toEqual({
      before: { title: 'a' },
      after: { title: 'b' },
    })
  })

  it('diff: create has no before; delete has no after; secrets stay redacted', () => {
    expect(diffForAudit(null, { id: '1', title: 'a', password: 'x' })).toEqual({
      before: null,
      after: { id: '1', title: 'a', password: '[redacted]' },
    })
    expect(diffForAudit({ id: '1', title: 'a' }, null)).toEqual({ before: { id: '1', title: 'a' }, after: null })
  })

  it('diff: a change to a secret field is recorded as changed, never with its value', () => {
    const d = diffForAudit({ id: '1', mfaSecret: 'old' }, { id: '1', mfaSecret: 'new' })
    expect(d).toEqual({ before: { mfaSecret: '[redacted]' }, after: { mfaSecret: '[redacted]' } })
  })

  it('request id: accepts a sane client id, otherwise generates a uuid', () => {
    expect(requestIdFrom('abc-12345678')).toBe('abc-12345678')
    for (const bad of [null, undefined, '', 'short', 'x'.repeat(80), 'has space in it!!', 'a\nb-12345678']) {
      expect(requestIdFrom(bad)).toMatch(/^[0-9a-f-]{36}$/)
    }
  })
})
