import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createMedia, MEDIA_SIZES, type MediaScanner } from '../../src/collections/Media'
import { startTestDb } from './helpers'

let t: Awaited<ReturnType<typeof startTestDb>>
const dir = mkdtempSync(join(tmpdir(), 'enosis-media-'))
let infected = false
const scan: MediaScanner = () => Promise.resolve(infected ? { clean: false, reason: 'EICAR-Test' } : { clean: true })
beforeAll(async () => {
  t = await startTestDb('enosis_med01', [createMedia({ staticDir: dir, scan })])
})
afterAll(async () => {
  await t.stop()
  rmSync(dir, { recursive: true, force: true })
})

type Role = Parameters<typeof t.as>[0]
const png = (w = 1200, h = 800) =>
  sharp({ create: { width: w, height: h, channels: 3, background: '#336699' } })
    .png()
    .toBuffer()
const VALID_PDF =
  '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\nxref\n0 3\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \ntrailer\n<< /Size 3 /Root 1 0 R >>\nstartxref\n110\n%%EOF\n'
const asc = (s: string) => Buffer.from(s, 'latin1')
const meta = (o: Record<string, unknown> = {}) => ({ usageRights: 'owned', alt: 'A blue test card', ...o })
async function upload(
  data: Buffer,
  name: string,
  mimetype: string,
  fields: Record<string, unknown> = meta(),
  role: Role = 'editor',
) {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- the `as never` is needed for tsc, not for the linter's narrower view
  return t.payload.create({
    collection: 'media',
    ...(await t.as(role)),
    data: fields,
    file: { data, name, mimetype, size: data.length },
  } as never) as unknown as Promise<Record<string, any>> // eslint-disable-line @typescript-eslint/no-explicit-any
}

describe('MED-01 media', () => {
  it('accepts a valid image: stored under a derived safe name with server-set kind, hash, dimensions and WebP/AVIF derivatives', async () => {
    const data = await png()
    const doc = await upload(data, 'Hero  Banner (FINAL).PNG', 'image/png')
    expect(doc['filename']).toBe('hero-banner-final.png')
    expect(doc).toMatchObject({ kind: 'png', width: 1200, height: 800, usageRights: 'owned', scanStatus: 'clean' })
    expect(doc['sha256']).toMatch(/^[a-f0-9]{64}$/)
    expect((doc['owner'] as { id: string }).id).toBe(t.ids.editor) // defaults to the uploader
    // derivatives: every width in both formats, none wider than the original
    const sizes = doc['sizes'] as Record<string, { filename?: string; width?: number; mimeType?: string }>
    for (const w of MEDIA_SIZES)
      for (const f of ['webp', 'avif']) {
        const s = sizes[`w${String(w)}_${f}`]
        expect(s?.mimeType, `${String(w)} ${f}`).toBe(`image/${f}`)
        expect(Number(s?.width)).toBeLessThanOrEqual(Math.min(w, 1200))
        expect(existsSync(join(dir, s?.filename ?? 'missing'))).toBe(true)
      }
    expect(existsSync(join(dir, 'hero-banner-final.png'))).toBe(true)
  })

  it('rejects a file whose bytes do not match its declared type or extension', async () => {
    const jpeg = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#fff' } })
      .jpeg()
      .toBuffer()
    await expect(upload(jpeg, 'photo.png', 'image/png')).rejects.toThrow(/sent as|must end in/)
    await expect(upload(await png(10, 10), 'photo.png', 'image/jpeg')).rejects.toThrow(/was sent as/)
  })

  it('rejects disguised executables, scripts and SVG whatever their name', async () => {
    for (const [name, mime, body] of [
      ['a.jpg', 'image/jpeg', '<?php system($_GET["c"]); ?>'],
      ['a.svg', 'image/svg+xml', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'],
      ['a.png', 'image/png', 'MZ\x90\x00\x03'],
      ['a.html', 'text/html', '<html><script>alert(1)</script></html>'],
    ] as const)
      await expect(upload(asc(body), name, mime), name).rejects.toThrow(/Only JPEG|accepted/)
  })

  it('rejects oversized files and pixel bombs', async () => {
    const big = Buffer.alloc(10 * 1024 * 1024 + 1)
    ;(await png(10, 10)).copy(big)
    await expect(upload(big, 'big.png', 'image/png')).rejects.toThrow(/over 10 MB/)
    await expect(upload(await png(9000, 9000), 'bomb.png', 'image/png')).rejects.toThrow(/too many pixels/)
  })

  it('rejects PDFs with active content and accepts a plain PDF (no alt needed)', async () => {
    await expect(
      upload(
        asc('%PDF-1.7\n1 0 obj << /S /JavaScript /JS (app.alert(1)) >> endobj\n%%EOF'),
        'doc.pdf',
        'application/pdf',
        { usageRights: 'owned' },
      ),
    ).rejects.toThrow(/active content/)
    const ok = await upload(asc(VALID_PDF), 'Brochure.pdf', 'application/pdf', { usageRights: 'owned' })
    expect(ok).toMatchObject({ kind: 'pdf', filename: 'brochure.pdf' })
  })

  it('requires rights, an owner and alt text (unless decorative)', async () => {
    const data = await png(50, 50)
    await expect(upload(data, 'a.png', 'image/png', { alt: 'x' })).rejects.toThrow(/usage rights/)
    await expect(upload(data, 'a.png', 'image/png', { usageRights: 'owned' })).rejects.toThrow(/alt text/)
    expect((await upload(data, 'a.png', 'image/png', { usageRights: 'stock', decorative: true })).decorative).toBe(true)
    await expect(upload(data, 'a.png', 'image/png', meta({ decorative: true }))).rejects.toThrow(
      /decorative image has no alt/,
    )
    await expect(upload(data, 'a.png', 'image/png', meta({ usageRights: 'whatever' }))).rejects.toThrow()
  })

  it('an antivirus scanner can refuse a file; a clean scan is recorded', async () => {
    infected = true
    try {
      await expect(upload(await png(20, 20), 'a.png', 'image/png')).rejects.toThrow(/virus scan: EICAR-Test/)
    } finally {
      infected = false
    }
    expect((await upload(await png(20, 20), 'b.png', 'image/png'))['scanStatus']).toBe('clean')
  })

  it('server-only fields cannot be forged and originals are private', async () => {
    const data = await png(30, 30)
    const doc = await upload(data, 'forge.png', 'image/png', meta({ kind: 'pdf', sha256: 'a'.repeat(64) }))
    expect(doc).toMatchObject({ scanStatus: 'clean', kind: 'png' })
    expect(doc['sha256']).not.toBe('a'.repeat(64))
    await expect(t.payload.find({ collection: 'media', overrideAccess: false })).rejects.toThrow() // anonymous
    await expect(upload(data, 'z.png', 'image/png', meta(), 'analyst')).rejects.toThrow() // analysts cannot upload
  })
})
