'use client'
import { useRowLabel } from '@payloadcms/ui'
import { checkValue } from '@enosis/sections'
import type { GroupNode } from '@enosis/sections'
import styles from './composer.module.css'

const cx = (...c: (string | undefined)[]): string => c.filter(Boolean).join(' ')

interface Row {
  variant?: unknown
  enabled?: unknown
  visibleFrom?: unknown
  visibleUntil?: unknown
  sharedBlock?: unknown
  anchor?: unknown
  payload?: unknown
}

const when = (v: unknown): string | null => {
  if (typeof v !== 'string' || v === '') return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10)
}

/**
 * The collapsed header of a section row (SCT-05): position, type, variant and the state an editor must see without opening it
 * (hidden, scheduled, shared, content issues). Nothing here changes data.
 */
export function SectionRowLabel(props: { type: string; label: string; model: GroupNode }) {
  const { data, rowNumber } = useRowLabel<Row>()
  const from = when(data.visibleFrom)
  const until = when(data.visibleUntil)
  const shared = data.sharedBlock !== undefined && data.sharedBlock !== null && data.sharedBlock !== ''
  const issues = shared ? 0 : checkValue(props.model, data.payload ?? {}).length
  const hidden = data.enabled === false
  return (
    <span className={styles['rowLabel']}>
      <span className={styles['rowType']}>
        {String((rowNumber ?? 0) + 1)}. {props.label}
      </span>
      {typeof data.variant === 'string' ? <span className={styles['chip']}>{data.variant}</span> : null}
      {hidden ? <span className={cx(styles['chip'], styles['chipWarn'])}>Hidden</span> : null}
      {from || until ? (
        <span className={styles['chip']}>
          Scheduled {from ?? 'now'} → {until ?? 'open'}
        </span>
      ) : null}
      {shared ? <span className={styles['chip']}>Shared block</span> : null}
      {typeof data.anchor === 'string' && data.anchor !== '' ? (
        <span className={styles['chip']}>#{data.anchor}</span>
      ) : null}
      {issues > 0 ? (
        <span className={cx(styles['chip'], styles['chipBad'])}>
          {String(issues)} {issues === 1 ? 'issue' : 'issues'}
        </span>
      ) : null}
    </span>
  )
}
