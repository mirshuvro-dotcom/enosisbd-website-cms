import { describe, expect, it } from 'vitest'
import { MEDIA_MAX_BYTES, checkUpload, mediaMetadataIssues, pdfActiveContent, safeFilename, sniffMedia } from '../src'

const bytes = (...n: number[]) => new Uint8Array(n)
const asc = (s: string) => Array.from(s, (c) => c.charCodeAt(0))
const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0x10, ...asc('JFIF'))
const PNG = bytes(0x89, ...asc('PNG'), 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0)
const WEBP = bytes(...asc('RIFF'), 1, 0, 0, 0, ...asc('WEBP'), ...asc('VP8 '))
const AVIF = bytes(0, 0, 0, 0x14, ...asc('ftyp'), ...asc('avif'), 0, 0, 0, 0, ...asc('avif'), ...asc('mif1'))
const HEIC = bytes(0, 0, 0, 0x14, ...asc('ftyp'), ...asc('heic'), 0, 0, 0, 0, ...asc('mif1'), ...asc('heic'))
const pdf = (body = '') => bytes(...asc(`%PDF-1.7\n${body}\n%%EOF`))
const up = (filename: string, declaredMime: string, b: Uint8Array) => checkUpload({ filename, declaredMime, bytes: b })

describe('sniffMedia', () => {
  it('recognises the allowlist by magic bytes', () => {
    expect([JPEG, PNG, WEBP, AVIF, pdf()].map(sniffMedia)).toEqual(['jpeg', 'png', 'webp', 'avif', 'pdf'])
  })
  it('refuses everything else, including SVG, HTML, scripts, executables, HEIC and truncated headers', () => {
    for (const b of [
      bytes(...asc('<svg xmlns="http://www.w3.org/2000/svg"/>')),
      bytes(...asc('<html><script>')),
      bytes(...asc('MZ\x90\x00')),
      bytes(0x7f, ...asc('ELF')),
      HEIC,
      bytes(0xff, 0xd8),
      bytes(),
      bytes(...asc('GIF89a')),
    ])
      expect(sniffMedia(b)).toBeNull()
  })
})

describe('checkUpload', () => {
  it('accepts a matching file and derives a safe name from the sniffed type', () => {
    expect(up('Hero Image (final).JPG', 'image/jpeg', JPEG)).toEqual({
      ok: true,
      kind: 'jpeg',
      safeName: 'hero-image-final.jpg',
      mime: 'image/jpeg',
    })
    expect(up('a.jpeg', 'image/jpeg', JPEG).ok).toBe(true)
  })
  it('rejects a file whose declared type or extension does not match its bytes', () => {
    const r = up('photo.png', 'image/png', JPEG)
    expect(r.ok).toBe(false)
    expect(!r.ok && r.issues.map((i) => i.code)).toEqual(['mime_mismatch', 'extension_mismatch'])
    const m = up('photo.jpg', 'image/png', JPEG)
    expect(!m.ok && m.issues.map((i) => i.code)).toEqual(['mime_mismatch'])
  })
  it('rejects disguised executables and scripts (wrong bytes), whatever they are called', () => {
    for (const [name, mime] of [
      ['x.jpg', 'image/jpeg'],
      ['x.php.jpg', 'image/jpeg'],
      ['x.svg', 'image/svg+xml'],
      ['x.pdf', 'application/pdf'],
    ] as const) {
      const r = up(name, mime, bytes(...asc('<?php system($_GET["c"]); ?>')))
      expect(r.ok, name).toBe(false)
      expect(!r.ok && r.issues[0]?.code).toBe('type_not_allowed')
    }
  })
  it('rejects empty and oversized files', () => {
    expect(!up('a.png', 'image/png', bytes()).ok).toBe(true)
    const big = new Uint8Array(MEDIA_MAX_BYTES.png + 1)
    big.set(PNG)
    const r = up('a.png', 'image/png', big)
    expect(!r.ok && r.issues.map((i) => i.code)).toEqual(['too_large'])
    const bigPdf = new Uint8Array(MEDIA_MAX_BYTES.pdf + 1)
    bigPdf.set(pdf())
    expect(!up('a.pdf', 'application/pdf', bigPdf).ok).toBe(true)
  })
  it('rejects PDFs with active content, but not look-alike names', () => {
    expect(pdfActiveContent(pdf('<< /S /JavaScript /JS (app.alert(1)) >>'))).toBe('/JavaScript')
    expect(pdfActiveContent(pdf('/OpenAction << >>'))).toBe('/OpenAction')
    expect(pdfActiveContent(pdf('/JSFoo 1 /AAA 2 /Launcher 3'))).toBeNull()
    const r = up('doc.pdf', 'application/pdf', pdf('/Launch'))
    expect(!r.ok && r.issues[0]?.code).toBe('active_content')
    expect(up('doc.pdf', 'application/pdf', pdf('plain text')).ok).toBe(true)
  })
})

describe('safeFilename', () => {
  it('strips paths, dots, accents and odd characters; never keeps the uploaded extension', () => {
    expect(safeFilename('../../etc/passwd.png', 'jpeg')).toBe('passwd.jpg')
    expect(safeFilename('C:\\Users\\x\\Café Menü!!.webp', 'webp')).toBe('cafe-menu.webp')
    expect(safeFilename('...', 'png')).toBe('file.png')
    expect(safeFilename('a'.repeat(200) + '.png', 'png').length).toBe(64)
    expect(safeFilename('shell.php.jpg', 'jpeg')).toBe('shell-php.jpg')
  })
})

describe('mediaMetadataIssues', () => {
  const ok = { usageRights: 'owned', ownerId: 'u1', alt: 'A team at a whiteboard', kind: 'jpeg' as const }
  it('accepts a complete record', () => {
    expect(mediaMetadataIssues(ok)).toEqual([])
  })
  it('requires rights and owner', () => {
    expect(mediaMetadataIssues({ ...ok, usageRights: null, ownerId: null })).toHaveLength(2)
  })
  it('rejects an unknown rights value', () => {
    expect(mediaMetadataIssues({ ...ok, usageRights: 'whatever' })).toEqual(['Choose the usage rights.'])
  })
  it('needs alt unless decorative; decorative has none; PDFs need no alt', () => {
    expect(mediaMetadataIssues({ ...ok, alt: '' })).toEqual(['Add alt text, or mark the image decorative.'])
    expect(mediaMetadataIssues({ ...ok, alt: '', decorative: true })).toEqual([])
    expect(mediaMetadataIssues({ ...ok, decorative: true })).toEqual(['A decorative image has no alt text.'])
    expect(mediaMetadataIssues({ ...ok, alt: '', kind: 'pdf' })).toEqual([])
    expect(mediaMetadataIssues({ ...ok, alt: 'x'.repeat(201) })).toEqual(['Alt text is at most 200 characters.'])
  })
})
