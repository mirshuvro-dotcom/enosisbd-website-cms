import { readFileSync } from 'node:fs'
import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const read = (file: string) => readFileSync(new URL(`./sql/${file}`, import.meta.url), 'utf8')

/** MED-01: media CHECK constraints. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(read('med01_constraints.up.sql')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(read('med01_constraints.down.sql')))
}
