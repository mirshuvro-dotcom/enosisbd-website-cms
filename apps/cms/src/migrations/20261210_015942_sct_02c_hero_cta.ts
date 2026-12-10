import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum_service_category_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum__service_category_v_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum__service_category_v_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum_service_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum_service_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum__service_v_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum__service_v_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum_industry_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum_industry_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum__industry_v_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum__industry_v_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum_case_study_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum_case_study_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum__case_study_v_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum__case_study_v_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum_article_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum_article_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum__article_v_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum__article_v_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum_page_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum_page_blocks_cta_block_variant" AS ENUM('standard', 'band');
  CREATE TYPE "cms"."enum__page_v_blocks_hero_variant" AS ENUM('standard', 'compact');
  CREATE TYPE "cms"."enum__page_v_blocks_cta_block_variant" AS ENUM('standard', 'band');
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'hero';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'cta_block';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'compact';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'band';
  CREATE TABLE "cms"."service_category_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."service_category_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_service_category_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_service_category_v_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."service_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."service_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_service_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_service_v_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."industry_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."industry_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_industry_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_industry_v_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."case_study_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."case_study_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."article_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."article_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_article_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_article_v_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."page_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."page_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_page_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_hero_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_page_v_blocks_cta_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_cta_block_variant" DEFAULT 'standard',
  	"enabled" boolean DEFAULT true,
  	"anchor" varchar,
  	"visible_from" timestamp(3) with time zone,
  	"visible_until" timestamp(3) with time zone,
  	"schema_version" numeric DEFAULT 1,
  	"shared_block_id" uuid,
  	"overrides" jsonb,
  	"payload" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "cms"."service_category_blocks_hero" ADD CONSTRAINT "service_category_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_hero" ADD CONSTRAINT "service_category_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_cta_block" ADD CONSTRAINT "service_category_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_cta_block" ADD CONSTRAINT "service_category_blocks_cta_block_shared_block_id_s_0d28869b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_hero" ADD CONSTRAINT "_service_category_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_hero" ADD CONSTRAINT "_service_category_v_blocks_hero_shared_block_id_sha_c79e024b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_cta_block" ADD CONSTRAINT "_service_category_v_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_cta_block" ADD CONSTRAINT "_service_category_v_blocks_cta_block_shared_block_i_55ec31c5_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_hero" ADD CONSTRAINT "service_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_hero" ADD CONSTRAINT "service_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_cta_block" ADD CONSTRAINT "service_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_cta_block" ADD CONSTRAINT "service_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_hero" ADD CONSTRAINT "_service_v_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_hero" ADD CONSTRAINT "_service_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_cta_block" ADD CONSTRAINT "_service_v_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_cta_block" ADD CONSTRAINT "_service_v_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_hero" ADD CONSTRAINT "industry_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_hero" ADD CONSTRAINT "industry_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_cta_block" ADD CONSTRAINT "industry_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_cta_block" ADD CONSTRAINT "industry_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_hero" ADD CONSTRAINT "_industry_v_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_hero" ADD CONSTRAINT "_industry_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_cta_block" ADD CONSTRAINT "_industry_v_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_cta_block" ADD CONSTRAINT "_industry_v_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_hero" ADD CONSTRAINT "case_study_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_hero" ADD CONSTRAINT "case_study_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_cta_block" ADD CONSTRAINT "case_study_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_cta_block" ADD CONSTRAINT "case_study_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_hero" ADD CONSTRAINT "_case_study_v_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_hero" ADD CONSTRAINT "_case_study_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_cta_block" ADD CONSTRAINT "_case_study_v_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_cta_block" ADD CONSTRAINT "_case_study_v_blocks_cta_block_shared_block_id_shar_508676df_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_hero" ADD CONSTRAINT "article_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_hero" ADD CONSTRAINT "article_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_cta_block" ADD CONSTRAINT "article_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_cta_block" ADD CONSTRAINT "article_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_hero" ADD CONSTRAINT "_article_v_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_hero" ADD CONSTRAINT "_article_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_cta_block" ADD CONSTRAINT "_article_v_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_cta_block" ADD CONSTRAINT "_article_v_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_hero" ADD CONSTRAINT "page_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_hero" ADD CONSTRAINT "page_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_cta_block" ADD CONSTRAINT "page_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_cta_block" ADD CONSTRAINT "page_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_hero" ADD CONSTRAINT "_page_v_blocks_hero_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_hero" ADD CONSTRAINT "_page_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_cta_block" ADD CONSTRAINT "_page_v_blocks_cta_block_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_cta_block" ADD CONSTRAINT "_page_v_blocks_cta_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_category_blocks_hero_order_idx" ON "cms"."service_category_blocks_hero" USING btree ("_order");
  CREATE INDEX "service_category_blocks_hero_parent_id_idx" ON "cms"."service_category_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_hero_path_idx" ON "cms"."service_category_blocks_hero" USING btree ("_path");
  CREATE INDEX "service_category_blocks_hero_shared_block_idx" ON "cms"."service_category_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_cta_block_order_idx" ON "cms"."service_category_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "service_category_blocks_cta_block_parent_id_idx" ON "cms"."service_category_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_cta_block_path_idx" ON "cms"."service_category_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "service_category_blocks_cta_block_shared_block_idx" ON "cms"."service_category_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_hero_order_idx" ON "cms"."_service_category_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_hero_parent_id_idx" ON "cms"."_service_category_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_hero_path_idx" ON "cms"."_service_category_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_hero_shared_block_idx" ON "cms"."_service_category_v_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_cta_block_order_idx" ON "cms"."_service_category_v_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_cta_block_parent_id_idx" ON "cms"."_service_category_v_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_cta_block_path_idx" ON "cms"."_service_category_v_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_cta_block_shared_block_idx" ON "cms"."_service_category_v_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_hero_order_idx" ON "cms"."service_blocks_hero" USING btree ("_order");
  CREATE INDEX "service_blocks_hero_parent_id_idx" ON "cms"."service_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_hero_path_idx" ON "cms"."service_blocks_hero" USING btree ("_path");
  CREATE INDEX "service_blocks_hero_shared_block_idx" ON "cms"."service_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_cta_block_order_idx" ON "cms"."service_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "service_blocks_cta_block_parent_id_idx" ON "cms"."service_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_cta_block_path_idx" ON "cms"."service_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "service_blocks_cta_block_shared_block_idx" ON "cms"."service_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_hero_order_idx" ON "cms"."_service_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_hero_parent_id_idx" ON "cms"."_service_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_hero_path_idx" ON "cms"."_service_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_hero_shared_block_idx" ON "cms"."_service_v_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_cta_block_order_idx" ON "cms"."_service_v_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_cta_block_parent_id_idx" ON "cms"."_service_v_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_cta_block_path_idx" ON "cms"."_service_v_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_cta_block_shared_block_idx" ON "cms"."_service_v_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_hero_order_idx" ON "cms"."industry_blocks_hero" USING btree ("_order");
  CREATE INDEX "industry_blocks_hero_parent_id_idx" ON "cms"."industry_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_hero_path_idx" ON "cms"."industry_blocks_hero" USING btree ("_path");
  CREATE INDEX "industry_blocks_hero_shared_block_idx" ON "cms"."industry_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_cta_block_order_idx" ON "cms"."industry_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "industry_blocks_cta_block_parent_id_idx" ON "cms"."industry_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_cta_block_path_idx" ON "cms"."industry_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "industry_blocks_cta_block_shared_block_idx" ON "cms"."industry_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_hero_order_idx" ON "cms"."_industry_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_hero_parent_id_idx" ON "cms"."_industry_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_hero_path_idx" ON "cms"."_industry_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_hero_shared_block_idx" ON "cms"."_industry_v_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_cta_block_order_idx" ON "cms"."_industry_v_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_cta_block_parent_id_idx" ON "cms"."_industry_v_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_cta_block_path_idx" ON "cms"."_industry_v_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_cta_block_shared_block_idx" ON "cms"."_industry_v_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_hero_order_idx" ON "cms"."case_study_blocks_hero" USING btree ("_order");
  CREATE INDEX "case_study_blocks_hero_parent_id_idx" ON "cms"."case_study_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_hero_path_idx" ON "cms"."case_study_blocks_hero" USING btree ("_path");
  CREATE INDEX "case_study_blocks_hero_shared_block_idx" ON "cms"."case_study_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_cta_block_order_idx" ON "cms"."case_study_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "case_study_blocks_cta_block_parent_id_idx" ON "cms"."case_study_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_cta_block_path_idx" ON "cms"."case_study_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "case_study_blocks_cta_block_shared_block_idx" ON "cms"."case_study_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_hero_order_idx" ON "cms"."_case_study_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_hero_parent_id_idx" ON "cms"."_case_study_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_hero_path_idx" ON "cms"."_case_study_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_hero_shared_block_idx" ON "cms"."_case_study_v_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_cta_block_order_idx" ON "cms"."_case_study_v_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_cta_block_parent_id_idx" ON "cms"."_case_study_v_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_cta_block_path_idx" ON "cms"."_case_study_v_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_cta_block_shared_block_idx" ON "cms"."_case_study_v_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_hero_order_idx" ON "cms"."article_blocks_hero" USING btree ("_order");
  CREATE INDEX "article_blocks_hero_parent_id_idx" ON "cms"."article_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_hero_path_idx" ON "cms"."article_blocks_hero" USING btree ("_path");
  CREATE INDEX "article_blocks_hero_shared_block_idx" ON "cms"."article_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_cta_block_order_idx" ON "cms"."article_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "article_blocks_cta_block_parent_id_idx" ON "cms"."article_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_cta_block_path_idx" ON "cms"."article_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "article_blocks_cta_block_shared_block_idx" ON "cms"."article_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_hero_order_idx" ON "cms"."_article_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_hero_parent_id_idx" ON "cms"."_article_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_hero_path_idx" ON "cms"."_article_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_hero_shared_block_idx" ON "cms"."_article_v_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_cta_block_order_idx" ON "cms"."_article_v_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_cta_block_parent_id_idx" ON "cms"."_article_v_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_cta_block_path_idx" ON "cms"."_article_v_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_cta_block_shared_block_idx" ON "cms"."_article_v_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_hero_order_idx" ON "cms"."page_blocks_hero" USING btree ("_order");
  CREATE INDEX "page_blocks_hero_parent_id_idx" ON "cms"."page_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_hero_path_idx" ON "cms"."page_blocks_hero" USING btree ("_path");
  CREATE INDEX "page_blocks_hero_shared_block_idx" ON "cms"."page_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_cta_block_order_idx" ON "cms"."page_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "page_blocks_cta_block_parent_id_idx" ON "cms"."page_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_cta_block_path_idx" ON "cms"."page_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "page_blocks_cta_block_shared_block_idx" ON "cms"."page_blocks_cta_block" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_hero_order_idx" ON "cms"."_page_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_hero_parent_id_idx" ON "cms"."_page_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_hero_path_idx" ON "cms"."_page_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_hero_shared_block_idx" ON "cms"."_page_v_blocks_hero" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_cta_block_order_idx" ON "cms"."_page_v_blocks_cta_block" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_cta_block_parent_id_idx" ON "cms"."_page_v_blocks_cta_block" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_cta_block_path_idx" ON "cms"."_page_v_blocks_cta_block" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_cta_block_shared_block_idx" ON "cms"."_page_v_blocks_cta_block" USING btree ("shared_block_id");`)
  await db.execute(sql`SELECT cms.restrict_shared_block_fks()`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE IF EXISTS "cms"."service_category_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_cta_block" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_hero" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_cta_block" CASCADE;
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE IF EXISTS "cms"."enum_shared_block_type";
  CREATE TYPE "cms"."enum_shared_block_type" AS ENUM('direct_summary', 'challenges', 'offering', 'outcomes', 'capabilities', 'approach', 'deliverables', 'scope_boundaries', 'who_its_for', 'tech_stack', 'comparison_table', 'engagement_models', 'use_cases', 'faq', 'stats');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE "cms"."enum_shared_block_type" USING "type"::"cms"."enum_shared_block_type";
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE IF EXISTS "cms"."enum_shared_block_variant";
  CREATE TYPE "cms"."enum_shared_block_variant" AS ENUM('standard', 'callout', 'pairs', 'list', 'two-column', 'numbered', 'grouped', 'grid', 'table', 'steps', 'timeline', 'checklist', 'cards', 'inline', 'accordion', 'plain', 'row');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_shared_block_variant" USING "variant"::"cms"."enum_shared_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_cta_block_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_hero_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_cta_block_variant";`)
}
