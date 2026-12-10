import { z } from 'zod'

/**
 * Approved narrative (doc 05 "Rich-text allowlist"), WITHOUT a sanitiser dependency: the editor never stores HTML. A rich text is a
 * list of blocks of a closed set of kinds (paragraph, h2-h4, bullet/numbered list, quote) whose text may use a tiny inline markup:
 * `**bold**`, `*italic*`, `` `code` `` and `[label](ref:ENTITY_ID)` for links. `parseInline` turns that into allowlisted nodes,
 * so anything else (raw URLs as link targets, HTML, images) is simply not representable. H1 does not exist. PURE.
 * Tables and figures are not offered yet (they need an accessible table model and media delivery).
 * PROPOSED default: replaces the "sanitiser dependency" idea; the renderer must build elements from these nodes, never from HTML.
 */
export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'bold' | 'italic' | 'code'; text: string }
  | { type: 'link'; text: string; ref: string }

const TOKEN = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(ref:([A-Za-z0-9_-]{1,64})\)/g
/** A markdown-style link whose target is not an entity reference: refused, never rendered as a URL (invariant 5). */
const FOREIGN_LINK = /\]\((?!ref:)/

export function parseInline(src: string): { nodes: InlineNode[]; error?: string } {
  if (FOREIGN_LINK.test(src))
    return { nodes: [], error: 'Links must point to an entity: [text](ref:ID). Typed URLs are not allowed.' }
  const nodes: InlineNode[] = []
  let at = 0
  for (const m of src.matchAll(TOKEN)) {
    if (m.index > at) nodes.push({ type: 'text', text: src.slice(at, m.index) })
    if (m[1] !== undefined) nodes.push({ type: 'bold', text: m[1] })
    else if (m[2] !== undefined) nodes.push({ type: 'italic', text: m[2] })
    else if (m[3] !== undefined) nodes.push({ type: 'code', text: m[3] })
    else nodes.push({ type: 'link', text: m[4] ?? '', ref: m[5] ?? '' })
    at = m.index + m[0].length
  }
  if (at < src.length) nodes.push({ type: 'text', text: src.slice(at) })
  return { nodes }
}

export const BLOCK_KINDS = [
  'paragraph',
  'heading2',
  'heading3',
  'heading4',
  'bullet_list',
  'numbered_list',
  'quote',
] as const

/** One block. Lists take one item per line. */
const richBlock = z
  .object({ kind: z.enum(BLOCK_KINDS), text: z.string().trim().min(1).max(2000) })
  .superRefine((b, ctx) => {
    for (const line of b.kind.endsWith('_list') ? b.text.split('\n') : [b.text]) {
      const r = parseInline(line)
      if (r.error) ctx.addIssue({ code: 'custom', path: ['text'], message: r.error })
    }
  })

export const richBlocks = (max: number) => z.array(richBlock).min(1).max(max)

/** Entity ids linked from a list of blocks (for `references`). */
export function richRefs(blocks: readonly { kind: string; text: string }[]): string[] {
  return [
    ...new Set(
      blocks.flatMap((b) =>
        (b.kind.endsWith('_list') ? b.text.split('\n') : [b.text]).flatMap((l) =>
          parseInline(l).nodes.flatMap((n) => (n.type === 'link' ? [n.ref] : [])),
        ),
      ),
    ),
  ]
}
