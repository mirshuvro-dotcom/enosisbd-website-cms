import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_service_category_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_service_category_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__service_category_v_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__service_category_v_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__service_category_v_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_service_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_service_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_service_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__service_v_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__service_v_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__service_v_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_industry_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_industry_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_industry_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__industry_v_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__industry_v_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__industry_v_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_case_study_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_case_study_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_case_study_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__case_study_v_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__case_study_v_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__case_study_v_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_article_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_article_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_article_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__article_v_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__article_v_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__article_v_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_page_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_page_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum_page_blocks_article_body_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__page_v_blocks_rich_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__page_v_blocks_legal_text_variant" AS ENUM('prose');
  CREATE TYPE "cms"."enum__page_v_blocks_article_body_variant" AS ENUM('prose');
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'rich_text';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'legal_text';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'article_body';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'prose';
  CREATE TABLE "cms"."service_category_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."service_category_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."service_category_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."service_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."service_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."service_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_service_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_service_v_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_service_v_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."industry_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."industry_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."industry_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."case_study_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."case_study_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."case_study_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."article_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."article_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."article_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_article_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_article_v_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_article_v_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."page_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."page_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."page_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_article_body_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_page_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_rich_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_page_v_blocks_legal_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_legal_text_variant" DEFAULT 'prose',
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
  
  CREATE TABLE "cms"."_page_v_blocks_article_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_article_body_variant" DEFAULT 'prose',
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
  
  ALTER TABLE "cms"."service_category_blocks_rich_text" ADD CONSTRAINT "service_category_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_rich_text" ADD CONSTRAINT "service_category_blocks_rich_text_shared_block_id_s_7eac2333_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_legal_text" ADD CONSTRAINT "service_category_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_legal_text" ADD CONSTRAINT "service_category_blocks_legal_text_shared_block_id__19be5e26_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_article_body" ADD CONSTRAINT "service_category_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_article_body" ADD CONSTRAINT "service_category_blocks_article_body_shared_block_i_09fde054_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_rich_text" ADD CONSTRAINT "_service_category_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_rich_text" ADD CONSTRAINT "_service_category_v_blocks_rich_text_shared_block_i_bb931869_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_legal_text" ADD CONSTRAINT "_service_category_v_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_legal_text" ADD CONSTRAINT "_service_category_v_blocks_legal_text_shared_block__de6ac504_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_article_body" ADD CONSTRAINT "_service_category_v_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_article_body" ADD CONSTRAINT "_service_category_v_blocks_article_body_shared_bloc_bd0d3076_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_rich_text" ADD CONSTRAINT "service_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_rich_text" ADD CONSTRAINT "service_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_legal_text" ADD CONSTRAINT "service_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_legal_text" ADD CONSTRAINT "service_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_article_body" ADD CONSTRAINT "service_blocks_article_body_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_article_body" ADD CONSTRAINT "service_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_rich_text" ADD CONSTRAINT "_service_v_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_rich_text" ADD CONSTRAINT "_service_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_legal_text" ADD CONSTRAINT "_service_v_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_legal_text" ADD CONSTRAINT "_service_v_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_article_body" ADD CONSTRAINT "_service_v_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_article_body" ADD CONSTRAINT "_service_v_blocks_article_body_shared_block_id_shar_09f34f0f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_rich_text" ADD CONSTRAINT "industry_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_rich_text" ADD CONSTRAINT "industry_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_legal_text" ADD CONSTRAINT "industry_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_legal_text" ADD CONSTRAINT "industry_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_article_body" ADD CONSTRAINT "industry_blocks_article_body_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_article_body" ADD CONSTRAINT "industry_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_rich_text" ADD CONSTRAINT "_industry_v_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_rich_text" ADD CONSTRAINT "_industry_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_legal_text" ADD CONSTRAINT "_industry_v_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_legal_text" ADD CONSTRAINT "_industry_v_blocks_legal_text_shared_block_id_share_1ae4295a_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_article_body" ADD CONSTRAINT "_industry_v_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_article_body" ADD CONSTRAINT "_industry_v_blocks_article_body_shared_block_id_sha_faf69678_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_rich_text" ADD CONSTRAINT "case_study_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_rich_text" ADD CONSTRAINT "case_study_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_legal_text" ADD CONSTRAINT "case_study_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_legal_text" ADD CONSTRAINT "case_study_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_article_body" ADD CONSTRAINT "case_study_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_article_body" ADD CONSTRAINT "case_study_blocks_article_body_shared_block_id_shar_543580f6_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_rich_text" ADD CONSTRAINT "_case_study_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_rich_text" ADD CONSTRAINT "_case_study_v_blocks_rich_text_shared_block_id_shar_86fdbc17_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_legal_text" ADD CONSTRAINT "_case_study_v_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_legal_text" ADD CONSTRAINT "_case_study_v_blocks_legal_text_shared_block_id_sha_adb6b522_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_article_body" ADD CONSTRAINT "_case_study_v_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_article_body" ADD CONSTRAINT "_case_study_v_blocks_article_body_shared_block_id_s_689dcc50_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_rich_text" ADD CONSTRAINT "article_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_rich_text" ADD CONSTRAINT "article_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_legal_text" ADD CONSTRAINT "article_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_legal_text" ADD CONSTRAINT "article_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_article_body" ADD CONSTRAINT "article_blocks_article_body_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_article_body" ADD CONSTRAINT "article_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_rich_text" ADD CONSTRAINT "_article_v_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_rich_text" ADD CONSTRAINT "_article_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_legal_text" ADD CONSTRAINT "_article_v_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_legal_text" ADD CONSTRAINT "_article_v_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_article_body" ADD CONSTRAINT "_article_v_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_article_body" ADD CONSTRAINT "_article_v_blocks_article_body_shared_block_id_shar_56dceafc_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_rich_text" ADD CONSTRAINT "page_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_rich_text" ADD CONSTRAINT "page_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_legal_text" ADD CONSTRAINT "page_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_legal_text" ADD CONSTRAINT "page_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_article_body" ADD CONSTRAINT "page_blocks_article_body_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_article_body" ADD CONSTRAINT "page_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_rich_text" ADD CONSTRAINT "_page_v_blocks_rich_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_rich_text" ADD CONSTRAINT "_page_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_legal_text" ADD CONSTRAINT "_page_v_blocks_legal_text_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_legal_text" ADD CONSTRAINT "_page_v_blocks_legal_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_article_body" ADD CONSTRAINT "_page_v_blocks_article_body_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_article_body" ADD CONSTRAINT "_page_v_blocks_article_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_category_blocks_rich_text_order_idx" ON "cms"."service_category_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "service_category_blocks_rich_text_parent_id_idx" ON "cms"."service_category_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_rich_text_path_idx" ON "cms"."service_category_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "service_category_blocks_rich_text_shared_block_idx" ON "cms"."service_category_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_legal_text_order_idx" ON "cms"."service_category_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "service_category_blocks_legal_text_parent_id_idx" ON "cms"."service_category_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_legal_text_path_idx" ON "cms"."service_category_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "service_category_blocks_legal_text_shared_block_idx" ON "cms"."service_category_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_article_body_order_idx" ON "cms"."service_category_blocks_article_body" USING btree ("_order");
  CREATE INDEX "service_category_blocks_article_body_parent_id_idx" ON "cms"."service_category_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_article_body_path_idx" ON "cms"."service_category_blocks_article_body" USING btree ("_path");
  CREATE INDEX "service_category_blocks_article_body_shared_block_idx" ON "cms"."service_category_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_rich_text_order_idx" ON "cms"."_service_category_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_rich_text_parent_id_idx" ON "cms"."_service_category_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_rich_text_path_idx" ON "cms"."_service_category_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_rich_text_shared_block_idx" ON "cms"."_service_category_v_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_legal_text_order_idx" ON "cms"."_service_category_v_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_legal_text_parent_id_idx" ON "cms"."_service_category_v_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_legal_text_path_idx" ON "cms"."_service_category_v_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_legal_text_shared_block_idx" ON "cms"."_service_category_v_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_article_body_order_idx" ON "cms"."_service_category_v_blocks_article_body" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_article_body_parent_id_idx" ON "cms"."_service_category_v_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_article_body_path_idx" ON "cms"."_service_category_v_blocks_article_body" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_article_body_shared_block_idx" ON "cms"."_service_category_v_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_rich_text_order_idx" ON "cms"."service_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "service_blocks_rich_text_parent_id_idx" ON "cms"."service_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_rich_text_path_idx" ON "cms"."service_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "service_blocks_rich_text_shared_block_idx" ON "cms"."service_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_legal_text_order_idx" ON "cms"."service_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "service_blocks_legal_text_parent_id_idx" ON "cms"."service_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_legal_text_path_idx" ON "cms"."service_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "service_blocks_legal_text_shared_block_idx" ON "cms"."service_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_article_body_order_idx" ON "cms"."service_blocks_article_body" USING btree ("_order");
  CREATE INDEX "service_blocks_article_body_parent_id_idx" ON "cms"."service_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_article_body_path_idx" ON "cms"."service_blocks_article_body" USING btree ("_path");
  CREATE INDEX "service_blocks_article_body_shared_block_idx" ON "cms"."service_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_rich_text_order_idx" ON "cms"."_service_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_rich_text_parent_id_idx" ON "cms"."_service_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_rich_text_path_idx" ON "cms"."_service_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_rich_text_shared_block_idx" ON "cms"."_service_v_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_legal_text_order_idx" ON "cms"."_service_v_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_legal_text_parent_id_idx" ON "cms"."_service_v_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_legal_text_path_idx" ON "cms"."_service_v_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_legal_text_shared_block_idx" ON "cms"."_service_v_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_article_body_order_idx" ON "cms"."_service_v_blocks_article_body" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_article_body_parent_id_idx" ON "cms"."_service_v_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_article_body_path_idx" ON "cms"."_service_v_blocks_article_body" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_article_body_shared_block_idx" ON "cms"."_service_v_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_rich_text_order_idx" ON "cms"."industry_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "industry_blocks_rich_text_parent_id_idx" ON "cms"."industry_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_rich_text_path_idx" ON "cms"."industry_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "industry_blocks_rich_text_shared_block_idx" ON "cms"."industry_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_legal_text_order_idx" ON "cms"."industry_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "industry_blocks_legal_text_parent_id_idx" ON "cms"."industry_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_legal_text_path_idx" ON "cms"."industry_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "industry_blocks_legal_text_shared_block_idx" ON "cms"."industry_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_article_body_order_idx" ON "cms"."industry_blocks_article_body" USING btree ("_order");
  CREATE INDEX "industry_blocks_article_body_parent_id_idx" ON "cms"."industry_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_article_body_path_idx" ON "cms"."industry_blocks_article_body" USING btree ("_path");
  CREATE INDEX "industry_blocks_article_body_shared_block_idx" ON "cms"."industry_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_rich_text_order_idx" ON "cms"."_industry_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_rich_text_parent_id_idx" ON "cms"."_industry_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_rich_text_path_idx" ON "cms"."_industry_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_rich_text_shared_block_idx" ON "cms"."_industry_v_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_legal_text_order_idx" ON "cms"."_industry_v_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_legal_text_parent_id_idx" ON "cms"."_industry_v_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_legal_text_path_idx" ON "cms"."_industry_v_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_legal_text_shared_block_idx" ON "cms"."_industry_v_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_article_body_order_idx" ON "cms"."_industry_v_blocks_article_body" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_article_body_parent_id_idx" ON "cms"."_industry_v_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_article_body_path_idx" ON "cms"."_industry_v_blocks_article_body" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_article_body_shared_block_idx" ON "cms"."_industry_v_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_rich_text_order_idx" ON "cms"."case_study_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "case_study_blocks_rich_text_parent_id_idx" ON "cms"."case_study_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_rich_text_path_idx" ON "cms"."case_study_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "case_study_blocks_rich_text_shared_block_idx" ON "cms"."case_study_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_legal_text_order_idx" ON "cms"."case_study_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "case_study_blocks_legal_text_parent_id_idx" ON "cms"."case_study_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_legal_text_path_idx" ON "cms"."case_study_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "case_study_blocks_legal_text_shared_block_idx" ON "cms"."case_study_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_article_body_order_idx" ON "cms"."case_study_blocks_article_body" USING btree ("_order");
  CREATE INDEX "case_study_blocks_article_body_parent_id_idx" ON "cms"."case_study_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_article_body_path_idx" ON "cms"."case_study_blocks_article_body" USING btree ("_path");
  CREATE INDEX "case_study_blocks_article_body_shared_block_idx" ON "cms"."case_study_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_rich_text_order_idx" ON "cms"."_case_study_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_rich_text_parent_id_idx" ON "cms"."_case_study_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_rich_text_path_idx" ON "cms"."_case_study_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_rich_text_shared_block_idx" ON "cms"."_case_study_v_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_legal_text_order_idx" ON "cms"."_case_study_v_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_legal_text_parent_id_idx" ON "cms"."_case_study_v_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_legal_text_path_idx" ON "cms"."_case_study_v_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_legal_text_shared_block_idx" ON "cms"."_case_study_v_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_article_body_order_idx" ON "cms"."_case_study_v_blocks_article_body" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_article_body_parent_id_idx" ON "cms"."_case_study_v_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_article_body_path_idx" ON "cms"."_case_study_v_blocks_article_body" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_article_body_shared_block_idx" ON "cms"."_case_study_v_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_rich_text_order_idx" ON "cms"."article_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "article_blocks_rich_text_parent_id_idx" ON "cms"."article_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_rich_text_path_idx" ON "cms"."article_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "article_blocks_rich_text_shared_block_idx" ON "cms"."article_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_legal_text_order_idx" ON "cms"."article_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "article_blocks_legal_text_parent_id_idx" ON "cms"."article_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_legal_text_path_idx" ON "cms"."article_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "article_blocks_legal_text_shared_block_idx" ON "cms"."article_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_article_body_order_idx" ON "cms"."article_blocks_article_body" USING btree ("_order");
  CREATE INDEX "article_blocks_article_body_parent_id_idx" ON "cms"."article_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_article_body_path_idx" ON "cms"."article_blocks_article_body" USING btree ("_path");
  CREATE INDEX "article_blocks_article_body_shared_block_idx" ON "cms"."article_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_rich_text_order_idx" ON "cms"."_article_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_rich_text_parent_id_idx" ON "cms"."_article_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_rich_text_path_idx" ON "cms"."_article_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_rich_text_shared_block_idx" ON "cms"."_article_v_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_legal_text_order_idx" ON "cms"."_article_v_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_legal_text_parent_id_idx" ON "cms"."_article_v_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_legal_text_path_idx" ON "cms"."_article_v_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_legal_text_shared_block_idx" ON "cms"."_article_v_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_article_body_order_idx" ON "cms"."_article_v_blocks_article_body" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_article_body_parent_id_idx" ON "cms"."_article_v_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_article_body_path_idx" ON "cms"."_article_v_blocks_article_body" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_article_body_shared_block_idx" ON "cms"."_article_v_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_rich_text_order_idx" ON "cms"."page_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "page_blocks_rich_text_parent_id_idx" ON "cms"."page_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_rich_text_path_idx" ON "cms"."page_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "page_blocks_rich_text_shared_block_idx" ON "cms"."page_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_legal_text_order_idx" ON "cms"."page_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "page_blocks_legal_text_parent_id_idx" ON "cms"."page_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_legal_text_path_idx" ON "cms"."page_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "page_blocks_legal_text_shared_block_idx" ON "cms"."page_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_article_body_order_idx" ON "cms"."page_blocks_article_body" USING btree ("_order");
  CREATE INDEX "page_blocks_article_body_parent_id_idx" ON "cms"."page_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_article_body_path_idx" ON "cms"."page_blocks_article_body" USING btree ("_path");
  CREATE INDEX "page_blocks_article_body_shared_block_idx" ON "cms"."page_blocks_article_body" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_rich_text_order_idx" ON "cms"."_page_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_rich_text_parent_id_idx" ON "cms"."_page_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_rich_text_path_idx" ON "cms"."_page_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_rich_text_shared_block_idx" ON "cms"."_page_v_blocks_rich_text" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_legal_text_order_idx" ON "cms"."_page_v_blocks_legal_text" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_legal_text_parent_id_idx" ON "cms"."_page_v_blocks_legal_text" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_legal_text_path_idx" ON "cms"."_page_v_blocks_legal_text" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_legal_text_shared_block_idx" ON "cms"."_page_v_blocks_legal_text" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_article_body_order_idx" ON "cms"."_page_v_blocks_article_body" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_article_body_parent_id_idx" ON "cms"."_page_v_blocks_article_body" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_article_body_path_idx" ON "cms"."_page_v_blocks_article_body" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_article_body_shared_block_idx" ON "cms"."_page_v_blocks_article_body" USING btree ("shared_block_id");`)
  await db.execute(sql`SELECT cms.restrict_shared_block_fks()`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE IF EXISTS "cms"."service_category_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_article_body" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_rich_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_legal_text" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_article_body" CASCADE;
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE IF EXISTS "cms"."enum_shared_block_type";
  CREATE TYPE "cms"."enum_shared_block_type" AS ENUM('direct_summary', 'challenges', 'offering', 'outcomes', 'capabilities', 'approach', 'deliverables', 'scope_boundaries', 'who_its_for', 'tech_stack', 'comparison_table', 'engagement_models', 'use_cases', 'faq', 'stats', 'hero', 'cta_block', 'related_services', 'related_industries', 'related_insights', 'case_cards');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE "cms"."enum_shared_block_type" USING "type"::"cms"."enum_shared_block_type";
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE IF EXISTS "cms"."enum_shared_block_variant";
  CREATE TYPE "cms"."enum_shared_block_variant" AS ENUM('standard', 'callout', 'pairs', 'list', 'two-column', 'numbered', 'grouped', 'grid', 'table', 'steps', 'timeline', 'checklist', 'cards', 'inline', 'accordion', 'plain', 'row', 'compact', 'band', 'links', 'path', 'featured');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_shared_block_variant" USING "variant"::"cms"."enum_shared_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_article_body_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_rich_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_legal_text_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_article_body_variant";`)
}
