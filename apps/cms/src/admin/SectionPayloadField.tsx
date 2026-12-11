'use client'
import { useField } from '@payloadcms/ui'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { blankValue, checkValue, prune } from '@enosis/sections'
import type { FormNode, GroupNode, ListNode, TextNode } from '@enosis/sections'
import styles from './composer.module.css'
import { toggleMark, type Mark } from './markup'

type Json = Record<string, unknown>
const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)
const cx = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(' ')

/**
 * Edit one section's content as a form generated from the section type's own schema (SCT-05). The stored value is the same JSON
 * the registry validates; the server remains the authority, hints here are only live help. Every control is a native element
 * (keyboard and screen-reader friendly); list rows have Move up / Move down / Remove buttons, so reordering never needs a mouse.
 */
export function SectionPayloadField(props: { path: string; model: GroupNode; type: string; readOnly?: boolean }) {
  const { value, setValue, errorMessage, showError } = useField<unknown>({ path: props.path })
  const current = isObj(value) ? value : {}
  const issues = checkValue(props.model, current)
  const change = (next: unknown) => {
    setValue(prune(props.model, next))
  }
  return (
    <div className={styles['root']} data-testid={`payload-${props.path}`}>
      <Group node={props.model} value={current} onChange={change} readOnly={props.readOnly === true} nested={false} />
      <ul className={styles['issues']} aria-label="Content checks">
        {issues.length === 0 ? (
          <li className={cx(styles['issue'], styles['ok'])}>Content checks pass</li>
        ) : (
          issues.map((i) => (
            <li key={`${i.path}:${i.message}`} className={styles['issue']}>
              {i.path}: {i.message}
            </li>
          ))
        )}
      </ul>
      {showError && errorMessage ? (
        <p className={styles['hint']} role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}

interface NodeProps<N extends FormNode> {
  node: N
  /** A list item: the row header already names it, so a group draws no second frame and legend. */
  bare?: boolean
  value: unknown
  onChange: (v: unknown) => void
  readOnly: boolean
}

function Node(p: NodeProps<FormNode>): ReactNode {
  switch (p.node.kind) {
    case 'text':
      return <Text {...p} node={p.node} />
    case 'list':
      return <List {...p} node={p.node} />
    case 'group':
      return <Group {...p} node={p.node} nested={p.bare !== true} />
    case 'number':
      return (
        <Labelled node={p.node}>
          {(id) => (
            <input
              id={id}
              className={styles['input']}
              type="number"
              min={p.node.kind === 'number' ? p.node.min : undefined}
              max={p.node.kind === 'number' ? p.node.max : undefined}
              value={typeof p.value === 'number' ? p.value : ''}
              disabled={p.readOnly}
              onChange={(e) => {
                p.onChange(e.target.value === '' ? undefined : Number(e.target.value))
              }}
            />
          )}
        </Labelled>
      )
    case 'boolean':
      return (
        <Labelled node={p.node}>
          {(id) => (
            <input
              id={id}
              type="checkbox"
              checked={p.value === true}
              disabled={p.readOnly}
              onChange={(e) => {
                p.onChange(e.target.checked)
              }}
            />
          )}
        </Labelled>
      )
    case 'enum': {
      const n = p.node
      return (
        <Labelled node={n}>
          {(id) => (
            <select
              id={id}
              className={styles['input']}
              value={typeof p.value === 'string' ? p.value : ''}
              disabled={p.readOnly}
              onChange={(e) => {
                p.onChange(e.target.value)
              }}
            >
              {!n.required ? <option value="">None</option> : null}
              {n.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
        </Labelled>
      )
    }
  }
}

function Labelled(props: { node: FormNode; children: (id: string) => ReactNode; hint?: string }) {
  const id = useId()
  return (
    <div className={styles['field']}>
      <label className={styles['label']} htmlFor={id}>
        {props.node.label}
        {props.node.required ? (
          <>
            {' '}
            <span className={styles['req']} aria-hidden="true">
              *
            </span>
            <span className={styles['sr']}> (required)</span>
          </>
        ) : null}
      </label>
      {props.children(id)}
      {props.hint ? <p className={styles['hint']}>{props.hint}</p> : null}
    </div>
  )
}

/**
 * Picks the entity a reference points at by name instead of by typing an id. The stored value stays the entity id; a stored id
 * that is no longer in the list is kept and shown as unknown, never silently dropped.
 */
/** The page-like collections a link may lead to (slugs of `definePageCollection`s that have routes). */
const LINKABLE = ['page', 'service', 'service_category', 'industry', 'case_study', 'article'] as const

/** Reference targets that are pages (the link is resolved to a route); the others are content copied in at publish. */
const PAGE_TARGETS: ReadonlySet<string> = new Set(['service', 'industry', 'article', 'case_study', 'linkable'])

function RefPicker(p: NodeProps<TextNode> & { target: NonNullable<TextNode['refTarget']> }) {
  const value = typeof p.value === 'string' ? p.value : ''
  const [options, setOptions] = useState<{ id: string; label: string }[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let alive = true
    const slugs: readonly string[] =
      p.target === 'linkable' ? LINKABLE : p.target === 'case_result' ? ['case_study'] : [p.target]
    Promise.all(
      slugs.map((slug) =>
        fetch(
          `/api/${slug}?limit=200&depth=0&sort=${
            p.target === 'testimonial'
              ? 'attribution'
              : p.target === 'author' || p.target === 'service_offer'
                ? 'name'
                : p.target === 'media'
                  ? 'filename'
                  : 'internalName'
          }&draft=true`,
          { credentials: 'include' },
        )
          .then((r) =>
            r.ok
              ? (r.json() as Promise<{
                  docs?: {
                    id: string
                    internalName?: string
                    attribution?: string
                    filename?: string
                    name?: string
                    title?: string
                    results?: { id: string; statement?: string }[]
                  }[]
                }>)
              : null,
          )
          .then((j) => ({ slug, docs: j?.docs ?? null })),
      ),
    )
      .then((all) => {
        if (!alive) return
        if (all.some((a) => a.docs === null)) setFailed(true)
        else
          setOptions(
            all.flatMap((a) =>
              (a.docs ?? [])
                .flatMap((d) =>
                  p.target === 'case_result'
                    ? (d.results ?? []).map((r) => ({
                        id: r.id,
                        label: `${d.internalName ?? d.id}: ${r.statement ?? r.id}`,
                      }))
                    : [d],
                )
                .map((d) => ({
                  id: d.id,
                  label: `${slugs.length > 1 ? `${a.slug.replace('_', ' ')}: ` : ''}${d.internalName ?? d.attribution ?? d.name ?? d.filename ?? d.title ?? d.id}`,
                })),
            ),
          )
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    return () => {
      alive = false
    }
  }, [p.target])
  const known = options?.some((o) => o.id === value) ?? false
  return (
    <Labelled
      node={p.node}
      hint={
        PAGE_TARGETS.has(p.target)
          ? 'Choose the entity this points at. It is resolved to its page when published.'
          : 'Choose the item to show. Its approved content is copied in when the page is published.'
      }
    >
      {(id) =>
        failed ? (
          <input
            id={id}
            type="text"
            className={styles['input']}
            value={value}
            disabled={p.readOnly}
            onChange={(e) => {
              p.onChange(e.target.value)
            }}
          />
        ) : (
          <select
            id={id}
            className={styles['input']}
            value={value}
            disabled={p.readOnly || options === null}
            onChange={(e) => {
              p.onChange(e.target.value)
            }}
          >
            <option value="">{options === null ? 'Loading…' : 'None'}</option>
            {value !== '' && options !== null && !known ? (
              <option value={value}>Unknown entity ({value})</option>
            ) : null}
            {options?.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        )
      }
    </Labelled>
  )
}

/**
 * Bold / italic / code for the narrative blocks (the only inline markup they accept; links go through the entity picker, so no
 * typed URLs). Works on the textarea's selection and keeps it, so the toolbar never needs to know the markup syntax by heart.
 */
function FormatToolbar(props: { target: string; value: string; onChange: (v: string) => void }) {
  const apply = (mark: Mark) => {
    const el = document.getElementById(props.target) as HTMLTextAreaElement | null
    if (!el) return
    const r = toggleMark(props.value, el.selectionStart, el.selectionEnd, mark)
    props.onChange(r.value)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(r.start, r.end)
    })
  }
  const BUTTONS: { mark: Mark; label: string; face: string }[] = [
    { mark: 'bold', label: 'Bold', face: 'B' },
    { mark: 'italic', label: 'Italic', face: 'I' },
    { mark: 'code', label: 'Code', face: '</>' },
  ]
  return (
    <div role="toolbar" aria-label="Text formatting" className={styles['toolbar']}>
      {BUTTONS.map((b) => (
        <button
          key={b.mark}
          type="button"
          className={styles['tool']}
          aria-label={b.label}
          title={b.label}
          onClick={() => {
            apply(b.mark)
          }}
        >
          <span data-mark={b.mark}>{b.face}</span>
        </button>
      ))}
      <span className={styles['toolHint']}>Select words, then format. Lists: one item per line.</span>
    </div>
  )
}

function Text(p: NodeProps<TextNode>) {
  if (p.node.refTarget) return <RefPicker {...p} target={p.node.refTarget} />
  const text = typeof p.value === 'string' ? p.value : ''
  const over = text.trim().length > p.node.max
  const common = {
    className: styles['input'],
    value: text,
    disabled: p.readOnly,
    'aria-invalid': over || (p.node.required && text.trim().length < Math.max(1, p.node.min) && text !== ''),
  }
  return (
    <Labelled
      node={p.node}
      hint={
        p.node.entityRef
          ? 'An id of another entity. It is resolved to its page when published; never type a URL.'
          : undefined
      }
    >
      {(id) => (
        <>
          {p.node.multiline ? (
            <>
              {p.node.key === 'text' && !p.readOnly ? (
                <FormatToolbar target={id} value={text} onChange={p.onChange} />
              ) : null}
              <textarea
                id={id}
                rows={p.node.key === 'text' ? 7 : 4}
                {...common}
                className={cx(styles['input'], styles['prose'])}
                onChange={(e) => {
                  p.onChange(e.target.value)
                }}
              />
            </>
          ) : (
            <input
              id={id}
              type="text"
              {...common}
              onChange={(e) => {
                p.onChange(e.target.value)
              }}
            />
          )}
          <span className={cx(styles['count'], over && styles['countOver'])} aria-live="polite">
            {text.trim().length} / {p.node.max}
          </span>
        </>
      )}
    </Labelled>
  )
}

function Group(p: NodeProps<GroupNode> & { nested: boolean }) {
  const obj = isObj(p.value) ? p.value : {}
  const optional = p.nested && !p.node.required
  const name = p.node.label.toLowerCase()
  // An optional group (e.g. a secondary action) is absent until added. Whether it is OPEN is UI state: the stored value drops a
  // blank group (prune), so a group just added would otherwise vanish before anything could be typed into it.
  const [open, setOpen] = useState(p.value !== undefined)
  if (optional && !open && p.value === undefined)
    return (
      <button
        type="button"
        className={cx(styles['btn'], styles['add'])}
        disabled={p.readOnly}
        onClick={() => {
          setOpen(true)
        }}
      >
        Add {name}
      </button>
    )
  return (
    <fieldset className={cx(styles['group'], p.nested && styles['nested'])}>
      {p.nested ? <legend className={styles['legend']}>{p.node.label}</legend> : null}
      {optional ? (
        <button
          type="button"
          className={styles['btn']}
          disabled={p.readOnly}
          onClick={() => {
            setOpen(false)
            p.onChange(undefined)
          }}
        >
          Remove {name}
        </button>
      ) : null}
      {p.node.fields.map((f) => (
        <Node
          key={f.key}
          node={f}
          value={obj[f.key]}
          readOnly={p.readOnly}
          onChange={(v) => {
            p.onChange({ ...obj, [f.key]: v })
          }}
        />
      ))}
    </fieldset>
  )
}

function List(p: NodeProps<ListNode>) {
  const items = Array.isArray(p.value) ? (p.value as unknown[]) : []
  const { minItems, maxItems } = p.node
  const set = (next: unknown[]) => {
    p.onChange(next)
  }
  const move = (from: number, to: number) => {
    const next = [...items]
    const [x] = next.splice(from, 1)
    next.splice(to, 0, x)
    set(next)
  }
  const singular = p.node.label.toLowerCase().replace(/s$/, '')
  return (
    <fieldset className={cx(styles['group'], styles['nested'])}>
      <legend className={styles['legend']}>
        {p.node.label}{' '}
        <span className={styles['hint']}>
          ({items.length} of {minItems === maxItems ? maxItems : `${String(minItems)}–${String(maxItems)}`})
        </span>
      </legend>
      <ol className={styles['items']}>
        {items.map((it, i) => (
          // Position is the identity of an item (it has no id); the list re-renders from the stored order.
          <li key={i} className={styles['item']}>
            <div className={styles['itemHead']}>
              <span className={styles['itemTitle']}>
                {p.node.label.replace(/s$/, '')} {i + 1}
              </span>
              <span className={styles['tools']}>
                <button
                  type="button"
                  className={styles['btn']}
                  disabled={p.readOnly || i === 0}
                  aria-label={`Move up, ${singular} ${String(i + 1)}`}
                  onClick={() => {
                    move(i, i - 1)
                  }}
                >
                  Move up
                </button>
                <button
                  type="button"
                  className={styles['btn']}
                  disabled={p.readOnly || i === items.length - 1}
                  aria-label={`Move down, ${singular} ${String(i + 1)}`}
                  onClick={() => {
                    move(i, i + 1)
                  }}
                >
                  Move down
                </button>
                <button
                  type="button"
                  className={styles['btn']}
                  disabled={p.readOnly || items.length <= minItems}
                  aria-label={`Remove ${singular} ${String(i + 1)}`}
                  onClick={() => {
                    set(items.filter((_, j) => j !== i))
                  }}
                >
                  Remove
                </button>
              </span>
            </div>
            <Node
              node={{ ...p.node.item, label: `${p.node.label.replace(/s$/, '')} ${String(i + 1)}` }}
              value={it}
              readOnly={p.readOnly}
              bare
              onChange={(v) => {
                set(items.map((x, j) => (j === i ? v : x)))
              }}
            />
          </li>
        ))}
      </ol>
      <button
        type="button"
        className={cx(styles['btn'], styles['add'])}
        disabled={p.readOnly || items.length >= maxItems}
        onClick={() => {
          set([...items, blankValue(p.node.item)])
        }}
      >
        Add {singular}
      </button>
      {items.length >= maxItems ? <p className={styles['hint']}>Most {String(maxItems)} reached.</p> : null}
    </fieldset>
  )
}
