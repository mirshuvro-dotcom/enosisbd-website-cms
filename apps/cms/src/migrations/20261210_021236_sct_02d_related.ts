import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum_service_category_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum_service_category_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum__service_category_v_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum__service_category_v_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum__service_category_v_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum_service_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum_service_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum_service_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum__service_v_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum__service_v_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum__service_v_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum_industry_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum_industry_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum_industry_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum__industry_v_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum__industry_v_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum__industry_v_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum_case_study_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum_case_study_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum_case_study_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum__case_study_v_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum__case_study_v_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum__case_study_v_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum_article_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum_article_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum_article_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum__article_v_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum__article_v_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum__article_v_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum_page_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum_page_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum_page_blocks_related_insights_variant" AS ENUM('cards');
  CREATE TYPE "cms"."enum__page_v_blocks_related_services_variant" AS ENUM('links', 'path');
  CREATE TYPE "cms"."enum__page_v_blocks_related_industries_variant" AS ENUM('links');
  CREATE TYPE "cms"."enum__page_v_blocks_related_insights_variant" AS ENUM('cards');
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'related_services';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'related_industries';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'related_insights';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'links';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'path';
  CREATE TABLE "cms"."service_category_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."service_category_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."service_category_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."service_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."service_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."service_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_service_v_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_service_v_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_service_v_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."industry_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."industry_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."industry_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."case_study_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."case_study_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."case_study_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."article_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."article_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."article_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_article_v_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_article_v_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_article_v_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."page_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."page_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."page_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_page_v_blocks_related_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_related_services_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_page_v_blocks_related_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_related_industries_variant" DEFAULT 'links',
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
  
  CREATE TABLE "cms"."_page_v_blocks_related_insights" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_related_insights_variant" DEFAULT 'cards',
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
  
  ALTER TABLE "cms"."service_category_blocks_related_services" ADD CONSTRAINT "service_category_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_related_services" ADD CONSTRAINT "service_category_blocks_related_services_shared_blo_0171df01_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_related_industries" ADD CONSTRAINT "service_category_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_related_industries" ADD CONSTRAINT "service_category_blocks_related_industries_shared_b_8f2550eb_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_related_insights" ADD CONSTRAINT "service_category_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_related_insights" ADD CONSTRAINT "service_category_blocks_related_insights_shared_blo_fb6c9ad6_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_related_services" ADD CONSTRAINT "_service_category_v_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_related_services" ADD CONSTRAINT "_service_category_v_blocks_related_services_shared__28ea8f1b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_related_industries" ADD CONSTRAINT "_service_category_v_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_related_industries" ADD CONSTRAINT "_service_category_v_blocks_related_industries_share_d0628591_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_related_insights" ADD CONSTRAINT "_service_category_v_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_related_insights" ADD CONSTRAINT "_service_category_v_blocks_related_insights_shared__66b53b44_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_related_services" ADD CONSTRAINT "service_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_related_services" ADD CONSTRAINT "service_blocks_related_services_shared_block_id_sha_ab5bf7f2_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_related_industries" ADD CONSTRAINT "service_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_related_industries" ADD CONSTRAINT "service_blocks_related_industries_shared_block_id_s_20e88230_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_related_insights" ADD CONSTRAINT "service_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_related_insights" ADD CONSTRAINT "service_blocks_related_insights_shared_block_id_sha_40b43335_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_related_services" ADD CONSTRAINT "_service_v_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_related_services" ADD CONSTRAINT "_service_v_blocks_related_services_shared_block_id__9be602d6_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_related_industries" ADD CONSTRAINT "_service_v_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_related_industries" ADD CONSTRAINT "_service_v_blocks_related_industries_shared_block_i_1011d684_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_related_insights" ADD CONSTRAINT "_service_v_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_related_insights" ADD CONSTRAINT "_service_v_blocks_related_insights_shared_block_id__2e72e979_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_related_services" ADD CONSTRAINT "industry_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_related_services" ADD CONSTRAINT "industry_blocks_related_services_shared_block_id_sh_9cdf0fb3_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_related_industries" ADD CONSTRAINT "industry_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_related_industries" ADD CONSTRAINT "industry_blocks_related_industries_shared_block_id__61f75869_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_related_insights" ADD CONSTRAINT "industry_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_related_insights" ADD CONSTRAINT "industry_blocks_related_insights_shared_block_id_sh_5939038c_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_related_services" ADD CONSTRAINT "_industry_v_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_related_services" ADD CONSTRAINT "_industry_v_blocks_related_services_shared_block_id_56d842cd_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_related_industries" ADD CONSTRAINT "_industry_v_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_related_industries" ADD CONSTRAINT "_industry_v_blocks_related_industries_shared_block__d69213b7_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_related_insights" ADD CONSTRAINT "_industry_v_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_related_insights" ADD CONSTRAINT "_industry_v_blocks_related_insights_shared_block_id_e311c212_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_related_services" ADD CONSTRAINT "case_study_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_related_services" ADD CONSTRAINT "case_study_blocks_related_services_shared_block_id__f467679b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_related_industries" ADD CONSTRAINT "case_study_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_related_industries" ADD CONSTRAINT "case_study_blocks_related_industries_shared_block_i_76c45211_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_related_insights" ADD CONSTRAINT "case_study_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_related_insights" ADD CONSTRAINT "case_study_blocks_related_insights_shared_block_id__323213c4_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_related_services" ADD CONSTRAINT "_case_study_v_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_related_services" ADD CONSTRAINT "_case_study_v_blocks_related_services_shared_block__bcb011c5_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_related_industries" ADD CONSTRAINT "_case_study_v_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_related_industries" ADD CONSTRAINT "_case_study_v_blocks_related_industries_shared_bloc_3639b9ef_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_related_insights" ADD CONSTRAINT "_case_study_v_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_related_insights" ADD CONSTRAINT "_case_study_v_blocks_related_insights_shared_block__69d1271a_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_related_services" ADD CONSTRAINT "article_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_related_services" ADD CONSTRAINT "article_blocks_related_services_shared_block_id_sha_96029fad_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_related_industries" ADD CONSTRAINT "article_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_related_industries" ADD CONSTRAINT "article_blocks_related_industries_shared_block_id_s_c1edcf17_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_related_insights" ADD CONSTRAINT "article_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_related_insights" ADD CONSTRAINT "article_blocks_related_insights_shared_block_id_sha_9960e1f2_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_related_services" ADD CONSTRAINT "_article_v_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_related_services" ADD CONSTRAINT "_article_v_blocks_related_services_shared_block_id__03659049_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_related_industries" ADD CONSTRAINT "_article_v_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_related_industries" ADD CONSTRAINT "_article_v_blocks_related_industries_shared_block_i_21d874f3_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_related_insights" ADD CONSTRAINT "_article_v_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_related_insights" ADD CONSTRAINT "_article_v_blocks_related_insights_shared_block_id__21b941ce_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_related_services" ADD CONSTRAINT "page_blocks_related_services_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_related_services" ADD CONSTRAINT "page_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_related_industries" ADD CONSTRAINT "page_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_related_industries" ADD CONSTRAINT "page_blocks_related_industries_shared_block_id_shar_f50ac956_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_related_insights" ADD CONSTRAINT "page_blocks_related_insights_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_related_insights" ADD CONSTRAINT "page_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_related_services" ADD CONSTRAINT "_page_v_blocks_related_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_related_services" ADD CONSTRAINT "_page_v_blocks_related_services_shared_block_id_sha_9f129166_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_related_industries" ADD CONSTRAINT "_page_v_blocks_related_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_related_industries" ADD CONSTRAINT "_page_v_blocks_related_industries_shared_block_id_s_416e9c34_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_related_insights" ADD CONSTRAINT "_page_v_blocks_related_insights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_related_insights" ADD CONSTRAINT "_page_v_blocks_related_insights_shared_block_id_sha_361409a9_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "service_category_blocks_related_services_order_idx" ON "cms"."service_category_blocks_related_services" USING btree ("_order");
  CREATE INDEX "service_category_blocks_related_services_parent_id_idx" ON "cms"."service_category_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_related_services_path_idx" ON "cms"."service_category_blocks_related_services" USING btree ("_path");
  CREATE INDEX "service_category_blocks_related_services_shared_block_idx" ON "cms"."service_category_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_related_industries_order_idx" ON "cms"."service_category_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "service_category_blocks_related_industries_parent_id_idx" ON "cms"."service_category_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_related_industries_path_idx" ON "cms"."service_category_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "service_category_blocks_related_industries_shared_block_idx" ON "cms"."service_category_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_related_insights_order_idx" ON "cms"."service_category_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "service_category_blocks_related_insights_parent_id_idx" ON "cms"."service_category_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_related_insights_path_idx" ON "cms"."service_category_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "service_category_blocks_related_insights_shared_block_idx" ON "cms"."service_category_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_related_services_order_idx" ON "cms"."_service_category_v_blocks_related_services" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_related_services_parent_id_idx" ON "cms"."_service_category_v_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_related_services_path_idx" ON "cms"."_service_category_v_blocks_related_services" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_related_services_shared_block_idx" ON "cms"."_service_category_v_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_related_industries_order_idx" ON "cms"."_service_category_v_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_related_industries_parent_id_idx" ON "cms"."_service_category_v_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_related_industries_path_idx" ON "cms"."_service_category_v_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_related_industries_shared_blo_idx" ON "cms"."_service_category_v_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_related_insights_order_idx" ON "cms"."_service_category_v_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_related_insights_parent_id_idx" ON "cms"."_service_category_v_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_related_insights_path_idx" ON "cms"."_service_category_v_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_related_insights_shared_block_idx" ON "cms"."_service_category_v_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_related_services_order_idx" ON "cms"."service_blocks_related_services" USING btree ("_order");
  CREATE INDEX "service_blocks_related_services_parent_id_idx" ON "cms"."service_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_related_services_path_idx" ON "cms"."service_blocks_related_services" USING btree ("_path");
  CREATE INDEX "service_blocks_related_services_shared_block_idx" ON "cms"."service_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_related_industries_order_idx" ON "cms"."service_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "service_blocks_related_industries_parent_id_idx" ON "cms"."service_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_related_industries_path_idx" ON "cms"."service_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "service_blocks_related_industries_shared_block_idx" ON "cms"."service_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_related_insights_order_idx" ON "cms"."service_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "service_blocks_related_insights_parent_id_idx" ON "cms"."service_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_related_insights_path_idx" ON "cms"."service_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "service_blocks_related_insights_shared_block_idx" ON "cms"."service_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_related_services_order_idx" ON "cms"."_service_v_blocks_related_services" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_related_services_parent_id_idx" ON "cms"."_service_v_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_related_services_path_idx" ON "cms"."_service_v_blocks_related_services" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_related_services_shared_block_idx" ON "cms"."_service_v_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_related_industries_order_idx" ON "cms"."_service_v_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_related_industries_parent_id_idx" ON "cms"."_service_v_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_related_industries_path_idx" ON "cms"."_service_v_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_related_industries_shared_block_idx" ON "cms"."_service_v_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_related_insights_order_idx" ON "cms"."_service_v_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_related_insights_parent_id_idx" ON "cms"."_service_v_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_related_insights_path_idx" ON "cms"."_service_v_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_related_insights_shared_block_idx" ON "cms"."_service_v_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_related_services_order_idx" ON "cms"."industry_blocks_related_services" USING btree ("_order");
  CREATE INDEX "industry_blocks_related_services_parent_id_idx" ON "cms"."industry_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_related_services_path_idx" ON "cms"."industry_blocks_related_services" USING btree ("_path");
  CREATE INDEX "industry_blocks_related_services_shared_block_idx" ON "cms"."industry_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_related_industries_order_idx" ON "cms"."industry_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "industry_blocks_related_industries_parent_id_idx" ON "cms"."industry_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_related_industries_path_idx" ON "cms"."industry_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "industry_blocks_related_industries_shared_block_idx" ON "cms"."industry_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_related_insights_order_idx" ON "cms"."industry_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "industry_blocks_related_insights_parent_id_idx" ON "cms"."industry_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_related_insights_path_idx" ON "cms"."industry_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "industry_blocks_related_insights_shared_block_idx" ON "cms"."industry_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_related_services_order_idx" ON "cms"."_industry_v_blocks_related_services" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_related_services_parent_id_idx" ON "cms"."_industry_v_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_related_services_path_idx" ON "cms"."_industry_v_blocks_related_services" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_related_services_shared_block_idx" ON "cms"."_industry_v_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_related_industries_order_idx" ON "cms"."_industry_v_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_related_industries_parent_id_idx" ON "cms"."_industry_v_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_related_industries_path_idx" ON "cms"."_industry_v_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_related_industries_shared_block_idx" ON "cms"."_industry_v_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_related_insights_order_idx" ON "cms"."_industry_v_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_related_insights_parent_id_idx" ON "cms"."_industry_v_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_related_insights_path_idx" ON "cms"."_industry_v_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_related_insights_shared_block_idx" ON "cms"."_industry_v_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_related_services_order_idx" ON "cms"."case_study_blocks_related_services" USING btree ("_order");
  CREATE INDEX "case_study_blocks_related_services_parent_id_idx" ON "cms"."case_study_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_related_services_path_idx" ON "cms"."case_study_blocks_related_services" USING btree ("_path");
  CREATE INDEX "case_study_blocks_related_services_shared_block_idx" ON "cms"."case_study_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_related_industries_order_idx" ON "cms"."case_study_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "case_study_blocks_related_industries_parent_id_idx" ON "cms"."case_study_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_related_industries_path_idx" ON "cms"."case_study_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "case_study_blocks_related_industries_shared_block_idx" ON "cms"."case_study_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_related_insights_order_idx" ON "cms"."case_study_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "case_study_blocks_related_insights_parent_id_idx" ON "cms"."case_study_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_related_insights_path_idx" ON "cms"."case_study_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "case_study_blocks_related_insights_shared_block_idx" ON "cms"."case_study_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_related_services_order_idx" ON "cms"."_case_study_v_blocks_related_services" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_related_services_parent_id_idx" ON "cms"."_case_study_v_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_related_services_path_idx" ON "cms"."_case_study_v_blocks_related_services" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_related_services_shared_block_idx" ON "cms"."_case_study_v_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_related_industries_order_idx" ON "cms"."_case_study_v_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_related_industries_parent_id_idx" ON "cms"."_case_study_v_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_related_industries_path_idx" ON "cms"."_case_study_v_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_related_industries_shared_block_idx" ON "cms"."_case_study_v_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_related_insights_order_idx" ON "cms"."_case_study_v_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_related_insights_parent_id_idx" ON "cms"."_case_study_v_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_related_insights_path_idx" ON "cms"."_case_study_v_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_related_insights_shared_block_idx" ON "cms"."_case_study_v_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_related_services_order_idx" ON "cms"."article_blocks_related_services" USING btree ("_order");
  CREATE INDEX "article_blocks_related_services_parent_id_idx" ON "cms"."article_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_related_services_path_idx" ON "cms"."article_blocks_related_services" USING btree ("_path");
  CREATE INDEX "article_blocks_related_services_shared_block_idx" ON "cms"."article_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_related_industries_order_idx" ON "cms"."article_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "article_blocks_related_industries_parent_id_idx" ON "cms"."article_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_related_industries_path_idx" ON "cms"."article_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "article_blocks_related_industries_shared_block_idx" ON "cms"."article_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_related_insights_order_idx" ON "cms"."article_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "article_blocks_related_insights_parent_id_idx" ON "cms"."article_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_related_insights_path_idx" ON "cms"."article_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "article_blocks_related_insights_shared_block_idx" ON "cms"."article_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_related_services_order_idx" ON "cms"."_article_v_blocks_related_services" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_related_services_parent_id_idx" ON "cms"."_article_v_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_related_services_path_idx" ON "cms"."_article_v_blocks_related_services" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_related_services_shared_block_idx" ON "cms"."_article_v_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_related_industries_order_idx" ON "cms"."_article_v_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_related_industries_parent_id_idx" ON "cms"."_article_v_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_related_industries_path_idx" ON "cms"."_article_v_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_related_industries_shared_block_idx" ON "cms"."_article_v_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_related_insights_order_idx" ON "cms"."_article_v_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_related_insights_parent_id_idx" ON "cms"."_article_v_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_related_insights_path_idx" ON "cms"."_article_v_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_related_insights_shared_block_idx" ON "cms"."_article_v_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_related_services_order_idx" ON "cms"."page_blocks_related_services" USING btree ("_order");
  CREATE INDEX "page_blocks_related_services_parent_id_idx" ON "cms"."page_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_related_services_path_idx" ON "cms"."page_blocks_related_services" USING btree ("_path");
  CREATE INDEX "page_blocks_related_services_shared_block_idx" ON "cms"."page_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_related_industries_order_idx" ON "cms"."page_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "page_blocks_related_industries_parent_id_idx" ON "cms"."page_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_related_industries_path_idx" ON "cms"."page_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "page_blocks_related_industries_shared_block_idx" ON "cms"."page_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_related_insights_order_idx" ON "cms"."page_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "page_blocks_related_insights_parent_id_idx" ON "cms"."page_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_related_insights_path_idx" ON "cms"."page_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "page_blocks_related_insights_shared_block_idx" ON "cms"."page_blocks_related_insights" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_related_services_order_idx" ON "cms"."_page_v_blocks_related_services" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_related_services_parent_id_idx" ON "cms"."_page_v_blocks_related_services" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_related_services_path_idx" ON "cms"."_page_v_blocks_related_services" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_related_services_shared_block_idx" ON "cms"."_page_v_blocks_related_services" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_related_industries_order_idx" ON "cms"."_page_v_blocks_related_industries" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_related_industries_parent_id_idx" ON "cms"."_page_v_blocks_related_industries" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_related_industries_path_idx" ON "cms"."_page_v_blocks_related_industries" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_related_industries_shared_block_idx" ON "cms"."_page_v_blocks_related_industries" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_related_insights_order_idx" ON "cms"."_page_v_blocks_related_insights" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_related_insights_parent_id_idx" ON "cms"."_page_v_blocks_related_insights" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_related_insights_path_idx" ON "cms"."_page_v_blocks_related_insights" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_related_insights_shared_block_idx" ON "cms"."_page_v_blocks_related_insights" USING btree ("shared_block_id");`)
  await db.execute(sql`SELECT cms.restrict_shared_block_fks()`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE IF EXISTS "cms"."service_category_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_related_insights" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_related_services" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_related_industries" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_related_insights" CASCADE;
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE IF EXISTS "cms"."enum_shared_block_type";
  CREATE TYPE "cms"."enum_shared_block_type" AS ENUM('direct_summary', 'challenges', 'offering', 'outcomes', 'capabilities', 'approach', 'deliverables', 'scope_boundaries', 'who_its_for', 'tech_stack', 'comparison_table', 'engagement_models', 'use_cases', 'faq', 'stats', 'hero', 'cta_block');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE "cms"."enum_shared_block_type" USING "type"::"cms"."enum_shared_block_type";
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE IF EXISTS "cms"."enum_shared_block_variant";
  CREATE TYPE "cms"."enum_shared_block_variant" AS ENUM('standard', 'callout', 'pairs', 'list', 'two-column', 'numbered', 'grouped', 'grid', 'table', 'steps', 'timeline', 'checklist', 'cards', 'inline', 'accordion', 'plain', 'row', 'compact', 'band');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_shared_block_variant" USING "variant"::"cms"."enum_shared_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_related_insights_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_related_services_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_related_industries_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_related_insights_variant";`)
}
