import { readFileSync } from 'node:fs'
import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const read = (file: string) => readFileSync(new URL(`./sql/${file}`, import.meta.url), 'utf8')

/** API-01: read-only views for redirects and retired paths (public API reads pub.* only). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(read('api01_public_views.up.sql')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(read('api01_public_views.down.sql')))
}
