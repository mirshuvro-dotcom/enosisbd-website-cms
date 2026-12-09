import { readFileSync } from 'node:fs'
import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const read = (file: string) => readFileSync(new URL(`./sql/${file}`, import.meta.url), 'utf8')

/** RTE-03: redirect proposals (create by SEO reviewer, activate by publisher; four-eyes). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(read('rte03_redirect_draft.up.sql')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(read('rte03_redirect_draft.down.sql')))
}
