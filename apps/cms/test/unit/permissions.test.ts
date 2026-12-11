import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CAPABILITIES, ROLE_KEYS, can, type Capability, type Role } from '../../src/access/permissions'

/** Doc row label (exact first column of docs/phase-0/06 §1) -> capability key(s). One key per cell, or two for "a / b" rows. */
const ROWS: Record<string, Capability | [Capability, Capability]> = {
  'Users, roles, MFA reset': 'users.manage',
  'System/integration settings (CRM, webhooks, feature flags)': 'settings.system',
  'Create/edit drafts (content, sections, media)': 'content.edit',
  'Reorder/hide/restore sections, reset to preset (with preview)': 'sections.arrange',
  'Edit navigation drafts': 'nav.edit',
  'Submit for review': 'review.submit',
  'Approve/reject **content & claims** (bound to hash)': 'review.content',
  'Approve/reject **SEO** (URL, intent, metadata, redirects, internal links)': 'review.seo',
  'Edit `canonical_override`, `robots` directives, slug of live page': 'seo.canonical.edit',
  'Create redirect (draft) / activate redirect': ['redirect.create', 'redirect.activate'],
  'Publish, schedule, unpublish, rollback': 'publish',
  'Publish nav / global settings / shared blocks': 'publish.global',
  'Retire permanently (410)': 'retire.permanent',
  'Waive a waivable finding': 'findings.waive',
  'Delete referenced entity': 'delete.referenced',
  'Read content, reports, audit log': 'read.content',
  'Approve your own work (audited override, reason required)': 'workflow.override',
  'Read lead data (`ops.*`)': 'leads.read',
}
const COLS: Role[] = [
  'superadmin',
  'administrator',
  'editor',
  'subject_reviewer',
  'seo_reviewer',
  'publisher',
  'analyst',
]

function docMatrix(): { label: string; cells: string[] }[] {
  const md = readFileSync(resolve(import.meta.dirname, '../../../../docs/phase-0/06-admin-roles-workflow.md'), 'utf8')
  const section = md.split('## 1.')[1]?.split('\n## ')[0] ?? ''
  return section
    .split('\n')
    .filter((l) => l.startsWith('|') && !l.startsWith('| Capability') && !l.startsWith('|---'))
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    )
    .map(([label = '', ...cells]) => ({ label, cells }))
}

describe('permission matrix == docs/phase-0/06 §1 (AUTH-01)', () => {
  const rows = docMatrix()

  it('parsed the documented matrix', () => {
    expect(rows.length).toBe(Object.keys(ROWS).length)
    for (const r of rows) expect(r.cells, r.label).toHaveLength(COLS.length)
  })

  it('every documented row is mapped, and every capability is documented (no drift either way)', () => {
    const labels = rows.map((r) => r.label)
    expect(labels.sort()).toEqual(Object.keys(ROWS).sort())
    const mapped = Object.values(ROWS).flat()
    expect([...mapped].sort()).toEqual((Object.keys(CAPABILITIES) as Capability[]).sort())
  })

  for (const row of docMatrix()) {
    const target = ROWS[row.label]
    for (const [i, role] of COLS.entries()) {
      const cell = row.cells[i] ?? ''
      it(`${role.padEnd(16)} ${row.label.slice(0, 48)} -> ${cell}`, () => {
        if (Array.isArray(target)) {
          // "✔ / —" = [first capability, second capability]
          const [a = '', b = ''] = cell.split('/').map((s) => s.trim())
          expect(can({ roles: [role] }, target[0])).toBe(a.startsWith('✔'))
          expect(can({ roles: [role] }, target[1])).toBe(b.startsWith('✔'))
        } else if (target) {
          expect(can({ roles: [role] }, target)).toBe(cell.startsWith('✔'))
        } else throw new Error(`unmapped doc row: ${row.label}`)
      })
    }
  }

  it('denies unauthenticated and role-less users everything', () => {
    for (const cap of Object.keys(CAPABILITIES) as Capability[]) {
      expect(can(null, cap)).toBe(false)
      expect(can(undefined, cap)).toBe(false)
      expect(can({ roles: [] }, cap)).toBe(false)
      expect(can({ roles: ['not-a-role'] }, cap)).toBe(false)
    }
  })

  it('union semantics: multiple roles combine', () => {
    expect(can({ roles: ['editor', 'seo_reviewer'] }, 'content.edit')).toBe(true)
    expect(can({ roles: ['editor', 'seo_reviewer'] }, 'publish')).toBe(false)
  })

  it('has the spec roles plus Super Admin', () => {
    expect([...ROLE_KEYS]).toEqual([
      'superadmin',
      'administrator',
      'editor',
      'subject_reviewer',
      'seo_reviewer',
      'publisher',
      'analyst',
    ])
  })
})
