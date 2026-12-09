// Section registry: Zod schema, variants, limits, migrations per section type (SCT-01). PURE: no I/O, no React.
export { defineSection } from './define'
export type { SectionDefinition } from './define'
export { ANCHOR, sectionInstanceSchema } from './instance'
export type { SectionInstance } from './instance'
export { createRegistry, renderableSections } from './registry'
export type { SectionIssue, SectionRegistry } from './registry'
export { SECTIONS } from './sections'
