import { describe, expect, it } from 'vitest'
import { loadEnv } from '../src/env'

const valid = {
  DATABASE_URI: 'postgresql://enosis:pw@localhost:5432/enosis',
  PAYLOAD_SECRET: 'a'.repeat(32),
  PREVIEW_SECRET: 'b'.repeat(32),
  WEBHOOK_SECRET: 'c'.repeat(32),
  PUBLIC_SITE_URL: 'http://localhost:3000',
  S3_ENDPOINT: 'http://localhost:9000',
  S3_BUCKET: 'media',
  S3_ACCESS_KEY_ID: 'minio',
  S3_SECRET_ACCESS_KEY: 'minio-secret',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1025',
}

describe('bootstrap admin variables (AUTH-02)', () => {
  it('are optional, but a short password is rejected without echoing it', () => {
    expect(loadEnv(valid).ADMIN_BOOTSTRAP_EMAIL).toBeUndefined()
    const short = 'tooshort1!'
    let message = ''
    try {
      loadEnv({ ...valid, ADMIN_BOOTSTRAP_EMAIL: 'a@example.test', ADMIN_BOOTSTRAP_PASSWORD: short })
    } catch (e) {
      message = (e as Error).message
    }
    expect(message).toMatch(/ADMIN_BOOTSTRAP_PASSWORD/)
    expect(message).not.toContain(short)
    expect(() => loadEnv({ ...valid, ADMIN_BOOTSTRAP_EMAIL: 'not-an-email' })).toThrow(/ADMIN_BOOTSTRAP_EMAIL/)
  })
})

describe('loadEnv (PLT-02 acceptance)', () => {
  it('accepts a complete environment and applies defaults/coercion', () => {
    const env = loadEnv(valid)
    expect(env.SMTP_PORT).toBe(1025)
    expect(env.S3_REGION).toBe('us-east-1')
    expect(env.NODE_ENV).toBe('development')
  })
  it('fails fast naming the missing variable', () => {
    const rest: Record<string, string> = { ...valid }
    delete rest['DATABASE_URI']
    expect(() => loadEnv(rest)).toThrow(/DATABASE_URI/)
  })
  it('rejects weak secrets without echoing their value', () => {
    const weak = 'hunter2-not-long-enough'
    let message = ''
    try {
      loadEnv({ ...valid, PAYLOAD_SECRET: weak })
    } catch (e) {
      message = (e as Error).message
    }
    expect(message).toMatch(/PAYLOAD_SECRET/)
    expect(message).not.toContain(weak)
  })
})

describe('development MFA exemption (DEV_MFA_EXEMPT_EMAILS)', () => {
  const local = { ...valid, NODE_ENV: 'development', DEV_MFA_EXEMPT_EMAILS: ' Dev@Example.com , ,dev@example.com ' }
  it('is off by default', () => {
    expect(loadEnv(valid).DEV_MFA_EXEMPT_EMAILS).toBeUndefined()
  })
  it('is accepted only on an isolated local environment', () => {
    expect(() => loadEnv(local)).not.toThrow()
    expect(() => loadEnv({ ...local, NODE_ENV: 'test' })).not.toThrow()
  })
  it('refuses to boot in production, however the rest is configured', () => {
    expect(() => loadEnv({ ...local, NODE_ENV: 'production' })).toThrow(/DEV_MFA_EXEMPT_EMAILS: .*NODE_ENV/)
  })
  it('refuses a missing NODE_ENV default only when not development (fail closed)', () => {
    expect(() => loadEnv({ ...local, NODE_ENV: 'staging' })).toThrow()
  })
  it('refuses a shared database or public URL (staging reachable by others)', () => {
    expect(() => loadEnv({ ...local, DATABASE_URI: 'postgresql://u:p@db.internal.example.com:5432/x' })).toThrow(
      /loopback\) database/,
    )
    expect(() => loadEnv({ ...local, PUBLIC_SITE_URL: 'https://staging.enosisbd.com' })).toThrow(/PUBLIC_SITE_URL/)
  })
  it('does not echo values in the error', () => {
    expect(() => loadEnv({ ...local, NODE_ENV: 'production' })).not.toThrow(/dev@example\.com/i)
  })
})
