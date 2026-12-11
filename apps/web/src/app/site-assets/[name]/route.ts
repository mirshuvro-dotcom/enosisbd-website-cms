import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const design = '../../design/prototypes'
const font = design + '/service-templates/assets/fonts/'
const assets = new Map([
  ['tokens.css', { path: '../../packages/tokens/tokens.css', type: 'text/css' }],
  ['concepts.css', { path: design + '/phase-2/concepts.css', type: 'text/css' }],
  ['demo.css', { path: design + '/public-demo/demo.css', type: 'text/css' }],
  ['navigation.js', { path: design + '/public-demo/navigation.js', type: 'text/javascript; charset=utf-8' }],
  [
    'hero-engineering.webp',
    { path: design + '/public-demo/homepage-assets/hero-engineering.webp', type: 'image/webp' },
  ],
  [
    'hero-engineering-480.webp',
    { path: design + '/public-demo/homepage-assets/hero-engineering-480.webp', type: 'image/webp' },
  ],
  ['ai-engineering.svg', { path: design + '/public-demo/homepage-assets/ai-engineering.svg', type: 'image/svg+xml' }],
  ['outfit-latin-wght-normal.woff2', { path: font + 'outfit-latin-wght-normal.woff2', type: 'font/woff2' }],
  ['poppins-latin-400-normal.woff2', { path: font + 'poppins-latin-400-normal.woff2', type: 'font/woff2' }],
  ['enosis-logo.png', { path: design + '/service-templates/assets/brand/enosis-logo.png', type: 'image/png' }],
  [
    'enosis-logo-light.svg',
    { path: design + '/service-templates/assets/brand/enosis-logo-light.svg', type: 'image/svg+xml' },
  ],
])

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const asset = assets.get(name)
  if (!asset) return new Response(null, { status: 404 })
  const contents = await readFile(resolve(asset.path))
  const body =
    name === 'concepts.css'
      ? contents.toString('utf8').replaceAll('../service-templates/assets/fonts/', './')
      : new Uint8Array(contents)
  return new Response(body, {
    headers: {
      'content-type': asset.type,
      'x-content-type-options': 'nosniff',
      'cache-control': asset.type === 'text/css' ? 'no-cache' : 'public, max-age=300',
    },
  })
}
