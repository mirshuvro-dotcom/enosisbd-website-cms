import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_nav_item_location" AS ENUM('header', 'footer', 'utility');
  CREATE TYPE "cms"."enum_nav_item_target_type" AS ENUM('group', 'internal', 'external');
  CREATE TYPE "cms"."enum_nav_item_auto_source" AS ENUM('service_categories', 'industries');
  CREATE TABLE "cms"."nav_item" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"location" "cms"."enum_nav_item_location" NOT NULL,
  	"parent_id" uuid,
  	"label" varchar NOT NULL,
  	"target_type" "cms"."enum_nav_item_target_type" NOT NULL,
  	"external_url" varchar,
  	"position" numeric DEFAULT 0 NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"auto_source" "cms"."enum_nav_item_auto_source",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."nav_item_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"service_category_id" uuid,
  	"service_id" uuid,
  	"industry_id" uuid,
  	"case_study_id" uuid,
  	"article_id" uuid,
  	"page_id" uuid
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "nav_item_id" uuid;
  ALTER TABLE "cms"."nav_item" ADD CONSTRAINT "nav_item_parent_id_nav_item_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."nav_item"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."nav_item"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_service_category_fk" FOREIGN KEY ("service_category_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_service_fk" FOREIGN KEY ("service_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_industry_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_case_study_fk" FOREIGN KEY ("case_study_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_article_fk" FOREIGN KEY ("article_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."nav_item_rels" ADD CONSTRAINT "nav_item_rels_page_fk" FOREIGN KEY ("page_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "nav_item_parent_idx" ON "cms"."nav_item" USING btree ("parent_id");
  CREATE INDEX "nav_item_updated_at_idx" ON "cms"."nav_item" USING btree ("updated_at");
  CREATE INDEX "nav_item_created_at_idx" ON "cms"."nav_item" USING btree ("created_at");
  CREATE INDEX "nav_item_rels_order_idx" ON "cms"."nav_item_rels" USING btree ("order");
  CREATE INDEX "nav_item_rels_parent_idx" ON "cms"."nav_item_rels" USING btree ("parent_id");
  CREATE INDEX "nav_item_rels_path_idx" ON "cms"."nav_item_rels" USING btree ("path");
  CREATE INDEX "nav_item_rels_service_category_id_idx" ON "cms"."nav_item_rels" USING btree ("service_category_id");
  CREATE INDEX "nav_item_rels_service_id_idx" ON "cms"."nav_item_rels" USING btree ("service_id");
  CREATE INDEX "nav_item_rels_industry_id_idx" ON "cms"."nav_item_rels" USING btree ("industry_id");
  CREATE INDEX "nav_item_rels_case_study_id_idx" ON "cms"."nav_item_rels" USING btree ("case_study_id");
  CREATE INDEX "nav_item_rels_article_id_idx" ON "cms"."nav_item_rels" USING btree ("article_id");
  CREATE INDEX "nav_item_rels_page_id_idx" ON "cms"."nav_item_rels" USING btree ("page_id");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_nav_item_fk" FOREIGN KEY ("nav_item_id") REFERENCES "cms"."nav_item"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_nav_item_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("nav_item_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."nav_item" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."nav_item_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."nav_item" CASCADE;
  DROP TABLE "cms"."nav_item_rels" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_nav_item_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_nav_item_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "nav_item_id";
  DROP TYPE "cms"."enum_nav_item_location";
  DROP TYPE "cms"."enum_nav_item_target_type";
  DROP TYPE "cms"."enum_nav_item_auto_source";`)
}
