/**
 * Media upload rules (MED-01, Requirements §5 Media/§13). PURE and dependency-free: the bytes are sniffed by hand for the small
 * allowlist, the declared type must MATCH what the bytes are, and the stored name is derived, never the uploaded one. Antivirus
 * is the real malware control (a port in the CMS); the checks here are the cheap first line that rejects mislabelled, oversized
 * and obviously active files before anything is stored or processed.
 */
export const MEDIA_KINDS = ['jpeg', 'png', 'webp', 'avif', 'pdf'] as const
export type MediaKind = (typeof MEDIA_KINDS)[number]

export const MEDIA_MIME: Record<MediaKind, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  pdf: 'application/pdf',
}
const EXT: Record<MediaKind, string> = { jpeg: 'jpg', png: 'png', webp: 'webp', avif: 'avif', pdf: 'pdf' }
const EXT_ALIASES: Record<string, MediaKind> = {
  jpg: 'jpeg',
  jpeg: 'jpeg',
  png: 'png',
  webp: 'webp',
  avif: 'avif',
  pdf: 'pdf',
}

/** PROPOSED caps (no figure in the Requirements): 10 MB per image, 20 MB per PDF. SVG is refused until a sanitiser exists. */
export const MEDIA_MAX_BYTES: Record<MediaKind, number> = {
  jpeg: 10 * 1024 * 1024,
  png: 10 * 1024 * 1024,
  webp: 10 * 1024 * 1024,
  avif: 10 * 1024 * 1024,
  pdf: 20 * 1024 * 1024,
}
/** Decompression-bomb guard for raster images, applied by the caller once dimensions are known. */
export const MEDIA_MAX_PIXELS = 50_000_000

export const USAGE_RIGHTS = ['owned', 'licensed', 'stock', 'client_permitted', 'public_domain'] as const

const ascii = (b: Uint8Array, at: number, s: string): boolean => {
  for (let i = 0; i < s.length; i++) if (b[at + i] !== s.charCodeAt(i)) return false
  return true
}

/** What the bytes ARE, regardless of what the upload claims. `null` = not on the allowlist. */
export function sniffMedia(b: Uint8Array): MediaKind | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg'
  if (
    b.length >= 8 &&
    b[0] === 0x89 &&
    ascii(b, 1, 'PNG') &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  )
    return 'png'
  if (b.length >= 12 && ascii(b, 0, 'RIFF') && ascii(b, 8, 'WEBP')) return 'webp'
  if (b.length >= 16 && ascii(b, 4, 'ftyp')) {
    // major brand at 8, compatible brands from 16 up to the box size
    const size = ((b[0] ?? 0) << 24) | ((b[1] ?? 0) << 16) | ((b[2] ?? 0) << 8) | (b[3] ?? 0)
    const end = Math.min(b.length, size > 16 ? size : 32)
    for (let at = 8; at + 4 <= end; at += at === 8 ? 8 : 4)
      if (ascii(b, at, 'avif') || ascii(b, at, 'avis')) return 'avif'
    return null
  }
  if (b.length >= 5 && ascii(b, 0, '%PDF-')) return 'pdf'
  return null
}

/** Active-content markers in a PDF. A heuristic first line only (AV is the control); matches names that start a PDF action. */
const PDF_ACTIVE = ['/JavaScript', '/JS', '/Launch', '/EmbeddedFile', '/OpenAction', '/AA', '/RichMedia', '/XFA']
export function pdfActiveContent(b: Uint8Array): string | null {
  const text = Buffer.from(b).toString('latin1')
  for (const marker of PDF_ACTIVE) {
    let at = text.indexOf(marker)
    while (at !== -1) {
      const next = text.charAt(at + marker.length)
      // `/JS` must not match `/JSomething` that is a different name; a PDF name ends at whitespace or a delimiter
      if (next === '' || /[\s/<>[\](){}%]/.test(next)) return marker
      at = text.indexOf(marker, at + 1)
    }
  }
  return null
}

export interface MediaUpload {
  filename: string
  declaredMime: string
  bytes: Uint8Array
}
export interface MediaIssue {
  code: 'empty' | 'type_not_allowed' | 'mime_mismatch' | 'extension_mismatch' | 'too_large' | 'active_content'
  message: string
}

/** Validate an upload. Returns the sniffed kind and the safe stored name, or the reasons it is refused. */
export function checkUpload(
  u: MediaUpload,
): { ok: true; kind: MediaKind; safeName: string; mime: string } | { ok: false; issues: MediaIssue[] } {
  const issues: MediaIssue[] = []
  if (u.bytes.length === 0) return { ok: false, issues: [{ code: 'empty', message: 'The file is empty.' }] }
  const kind = sniffMedia(u.bytes)
  if (!kind)
    return {
      ok: false,
      issues: [{ code: 'type_not_allowed', message: 'Only JPEG, PNG, WebP, AVIF and PDF files are accepted.' }],
    }
  if (u.declaredMime.toLowerCase() !== MEDIA_MIME[kind])
    issues.push({
      code: 'mime_mismatch',
      message: `The file is ${MEDIA_MIME[kind]} but was sent as ${u.declaredMime || 'unknown'}.`,
    })
  const ext = /\.([A-Za-z0-9]{1,8})$/.exec(u.filename)?.[1]?.toLowerCase()
  if (!ext || EXT_ALIASES[ext] !== kind)
    issues.push({ code: 'extension_mismatch', message: `The file name must end in .${EXT[kind]}.` })
  if (u.bytes.length > MEDIA_MAX_BYTES[kind])
    issues.push({ code: 'too_large', message: `The file is over ${String(MEDIA_MAX_BYTES[kind] / 1024 / 1024)} MB.` })
  if (kind === 'pdf') {
    const active = pdfActiveContent(u.bytes)
    if (active)
      issues.push({ code: 'active_content', message: `PDFs with active content (${active}) are not accepted.` })
  }
  return issues.length > 0
    ? { ok: false, issues }
    : { ok: true, kind, safeName: safeFilename(u.filename, kind), mime: MEDIA_MIME[kind] }
}

/** Stored name: lowercase `[a-z0-9-]` stem (≤60) + the extension of the SNIFFED type. Path parts, dots and odd characters are dropped. */
export function safeFilename(original: string, kind: MediaKind): string {
  const base = original.split(/[\\/]/).pop() ?? ''
  const stem = base
    .replace(/\.[^.]*$/, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '')
  return `${stem || 'file'}.${EXT[kind]}`
}

export interface MediaMetaLike {
  usageRights?: string | null
  ownerId?: string | null
  alt?: string | null
  decorative?: boolean | null
  kind?: MediaKind | null
}
/** Catalogue rules: rights and an owner are required; an image needs alt text unless it is decorative (and then has none). */
export function mediaMetadataIssues(m: MediaMetaLike): string[] {
  const out: string[] = []
  if (!m.usageRights || !(USAGE_RIGHTS as readonly string[]).includes(m.usageRights))
    out.push('Choose the usage rights.')
  if (!m.ownerId) out.push('Choose an owner for this file.')
  if (m.kind !== 'pdf') {
    const alt = (m.alt ?? '').trim()
    if (m.decorative && alt !== '') out.push('A decorative image has no alt text.')
    if (!m.decorative && alt === '') out.push('Add alt text, or mark the image decorative.')
    if (alt.length > 200) out.push('Alt text is at most 200 characters.')
  }
  return out
}
