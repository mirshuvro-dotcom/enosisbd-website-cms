'use client'
import { useFormFields } from '@payloadcms/ui'
import { humanize } from '@enosis/sections'
import styles from './composer.module.css'
import { statusLabel } from './status'

const asText = (v: unknown): string => (typeof v === 'string' ? v : '')

/**
 * Four separate questions people confuse, answered side by side so they are never mistaken for one switch:
 * is the page live, is it indexed by search engines, is it in the menus, and which sections are hidden on it.
 * Read-only: each answer links to where it is changed (publishing, SEO tab, Navigation menus, Page sections tab).
 */
export function VisibilitySummary() {
  const status = useFormFields(([f]) => asText(f['workflowStatus']?.value))
  const index = useFormFields(([f]) => asText(f['seo.indexPolicy']?.value))
  const hidden = useFormFields(([f]) => {
    const rows = f['sections']?.rows?.length ?? 0
    const off: string[] = []
    for (let i = 0; i < rows; i++)
      if (f[`sections.${String(i)}.enabled`]?.value === false)
        off.push(humanize(asText(f[`sections.${String(i)}.blockType`]?.value) || 'section'))
    return { rows, off }
  })
  const live = status === 'published' || status === 'scheduled'
  return (
    <section className={styles['visibility']} aria-label="Visibility">
      <dl>
        <div>
          <dt>On the website</dt>
          <dd>{live ? statusLabel(status) : `Not public yet (${statusLabel(status || 'draft')})`}</dd>
        </div>
        <div>
          <dt>Search engines</dt>
          <dd>{index === 'noindex' ? 'Hidden (noindex)' : 'Can be indexed'}</dd>
        </div>
        <div>
          <dt>Menus</dt>
          <dd>
            Set in <a href="/admin/collections/nav_item">Navigation menus</a>. Separate from the two above.
          </dd>
        </div>
        <div>
          <dt>Sections</dt>
          <dd>
            {hidden.rows === 0
              ? 'No sections yet'
              : hidden.off.length === 0
                ? `All ${String(hidden.rows)} shown`
                : `${String(hidden.off.length)} of ${String(hidden.rows)} hidden: ${hidden.off.join(', ')}`}
          </dd>
        </div>
      </dl>
    </section>
  )
}
