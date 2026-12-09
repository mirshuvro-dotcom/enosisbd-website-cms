import { readFileSync } from 'node:fs'
import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const read = (file: string) => readFileSync(new URL(`./sql/${file}`, import.meta.url), 'utf8')

/** PUB-02: publish batch idempotency, immutable snapshots and batches, scheduling table. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(read('pub02_publish.up.sql')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(read('pub02_publish.down.sql')))
}
