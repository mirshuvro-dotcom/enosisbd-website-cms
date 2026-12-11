/** Inline markup the rich-text blocks accept (packages/sections/src/richtext.ts): **bold**, *italic*, `code`. PURE. */
export type Mark = 'bold' | 'italic' | 'code'
const WRAP: Record<Mark, string> = { bold: '**', italic: '*', code: '`' }

interface Edit {
  value: string
  start: number
  end: number
}

/**
 * Wraps the selection in the mark, or removes it when the selection is already wrapped (a second click undoes the first).
 * With no selection it inserts an empty pair and puts the caret between them. Never touches text outside the selection.
 */
export function toggleMark(value: string, start: number, end: number, mark: Mark): Edit {
  const w = WRAP[mark]
  const selected = value.slice(start, end)
  const before = value.slice(0, start)
  const after = value.slice(end)
  if (
    before.endsWith(w) &&
    after.startsWith(w) &&
    selected.length > 0 &&
    !(mark === 'italic' && before.endsWith('**') && after.startsWith('**'))
  )
    return {
      value: before.slice(0, -w.length) + selected + after.slice(w.length),
      start: start - w.length,
      end: end - w.length,
    }
  if (
    selected.startsWith(w) &&
    selected.endsWith(w) &&
    selected.length >= w.length * 2 + 1 &&
    !(mark === 'italic' && selected.startsWith('**'))
  )
    return { value: before + selected.slice(w.length, -w.length) + after, start, end: end - w.length * 2 }
  return { value: `${before}${w}${selected}${w}${after}`, start: start + w.length, end: end + w.length }
}
