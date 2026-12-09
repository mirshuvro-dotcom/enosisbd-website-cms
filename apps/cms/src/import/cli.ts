/**
 * Seed importer CLI (IMP-01). `pnpm import:seed` = dry run (reads only); add `--apply` to write drafts, `--update` to refresh
 * rows an editor has not touched (still drafts only). Never publishes, never deletes.
 */
import { resolve } from 'node:path'
import { getPayload } from 'payload'
import config from '../payload.config'
import { loadSeed, renderImportReport, runSeedImport } from './seed'

const args = new Set(process.argv.slice(2))
const seedDir = resolve(import.meta.dirname, '../../../../data/seed')
const payload = await getPayload({ config })
try {
  const report = await runSeedImport(payload, loadSeed(seedDir), {
    apply: args.has('--apply'),
    update: args.has('--update'),
  })
  process.stdout.write(renderImportReport(report))
  if (report.failures.length > 0) process.exitCode = 1
} finally {
  await payload.destroy()
}
