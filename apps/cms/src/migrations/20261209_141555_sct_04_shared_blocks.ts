import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_shared_block_type" AS ENUM('challenges');
  CREATE TYPE "cms"."enum_shared_block_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum_shared_block_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TABLE "cms"."shared_block" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar NOT NULL,
  	"type" "cms"."enum_shared_block_type" NOT NULL,
  	"variant" "cms"."enum_shared_block_variant",
  	"schema_version" numeric NOT NULL,
  	"payload" jsonb NOT NULL,
  	"version_no" numeric DEFAULT 1 NOT NULL,
  	"workflow_status" "cms"."enum_shared_block_workflow_status" DEFAULT 'draft' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "cms"."service_category_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."service_category_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."service_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."service_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."_service_v_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."_service_v_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."industry_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."industry_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."_industry_v_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."_industry_v_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."case_study_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."case_study_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."article_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."article_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."_article_v_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."_article_v_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."page_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."page_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."_page_v_blocks_challenges" ADD COLUMN "shared_block_id" uuid;
  ALTER TABLE "cms"."_page_v_blocks_challenges" ADD COLUMN "overrides" jsonb;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "shared_block_id" uuid;
  CREATE UNIQUE INDEX "shared_block_name_idx" ON "cms"."shared_block" USING btree ("name");
  CREATE INDEX "shared_block_updated_at_idx" ON "cms"."shared_block" USING btree ("updated_at");
  CREATE INDEX "shared_block_created_at_idx" ON "cms"."shared_block" USING btree ("created_at");
  ALTER TABLE "cms"."service_category_blocks_challenges" ADD CONSTRAINT "service_category_blocks_challenges_shared_block_id__337b26fb_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" ADD CONSTRAINT "_service_category_v_blocks_challenges_shared_block__e767cb31_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_challenges" ADD CONSTRAINT "service_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_challenges" ADD CONSTRAINT "_service_v_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_challenges" ADD CONSTRAINT "industry_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_challenges" ADD CONSTRAINT "_industry_v_blocks_challenges_shared_block_id_share_0efe08ff_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_challenges" ADD CONSTRAINT "case_study_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" ADD CONSTRAINT "_case_study_v_blocks_challenges_shared_block_id_sha_30353327_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_challenges" ADD CONSTRAINT "article_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_challenges" ADD CONSTRAINT "_article_v_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_challenges" ADD CONSTRAINT "page_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_challenges" ADD CONSTRAINT "_page_v_blocks_challenges_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shared_block_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_category_blocks_challenges_shared_block_idx" ON "cms"."service_category_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_challenges_shared_block_idx" ON "cms"."_service_category_v_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_challenges_shared_block_idx" ON "cms"."service_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_challenges_shared_block_idx" ON "cms"."_service_v_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_challenges_shared_block_idx" ON "cms"."industry_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_challenges_shared_block_idx" ON "cms"."_industry_v_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_challenges_shared_block_idx" ON "cms"."case_study_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_challenges_shared_block_idx" ON "cms"."_case_study_v_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_challenges_shared_block_idx" ON "cms"."article_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_challenges_shared_block_idx" ON "cms"."_article_v_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_challenges_shared_block_idx" ON "cms"."page_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_challenges_shared_block_idx" ON "cms"."_page_v_blocks_challenges" USING btree ("shared_block_id");
  CREATE INDEX "payload_locked_documents_rels_shared_block_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("shared_block_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."shared_block" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."shared_block" CASCADE;
  ALTER TABLE "cms"."service_category_blocks_challenges" DROP CONSTRAINT IF EXISTS "service_category_blocks_challenges_shared_block_id__337b26fb_fk";
  
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" DROP CONSTRAINT IF EXISTS "_service_category_v_blocks_challenges_shared_block__e767cb31_fk";
  
  ALTER TABLE "cms"."service_blocks_challenges" DROP CONSTRAINT IF EXISTS "service_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."_service_v_blocks_challenges" DROP CONSTRAINT IF EXISTS "_service_v_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."industry_blocks_challenges" DROP CONSTRAINT IF EXISTS "industry_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."_industry_v_blocks_challenges" DROP CONSTRAINT IF EXISTS "_industry_v_blocks_challenges_shared_block_id_share_0efe08ff_fk";
  
  ALTER TABLE "cms"."case_study_blocks_challenges" DROP CONSTRAINT IF EXISTS "case_study_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" DROP CONSTRAINT IF EXISTS "_case_study_v_blocks_challenges_shared_block_id_sha_30353327_fk";
  
  ALTER TABLE "cms"."article_blocks_challenges" DROP CONSTRAINT IF EXISTS "article_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."_article_v_blocks_challenges" DROP CONSTRAINT IF EXISTS "_article_v_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."page_blocks_challenges" DROP CONSTRAINT IF EXISTS "page_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."_page_v_blocks_challenges" DROP CONSTRAINT IF EXISTS "_page_v_blocks_challenges_shared_block_id_shared_block_id_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_shared_block_fk";
  
  DROP INDEX "cms"."service_category_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."_service_category_v_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."service_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."_service_v_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."industry_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."_industry_v_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."case_study_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."_case_study_v_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."article_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."_article_v_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."page_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."_page_v_blocks_challenges_shared_block_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_shared_block_id_idx";
  ALTER TABLE "cms"."service_category_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."service_category_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."service_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."service_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."_service_v_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."_service_v_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."industry_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."industry_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."_industry_v_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."_industry_v_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."case_study_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."case_study_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."article_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."article_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."_article_v_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."_article_v_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."page_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."page_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."_page_v_blocks_challenges" DROP COLUMN "shared_block_id";
  ALTER TABLE "cms"."_page_v_blocks_challenges" DROP COLUMN "overrides";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "shared_block_id";
  DROP TYPE "cms"."enum_shared_block_type";
  DROP TYPE "cms"."enum_shared_block_variant";
  DROP TYPE "cms"."enum_shared_block_workflow_status";`)
}
