import { z } from 'zod'
import { defineSection } from '../../define'
import { text } from '../../fields'
import { richBlocks, richRefs } from '../../richtext'

/**
 * doc 05 §2 `legal_text`: Policy text as allowlisted blocks (see richtext.ts: no HTML is ever stored, links are entity references).
 * 1-60 blocks. PROPOSED: a version label and an ISO effective date are required (a policy must say which text applies from when).
 */
export const legalText = defineSection({
  type: 'legal_text',
  schemaVersion: 1,
  label: 'Policy',
  references: (p) => richRefs((p as { blocks: { kind: string; text: string }[] }).blocks),
  variants: ['prose'],
  schema: z.object({ version: text(20), effectiveDate: z.iso.date(), blocks: richBlocks(60) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { version: '1.0', effectiveDate: '2026-01-01', blocks: [{ kind: 'paragraph', text: 'One paragraph.' }] },
    typical: {
      version: '1.0',
      effectiveDate: '2026-01-01',
      blocks: [
        { kind: 'heading2', text: 'A heading' },
        { kind: 'paragraph', text: 'Text with **bold**, *italic*, `code` and a [link](ref:e1).' },
        { kind: 'bullet_list', text: 'First\nSecond\nThird' },
        { kind: 'quote', text: 'A quotation.' },
      ],
    },
    max: {
      version: '1.0',
      effectiveDate: '2026-01-01',
      blocks: Array.from({ length: 60 }, () => ({ kind: 'paragraph' as const, text: 'p'.repeat(2000) })),
    },
    longText: {
      version: '1.0',
      effectiveDate: '2026-01-01',
      blocks: [
        { kind: 'heading3', text: 'A long heading that has to wrap on a narrow screen without breaking the layout' },
        {
          kind: 'numbered_list',
          text: Array.from(
            { length: 8 },
            (_, i) => `Step ${String(i + 1)} with a fairly long explanation that wraps`,
          ).join('\n'),
        },
      ],
    },
  },
})
