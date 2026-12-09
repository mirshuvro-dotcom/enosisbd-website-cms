import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import {
  NAV_AUTO_SOURCES,
  NAV_LABEL_MAX,
  NAV_LOCATIONS,
  NAV_MAX_DEPTH,
  NAV_TARGET_TYPES,
  navItemIssues,
  type NavTargetType,
} from '@enosis/content-rules'
import { allow, allowField } from '../access/payload'
import { auditHooks } from '../audit/hooks'

const navWrites = { create: allowField('nav.edit'), update: allowField('nav.edit') }

/** Entities a menu item may link to (page-like, routable). Technologies and offers have no route, so they are not linkable. */
const NAV_TARGETS = ['service_category', 'service', 'industry', 'case_study', 'article', 'page'] as const

const idOf = (v: unknown): string | null => {
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && v !== null && 'id' in v) return idOf(v.id)
  return null
}
const targetOf = (v: unknown): { relationTo: string; id: string } | null => {
  if (typeof v !== 'object' || v === null) return null
  const t = v as { relationTo?: unknown; value?: unknown }
  const id = idOf(t.value)
  return typeof t.relationTo === 'string' && id ? { relationTo: t.relationTo, id } : null
}

/** Server-side tree rules the browser cannot be trusted with: item shape, parent chain (cycle, depth) and duplicate sibling targets. */
const validateTree: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const d: Record<string, unknown> = { ...(data ?? {}) }
  const o = (originalDoc ?? {}) as Record<string, unknown>
  const pick = (k: string) => (k in d ? d[k] : o[k])
  const self = idOf(o['id'])
  const target = targetOf(pick('target'))
  const parentId = idOf(pick('parent'))
  const str = (k: string) => {
    const v = pick(k)
    return typeof v === 'string' ? v : ''
  }
  const location = str('location')
  const issues = navItemIssues({
    location,
    parentId,
    label: str('label'),
    targetType: pick('targetType') as NavTargetType,
    targetKey: target ? `${target.relationTo}:${target.id}` : null,
    externalUrl: (pick('externalUrl') as string | null | undefined) ?? null,
    autoSource: (pick('autoSource') as string | null | undefined) ?? null,
    visibleFrom: (pick('visibleFrom') as string | null | undefined) ?? null,
    visibleUntil: (pick('visibleUntil') as string | null | undefined) ?? null,
  })
  // Parent chain: walk up from the proposed parent. Reaching this item is a cycle; a chain longer than the limit is too deep.
  let depth = 1
  let cur = parentId
  const seen = new Set<string>()
  while (cur) {
    if (cur === self) {
      issues.push('An item cannot be placed under itself or one of its own children.')
      break
    }
    if (seen.has(cur)) break // pre-existing loop elsewhere: not this item's doing
    seen.add(cur)
    depth++
    const parent = (await req.payload
      .findByID({ collection: 'nav_item', id: cur, depth: 0, req, overrideAccess: true, disableErrors: true })
      .catch(() => null)) as { parent?: unknown; location?: unknown } | null
    if (!parent) {
      issues.push('The parent item does not exist.')
      break
    }
    if (cur === parentId && String(parent.location) !== location)
      issues.push('A child belongs to the same menu as its parent.')
    cur = idOf(parent.parent)
  }
  if (depth > NAV_MAX_DEPTH) issues.push(`Menus are at most ${String(NAV_MAX_DEPTH)} levels deep.`)
  if (target) {
    const dup = await req.payload.find({
      collection: 'nav_item',
      where: {
        and: [
          { location: { equals: location } },
          parentId ? { parent: { equals: parentId } } : { parent: { exists: false } },
          { 'target.value': { equals: target.id } },
          { 'target.relationTo': { equals: target.relationTo } },
          ...(self ? [{ id: { not_equals: self } }] : []),
        ],
      },
      depth: 0,
      limit: 1,
      req,
      overrideAccess: true,
    })
    if (dup.totalDocs > 0) issues.push('A sibling in this menu already links to that page.')
  }
  if (issues.length > 0) throw new Error(issues.join(' '))
  return d
}

/**
 * `cms.nav_item` (NVG-01). One flat collection; `parent` makes the tree, `position` orders siblings. Menu items
 * reference entities (never URLs), resolved to canonical routes at snapshot time (invariant 5). Editors (`nav.edit`)
 * change the draft menu; publishing navigation is `publish.global` (PUB-02). Deleting a menu item is a draft edit, not
 * entity deletion, so it needs `nav.edit` rather than `delete.referenced`.
 */
export const NavItem: CollectionConfig = {
  slug: 'nav_item',
  labels: { singular: 'Menu item', plural: 'Menu items' },
  admin: { useAsTitle: 'label', defaultColumns: ['label', 'location', 'targetType', 'enabled'] },
  access: {
    read: allow('read.content'),
    create: allow('nav.edit'),
    update: allow('nav.edit'),
    delete: allow('nav.edit'),
  },
  hooks: { ...auditHooks, beforeValidate: [validateTree] },
  fields: [
    { name: 'location', type: 'select', required: true, options: [...NAV_LOCATIONS], access: navWrites },
    { name: 'parent', type: 'relationship', relationTo: 'nav_item', access: navWrites },
    { name: 'label', type: 'text', required: true, maxLength: NAV_LABEL_MAX, access: navWrites },
    { name: 'targetType', type: 'select', required: true, options: [...NAV_TARGET_TYPES], access: navWrites },
    { name: 'target', type: 'relationship', relationTo: [...NAV_TARGETS], access: navWrites },
    { name: 'externalUrl', type: 'text', maxLength: 2000, access: navWrites },
    {
      name: 'position',
      type: 'number',
      required: true,
      defaultValue: 0,
      validate: (v: unknown) =>
        (typeof v === 'number' && Number.isInteger(v) && v >= 0) || 'Whole number, zero or more.',
      access: navWrites,
    },
    { name: 'enabled', type: 'checkbox', defaultValue: true, access: navWrites },
    { name: 'visibleFrom', type: 'date', access: navWrites },
    { name: 'visibleUntil', type: 'date', access: navWrites },
    {
      name: 'autoSource',
      type: 'select',
      options: [...NAV_AUTO_SOURCES],
      admin: { description: 'Group only: proposes published items of this kind for the editor to curate (NAV-04).' },
      access: navWrites,
    },
  ],
}
