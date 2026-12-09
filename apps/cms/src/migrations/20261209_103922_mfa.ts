import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."users" ADD COLUMN "mfa_enrolled" boolean DEFAULT false;
  ALTER TABLE "cms"."users" ADD COLUMN "mfa_secret" varchar;
  ALTER TABLE "cms"."users" ADD COLUMN "mfa_pending_secret" varchar;
  ALTER TABLE "cms"."users" ADD COLUMN "mfa_last_counter" numeric;
  ALTER TABLE "cms"."users" ADD COLUMN "mfa_failed_attempts" numeric;
  ALTER TABLE "cms"."users" ADD COLUMN "mfa_lock_until" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."users" DROP COLUMN "mfa_enrolled";
  ALTER TABLE "cms"."users" DROP COLUMN "mfa_secret";
  ALTER TABLE "cms"."users" DROP COLUMN "mfa_pending_secret";
  ALTER TABLE "cms"."users" DROP COLUMN "mfa_last_counter";
  ALTER TABLE "cms"."users" DROP COLUMN "mfa_failed_attempts";
  ALTER TABLE "cms"."users" DROP COLUMN "mfa_lock_until";`)
}
