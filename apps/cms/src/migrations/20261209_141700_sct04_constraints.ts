import { readFileSync } from 'node:fs'
import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const read = (file: string) => readFileSync(new URL(`./sql/${file}`, import.meta.url), 'utf8')

/** SCT-04: shared block constraints and RESTRICT on every section link to a shared block. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(read('sct04_constraints.up.sql')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(read('sct04_constraints.down.sql')))
}
