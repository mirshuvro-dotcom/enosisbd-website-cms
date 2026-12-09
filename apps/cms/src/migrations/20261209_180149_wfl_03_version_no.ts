import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."service_category" ADD COLUMN "version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_service_category_v" ADD COLUMN "version_version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_service_category_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "cms"."service" ADD COLUMN "version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_service_v" ADD COLUMN "version_version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_service_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "cms"."industry" ADD COLUMN "version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_industry_v" ADD COLUMN "version_version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_industry_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "cms"."case_study" ADD COLUMN "version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_case_study_v" ADD COLUMN "version_version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_case_study_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "cms"."article" ADD COLUMN "version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_article_v" ADD COLUMN "version_version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_article_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "cms"."page" ADD COLUMN "version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_page_v" ADD COLUMN "version_version_no" numeric DEFAULT 1;
  ALTER TABLE "cms"."_page_v" ADD COLUMN "autosave" boolean;
  CREATE INDEX "_service_category_v_autosave_idx" ON "cms"."_service_category_v" USING btree ("autosave");
  CREATE INDEX "_service_v_autosave_idx" ON "cms"."_service_v" USING btree ("autosave");
  CREATE INDEX "_industry_v_autosave_idx" ON "cms"."_industry_v" USING btree ("autosave");
  CREATE INDEX "_case_study_v_autosave_idx" ON "cms"."_case_study_v" USING btree ("autosave");
  CREATE INDEX "_article_v_autosave_idx" ON "cms"."_article_v" USING btree ("autosave");
  CREATE INDEX "_page_v_autosave_idx" ON "cms"."_page_v" USING btree ("autosave");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "cms"."_service_category_v_autosave_idx";
  DROP INDEX "cms"."_service_v_autosave_idx";
  DROP INDEX "cms"."_industry_v_autosave_idx";
  DROP INDEX "cms"."_case_study_v_autosave_idx";
  DROP INDEX "cms"."_article_v_autosave_idx";
  DROP INDEX "cms"."_page_v_autosave_idx";
  ALTER TABLE "cms"."service_category" DROP COLUMN "version_no";
  ALTER TABLE "cms"."_service_category_v" DROP COLUMN "version_version_no";
  ALTER TABLE "cms"."_service_category_v" DROP COLUMN "autosave";
  ALTER TABLE "cms"."service" DROP COLUMN "version_no";
  ALTER TABLE "cms"."_service_v" DROP COLUMN "version_version_no";
  ALTER TABLE "cms"."_service_v" DROP COLUMN "autosave";
  ALTER TABLE "cms"."industry" DROP COLUMN "version_no";
  ALTER TABLE "cms"."_industry_v" DROP COLUMN "version_version_no";
  ALTER TABLE "cms"."_industry_v" DROP COLUMN "autosave";
  ALTER TABLE "cms"."case_study" DROP COLUMN "version_no";
  ALTER TABLE "cms"."_case_study_v" DROP COLUMN "version_version_no";
  ALTER TABLE "cms"."_case_study_v" DROP COLUMN "autosave";
  ALTER TABLE "cms"."article" DROP COLUMN "version_no";
  ALTER TABLE "cms"."_article_v" DROP COLUMN "version_version_no";
  ALTER TABLE "cms"."_article_v" DROP COLUMN "autosave";
  ALTER TABLE "cms"."page" DROP COLUMN "version_no";
  ALTER TABLE "cms"."_page_v" DROP COLUMN "version_version_no";
  ALTER TABLE "cms"."_page_v" DROP COLUMN "autosave";`)
}
