import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum__service_category_v_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum_service_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum__service_v_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum_industry_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum__industry_v_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum_case_study_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum__case_study_v_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum_article_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum__article_v_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum_page_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TYPE "cms"."enum__page_v_blocks_challenges_variant" AS ENUM('pairs', 'list');
  CREATE TABLE "cms"."service_category_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_service_category_v_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."service_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_service_v_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."industry_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_industry_v_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."case_study_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."article_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_article_v_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."page_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_page_v_blocks_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_challenges_variant" DEFAULT 'pairs',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "cms"."service_category_blocks_challenges" ADD CONSTRAINT "service_category_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_challenges" ADD CONSTRAINT "_service_category_v_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_challenges" ADD CONSTRAINT "service_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_challenges" ADD CONSTRAINT "_service_v_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_challenges" ADD CONSTRAINT "industry_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_challenges" ADD CONSTRAINT "_industry_v_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_challenges" ADD CONSTRAINT "case_study_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_challenges" ADD CONSTRAINT "_case_study_v_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_challenges" ADD CONSTRAINT "article_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_challenges" ADD CONSTRAINT "_article_v_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_challenges" ADD CONSTRAINT "page_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_challenges" ADD CONSTRAINT "_page_v_blocks_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_category_blocks_challenges_order_idx" ON "cms"."service_category_blocks_challenges" USING btree ("_order");
  CREATE INDEX "service_category_blocks_challenges_parent_id_idx" ON "cms"."service_category_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_challenges_path_idx" ON "cms"."service_category_blocks_challenges" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_challenges_order_idx" ON "cms"."_service_category_v_blocks_challenges" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_challenges_parent_id_idx" ON "cms"."_service_category_v_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_challenges_path_idx" ON "cms"."_service_category_v_blocks_challenges" USING btree ("_path");
  CREATE INDEX "service_blocks_challenges_order_idx" ON "cms"."service_blocks_challenges" USING btree ("_order");
  CREATE INDEX "service_blocks_challenges_parent_id_idx" ON "cms"."service_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_challenges_path_idx" ON "cms"."service_blocks_challenges" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_challenges_order_idx" ON "cms"."_service_v_blocks_challenges" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_challenges_parent_id_idx" ON "cms"."_service_v_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_challenges_path_idx" ON "cms"."_service_v_blocks_challenges" USING btree ("_path");
  CREATE INDEX "industry_blocks_challenges_order_idx" ON "cms"."industry_blocks_challenges" USING btree ("_order");
  CREATE INDEX "industry_blocks_challenges_parent_id_idx" ON "cms"."industry_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_challenges_path_idx" ON "cms"."industry_blocks_challenges" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_challenges_order_idx" ON "cms"."_industry_v_blocks_challenges" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_challenges_parent_id_idx" ON "cms"."_industry_v_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_challenges_path_idx" ON "cms"."_industry_v_blocks_challenges" USING btree ("_path");
  CREATE INDEX "case_study_blocks_challenges_order_idx" ON "cms"."case_study_blocks_challenges" USING btree ("_order");
  CREATE INDEX "case_study_blocks_challenges_parent_id_idx" ON "cms"."case_study_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_challenges_path_idx" ON "cms"."case_study_blocks_challenges" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_challenges_order_idx" ON "cms"."_case_study_v_blocks_challenges" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_challenges_parent_id_idx" ON "cms"."_case_study_v_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_challenges_path_idx" ON "cms"."_case_study_v_blocks_challenges" USING btree ("_path");
  CREATE INDEX "article_blocks_challenges_order_idx" ON "cms"."article_blocks_challenges" USING btree ("_order");
  CREATE INDEX "article_blocks_challenges_parent_id_idx" ON "cms"."article_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_challenges_path_idx" ON "cms"."article_blocks_challenges" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_challenges_order_idx" ON "cms"."_article_v_blocks_challenges" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_challenges_parent_id_idx" ON "cms"."_article_v_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_challenges_path_idx" ON "cms"."_article_v_blocks_challenges" USING btree ("_path");
  CREATE INDEX "page_blocks_challenges_order_idx" ON "cms"."page_blocks_challenges" USING btree ("_order");
  CREATE INDEX "page_blocks_challenges_parent_id_idx" ON "cms"."page_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_challenges_path_idx" ON "cms"."page_blocks_challenges" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_challenges_order_idx" ON "cms"."_page_v_blocks_challenges" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_challenges_parent_id_idx" ON "cms"."_page_v_blocks_challenges" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_challenges_path_idx" ON "cms"."_page_v_blocks_challenges" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cms"."service_category_blocks_challenges" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_challenges" CASCADE;
  DROP TABLE "cms"."service_blocks_challenges" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_challenges" CASCADE;
  DROP TABLE "cms"."industry_blocks_challenges" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_challenges" CASCADE;
  DROP TABLE "cms"."case_study_blocks_challenges" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_challenges" CASCADE;
  DROP TABLE "cms"."article_blocks_challenges" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_challenges" CASCADE;
  DROP TABLE "cms"."page_blocks_challenges" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_challenges" CASCADE;
  DROP TYPE "cms"."enum_service_category_blocks_challenges_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_challenges_variant";
  DROP TYPE "cms"."enum_service_blocks_challenges_variant";
  DROP TYPE "cms"."enum__service_v_blocks_challenges_variant";
  DROP TYPE "cms"."enum_industry_blocks_challenges_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_challenges_variant";
  DROP TYPE "cms"."enum_case_study_blocks_challenges_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_challenges_variant";
  DROP TYPE "cms"."enum_article_blocks_challenges_variant";
  DROP TYPE "cms"."enum__article_v_blocks_challenges_variant";
  DROP TYPE "cms"."enum_page_blocks_challenges_variant";
  DROP TYPE "cms"."enum__page_v_blocks_challenges_variant";`)
}
