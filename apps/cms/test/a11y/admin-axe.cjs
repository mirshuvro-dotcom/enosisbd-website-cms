/* Run axe (WCAG 2.2 AA rules) on the admin screens this project builds. Manual: needs the dev server on :3001, a migrated dev DB,
 * and users from the browser-test seed (see docs/phase-0/04 §42). Usage: S=<dir with secrets.json> node apps/cms/test/a11y/admin-axe.cjs */
const { chromium } = require('playwright')
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const S = process.env.S
const secrets = JSON.parse(fs.readFileSync(path.join(S, 'secrets.json'), 'utf8'))
const BASE = process.env.BASE || 'http://localhost:3001'
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const totp = (hex) => {
  const c = Math.floor(Date.now() / 30000)
  const b = Buffer.alloc(8)
  b.writeBigUInt64BE(BigInt(c))
  const h = crypto.createHmac('sha1', Buffer.from(hex, 'hex')).update(b).digest()
  const o = h[19] & 0xf
  return String((((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1000000).padStart(6, '0')
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function login(browser, role) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/admin/login')
  await page.fill('input[name=email]', `${role}@browser.test`)
  await page.fill('input[name=password]', 'Browser-Pass-1234!')
  await page
    .locator('input[name=totp], input[name=code], input[name=authenticationCode]')
    .first()
    .fill(totp(secrets[role]))
  await page.click('button[type=submit]')
  await page.waitForURL(/\/admin(?!\/login)/, { timeout: 30000 })
  return { ctx, page }
}
async function scan(page, name, extraRules = {}) {
  await page.evaluate(AXE)
  const r = await page.evaluate(
    async (rules) =>
      axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        rules,
      }),
    extraRules,
  )
  console.log(`\n== ${name}: ${r.violations.length} violation(s), ${r.passes.length} rules passed`)
  for (const v of r.violations)
    console.log(
      ` - [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node(s))\n     e.g. ${v.nodes[0].target.join(' ')}`,
    )
  return r.violations
}
module.exports = { login, scan, wait, BASE, secrets, totp }
if (require.main === module)
  (async () => {
    const browser = await chromium.launch()
    const ed = await login(browser, 'editor')
    const slug = 'axe-' + Date.now()
    const made = await ed.page.request.post(BASE + '/api/page?draft=true', {
      data: {
        internalName: slug,
        title: 'Axe page',
        h1: 'Axe page heading',
        slug,
        pageKind: 'company',
        templateKey: 'page-company',
        seo: {
          metaTitle: 'Axe page title here',
          metaDescription: 'A page used to check accessibility of the composer with enough text for a description.',
          indexPolicy: 'noindex',
        },
        sections: [
          {
            blockType: 'direct_summary',
            variant: 'standard',
            enabled: true,
            payload: { text: 'Managed delivery for teams.' },
          },
          {
            blockType: 'challenges',
            variant: 'pairs',
            enabled: true,
            payload: {
              pairs: [
                { problem: 'a', response: 'b' },
                { problem: 'c', response: 'd' },
                { problem: 'e', response: 'f' },
              ],
            },
          },
        ],
      },
    })
    const id = (await made.json()).doc.id
    await ed.page.goto(`${BASE}/admin/collections/page/${id}`)
    await ed.page.getByRole('button', { name: 'Submit for review' }).waitFor({ timeout: 30000 })
    await ed.page.locator('#sections-row-1').scrollIntoViewIfNeeded()
    await ed.page.getByRole('button', { name: 'Add pair' }).waitFor({ timeout: 30000 })
    await wait(1000)
    const all = []
    all.push(...(await scan(ed.page, 'document screen with section composer (editor)')))
    const rv = await login(browser, 'subject_reviewer')
    await ed.page.request.post(`${BASE}/api/admin/v1/page/${id}/submit-review`)
    await rv.page.goto(BASE + '/admin/review')
    await rv.page.waitForSelector('text=Review queue')
    await wait(1000)
    all.push(...(await scan(rv.page, 'review queue (reviewer)')))
    const pb = await login(browser, 'publisher')
    await pb.page.goto(BASE + '/admin/publish')
    await pb.page.waitForSelector('h1')
    await wait(1000)
    all.push(...(await scan(pb.page, 'publish screen (publisher)')))
    await browser.close()
    console.log(`\nTOTAL violations: ${all.length}`)
    process.exit(all.length ? 1 : 0)
  })().catch((e) => {
    console.error('ERR', e)
    process.exit(2)
  })
