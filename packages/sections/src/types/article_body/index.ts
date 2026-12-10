import { z } from 'zod'
import { defineSection } from '../../define'
import { richBlocks, richRefs } from '../../richtext'

/**
 * doc 05 §2 `article_body`: Article body as allowlisted blocks (see richtext.ts: no HTML is ever stored, links are entity references).
 * 1-80 blocks.
 */
export const articleBody = defineSection({
  type: 'article_body',
  schemaVersion: 1,
  label: 'Article',
  references: (p) => richRefs((p as { blocks: { kind: string; text: string }[] }).blocks),
  variants: ['prose'],
  schema: z.object({ blocks: richBlocks(80) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { blocks: [{ kind: 'paragraph', text: 'One paragraph.' }] },
    typical: {
      blocks: [
        { kind: 'heading2', text: 'A heading' },
        { kind: 'paragraph', text: 'Text with **bold**, *italic*, `code` and a [link](ref:e1).' },
        { kind: 'bullet_list', text: 'First\nSecond\nThird' },
        { kind: 'quote', text: 'A quotation.' },
      ],
    },
    max: { blocks: Array.from({ length: 80 }, () => ({ kind: 'paragraph' as const, text: 'p'.repeat(2000) })) },
    longText: {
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
