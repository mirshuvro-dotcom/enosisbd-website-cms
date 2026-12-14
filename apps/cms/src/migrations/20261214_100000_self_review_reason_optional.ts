import { readFileSync } from 'node:fs'
import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const read = (file: string) => readFileSync(new URL(`./sql/${file}`, import.meta.url), 'utf8')

/** Self-review open to every reviewer: the override reason becomes optional (still flagged and audited). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(read('self_review_reason_optional.up.sql')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(read('self_review_reason_optional.down.sql')))
}
