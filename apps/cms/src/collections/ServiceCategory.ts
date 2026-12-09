import { definePageCollection } from './definePageCollection'
import { editorWrites } from '../fields/editorWrites'

/** `cms.service_category` (MOD-02). Landing pages exist only where approved search intent exists, hence `hasLandingPage` defaults to false. */
export const ServiceCategory = definePageCollection({
  slug: 'service_category',
  templateKeys: ['service-category'],
  labels: { singular: 'Service category', plural: 'Service categories' },
  fields: [
    { name: 'displayOrder', type: 'number', required: true, defaultValue: 0, access: editorWrites },
    { name: 'hasLandingPage', type: 'checkbox', defaultValue: false, access: editorWrites },
    { name: 'businessObjective', type: 'text', maxLength: 500, access: editorWrites },
  ],
})
