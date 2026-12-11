import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '../../..')
const config = resolve(root, 'packages/config/dependency-cruiser.cjs')
const bin = resolve(root, 'node_modules/dependency-cruiser/bin/dependency-cruise.mjs')
const cruise = (fixture: string) =>
  spawnSync(process.execPath, [bin, 'apps', 'packages', '--config', config, '--output-type', 'err-long'], {
    cwd: resolve(root, 'packages/config/fixtures', fixture),
    encoding: 'utf8',
  })

describe('architecture layer rules (PLT-01 acceptance)', () => {
  it('fails CI when apps/web imports packages/crm, and when a pure package imports node:fs', () => {
    const r = cruise('violation')
    expect(r.status).not.toBe(0)
    expect(r.stdout + r.stderr).toContain('web-no-server-only')
    expect(r.stdout + r.stderr).toContain('pure-packages-no-node-io')
  })
  it('passes for a conforming dependency direction', () => {
    const r = cruise('clean')
    expect(r.stderr + r.stdout).not.toMatch(/error/i)
    expect(r.status).toBe(0)
  })
})
