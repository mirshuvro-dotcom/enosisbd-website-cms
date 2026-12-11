import type { DefaultServerCellComponentProps } from 'payload'
import { statusLabel } from './status'

/** List-view cell: the workflow status as a coloured chip with its word (colour is never the only signal). */
export function StatusCell({ cellData }: DefaultServerCellComponentProps) {
  const status = typeof cellData === 'string' ? cellData : 'draft'
  return (
    <span className="enosis-status" data-status={status}>
      {statusLabel(status)}
    </span>
  )
}
