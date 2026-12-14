import type { CollectionConfig, Field } from 'payload'
import { describe, expect, it } from 'vitest'
import { Service } from '../../src/collections/Service'
import { ServiceCategory } from '../../src/collections/ServiceCategory'
import { ServiceOffer } from '../../src/collections/ServiceOffer'
import { collections } from '../../src/collections'
import { declaredFields } from '../../src/collections/definePageCollection'

const own = (c: CollectionConfig, skipBase = 0): string[] =>
  declaredFields(c)
    .slice(skipBase)
    .flatMap((f: Field) =>
      'name' in f && f.name !== 'sections'
        ? [`${f.name}:${f.type}${'required' in f && f.required === true ? '*' : ''}`]
        : [],
    )
const baseCount = declaredFields(ServiceCategory).length - 4 // minus 3 own fields and the generated `sections` field

describe('MOD-02 collection schemas', () => {
  it('service category: identity fields only', () => {
    expect(own(ServiceCategory, baseCount)).toEqual([
      'displayOrder:number*',
      'hasLandingPage:checkbox',
      'businessObjective:text',
    ])
  })
  it('service: category, variant and reference fields', () => {
    expect(own(Service, baseCount)).toEqual([
      'category:relationship*',
      'variant:select*',
      'displayOrder:number*',
      'primaryKeyword:text',
      'usMonthlySv:number',
      'launchTier:select',
      'industryLinks:array',
      'technologyLinks:array',
      'proofRequired:checkbox',
    ])
    expect(Service.hooks?.beforeValidate?.map((hook) => hook.name)).toEqual([
      'keepProtectedOnRestore',
      'deriveTemplateKey',
      'addNewPageOutline',
    ])
  })
  it('service offer: parent, name and flags, no page identity', () => {
    expect(own(ServiceOffer)).toEqual([
      'parentService:relationship*',
      'name:text*',
      'summary:textarea',
      'engagementNote:text',
      'displayOrder:number*',
      'enabled:checkbox*',
      'sourceId:text',
    ])
  })
  it('all three are registered and audited', () => {
    for (const c of [ServiceCategory, Service, ServiceOffer]) {
      expect(collections).toContain(c)
      expect(c.hooks?.afterChange?.length).toBeGreaterThan(0)
    }
  })
})
