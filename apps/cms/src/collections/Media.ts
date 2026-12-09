import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import type { CollectionBeforeOperationHook, CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import sharp from 'sharp'
import {
  MEDIA_MAX_PIXELS,
  MEDIA_MIME,
  USAGE_RIGHTS,
  checkUpload,
  mediaMetadataIssues,
  type MediaKind,
} from '@enosis/content-rules'
import { allow, serverOnly } from '../access/payload'
import { auditHooks } from '../audit/hooks'
import { editorWrites } from '../fields/editorWrites'

/**
 * `media` (MED-01). Every upload passes the pure rules in `content-rules/media-rules.ts` (magic-byte sniff, declared type and
 * extension must match the bytes, size caps, no active PDF content, derived stored name) and the pixel-count guard BEFORE
 * anything is stored; an optional antivirus port can refuse it too. Rights and an owner are required; alt text is required
 * unless the image is decorative. Originals are private: reads need `read.content` (no anonymous static route). Public
 * delivery of the AVIF/WebP derivatives is the CDN/S3 step (pending an approved storage adapter and D-06).
 */
export interface MediaScanner {
  (bytes: Uint8Array, info: { filename: string; mime: string }): Promise<{ clean: boolean; reason?: string }>
}

/** Derivative widths for responsive images (proposed; design lead may adjust with the image rules in doc 07). */
export const MEDIA_SIZES = [480, 960, 1600] as const

const REJECT = (message: string): never => {
  throw new Error(message)
}

/** Rename the stored file to the safe, derived name before Payload writes it. */
// eslint-disable-next-line @typescript-eslint/no-deprecated -- the `operation` union option is only deprecated for v4
const renameUpload: CollectionBeforeOperationHook = ({ args, operation }) => {
  if ((operation === 'create' || operation === 'update') && args.req.file) {
    const f = args.req.file
    const r = checkUpload({ filename: f.name, declaredMime: f.mimetype, bytes: f.data })
    if (!r.ok) return REJECT(r.issues.map((i) => i.message).join(' '))
    f.name = r.safeName
    f.mimetype = r.mime
  }
  return args
}

export function createMedia(opts: { scan?: MediaScanner; staticDir?: string } = {}): CollectionConfig {
  const validate: CollectionBeforeValidateHook = async ({ data, originalDoc, req, operation }) => {
    const d: Record<string, unknown> = { ...(data ?? {}) }
    const o = (originalDoc ?? {}) as Record<string, unknown>
    const file = req.file
    let kind = (d['kind'] ?? o['kind'] ?? null) as MediaKind | null
    if (file) {
      const r = checkUpload({ filename: file.name, declaredMime: file.mimetype, bytes: file.data })
      if (!r.ok) return REJECT(r.issues.map((i) => i.message).join(' '))
      kind = r.kind
      d['kind'] = r.kind
      d['sha256'] = createHash('sha256').update(file.data).digest('hex')
      if (r.kind !== 'pdf') {
        // Decompression-bomb guard: refuse absurd pixel counts before derivatives are generated.
        // Header-only read (no decode); the pixel count is checked here, before any derivative is generated.
        const meta = await sharp(file.data, { limitInputPixels: false })
          .metadata()
          .catch(() => null)
        if (!meta?.width || !meta.height) return REJECT('The image could not be read.')
        if (meta.width * meta.height > MEDIA_MAX_PIXELS) return REJECT('The image has too many pixels.')
      }
      if (opts.scan) {
        const s = await opts.scan(file.data, { filename: r.safeName, mime: r.mime })
        if (!s.clean) return REJECT(`The file was rejected by the virus scan${s.reason ? `: ${s.reason}` : '.'}`)
        d['scanStatus'] = 'clean'
      } else d['scanStatus'] = 'unscanned'
    } else if (operation === 'create') return REJECT('A file is required.')
    const pick = (k: string) => (k in d ? d[k] : o[k])
    const owner = pick('owner')
    const issues = mediaMetadataIssues({
      usageRights: pick('usageRights') as string | null,
      ownerId:
        typeof owner === 'object' && owner !== null
          ? String((owner as { id?: string | number }).id ?? '')
          : (owner as string | null),
      alt: pick('alt') as string | null,
      decorative: pick('decorative') as boolean | null,
      kind,
    })
    if (issues.length > 0) return REJECT(issues.join(' '))
    return d
  }

  return {
    slug: 'media',
    labels: { singular: 'Media file', plural: 'Media' },
    admin: { useAsTitle: 'filename', defaultColumns: ['filename', 'kind', 'usageRights', 'owner', 'scanStatus'] },
    access: {
      read: allow('read.content'), // originals are private
      create: allow('content.edit'),
      update: allow('content.edit'),
      delete: allow('delete.referenced'), // nobody: archive instead, like every referenced entity
    },
    upload: {
      staticDir: opts.staticDir ?? resolve(process.cwd(), 'storage/media'),
      mimeTypes: Object.values(MEDIA_MIME),
      // Originals keep their format; every width is produced as WebP and AVIF for the public site.
      imageSizes: MEDIA_SIZES.flatMap((w) =>
        (['webp', 'avif'] as const).map((format) => ({
          name: `w${String(w)}_${format}`,
          width: w,
          height: undefined,
          fit: 'inside' as const,
          withoutEnlargement: true,
          formatOptions: { format, options: { quality: format === 'avif' ? 55 : 75 } },
        })),
      ),
      adminThumbnail: 'w480_webp',
      crop: false,
      focalPoint: false,
    },
    hooks: { ...auditHooks, beforeOperation: [renameUpload], beforeValidate: [validate] },
    fields: [
      {
        name: 'kind',
        type: 'select',
        options: ['jpeg', 'png', 'webp', 'avif', 'pdf'],
        access: { create: serverOnly, update: serverOnly },
      },
      { name: 'sha256', type: 'text', access: { create: serverOnly, update: serverOnly }, admin: { readOnly: true } },
      {
        name: 'scanStatus',
        type: 'select',
        options: ['clean', 'unscanned'],
        defaultValue: 'unscanned',
        access: { create: serverOnly, update: serverOnly },
        admin: { description: 'Set by the server. "unscanned" until an antivirus scanner is configured.' },
      },
      { name: 'usageRights', type: 'select', required: true, options: [...USAGE_RIGHTS], access: editorWrites },
      {
        name: 'rightsNote',
        type: 'text',
        maxLength: 300,
        access: editorWrites,
        admin: { description: 'Licence, source or permission reference.' },
      },
      {
        name: 'owner',
        type: 'relationship',
        relationTo: 'users',
        required: true,
        defaultValue: ({ user }: { user?: { id?: string | number } }) => user?.id,
        access: editorWrites,
      },
      { name: 'alt', type: 'text', maxLength: 200, access: editorWrites },
      { name: 'decorative', type: 'checkbox', defaultValue: false, access: editorWrites },
      { name: 'caption', type: 'text', maxLength: 300, access: editorWrites },
      { name: 'transcript', type: 'textarea', maxLength: 5000, access: editorWrites },
    ],
  }
}

export const Media = createMedia()
