import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_service_category_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum_service_category_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum_service_category_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum_service_category_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__service_category_v_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__service_category_v_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum__service_category_v_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum__service_category_v_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum__service_category_v_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_service_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_service_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum_service_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum_service_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum_service_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__service_v_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__service_v_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum__service_v_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum__service_v_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum__service_v_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_industry_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_industry_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum_industry_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum_industry_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum_industry_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__industry_v_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__industry_v_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum__industry_v_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum__industry_v_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum__industry_v_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_case_study_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_case_study_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum_case_study_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum_case_study_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum_case_study_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__case_study_v_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__case_study_v_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum__case_study_v_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum__case_study_v_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum__case_study_v_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_article_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_article_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum_article_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum_article_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum_article_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__article_v_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__article_v_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum__article_v_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum__article_v_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum__article_v_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_page_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum_page_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum_page_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum_page_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum_page_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__page_v_blocks_service_glance_variant" AS ENUM('list', 'cards');
  CREATE TYPE "cms"."enum__page_v_blocks_governance_variant" AS ENUM('security', 'quality', 'delivery');
  CREATE TYPE "cms"."enum__page_v_blocks_team_model_variant" AS ENUM('team', 'coverage');
  CREATE TYPE "cms"."enum__page_v_blocks_next_steps_variant" AS ENUM('after', 'onboarding');
  CREATE TYPE "cms"."enum__page_v_blocks_why_enosis_variant" AS ENUM('list', 'cards');
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'service_glance';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'governance';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'team_model';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'next_steps';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'why_enosis';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'security';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'quality';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'delivery';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'team';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'coverage';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'after';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'onboarding';
  CREATE TABLE "cms"."service_category_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."service_category_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."service_category_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."service_category_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."service_category_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."service_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."service_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."service_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."service_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."service_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_service_v_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_service_v_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."_service_v_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."_service_v_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."_service_v_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."industry_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."industry_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."industry_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."industry_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."industry_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."case_study_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."case_study_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."case_study_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."case_study_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."case_study_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."article_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."article_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."article_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."article_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."article_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_article_v_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_article_v_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."_article_v_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."_article_v_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."_article_v_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."page_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."page_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."page_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."page_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."page_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_page_v_blocks_service_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_service_glance_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_page_v_blocks_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_governance_variant" DEFAULT 'security',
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
  
  CREATE TABLE "cms"."_page_v_blocks_team_model" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_team_model_variant" DEFAULT 'team',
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
  
  CREATE TABLE "cms"."_page_v_blocks_next_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_next_steps_variant" DEFAULT 'after',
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
  
  CREATE TABLE "cms"."_page_v_blocks_why_enosis" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_why_enosis_variant" DEFAULT 'list',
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
  
  ALTER TABLE "cms"."service" ALTER COLUMN "template_key" SET DATA TYPE text;
  UPDATE "cms"."service" SET "template_key" = CASE "template_key" WHEN 'service-standard' THEN 'service-technical' WHEN 'service-conversion' THEN 'service-quickstart' ELSE "template_key" END;
  DROP TYPE "cms"."enum_service_template_key";
  CREATE TYPE "cms"."enum_service_template_key" AS ENUM('service-quickstart', 'service-technical', 'service-engagement');
  ALTER TABLE "cms"."service" ALTER COLUMN "template_key" SET DATA TYPE "cms"."enum_service_template_key" USING "template_key"::"cms"."enum_service_template_key";
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DATA TYPE text;
  UPDATE "cms"."service" SET "variant" = CASE "variant" WHEN 'standard' THEN 'technical' WHEN 'conversion' THEN 'quickstart' ELSE "variant" END;
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DEFAULT 'technical'::text;
  DROP TYPE "cms"."enum_service_variant";
  CREATE TYPE "cms"."enum_service_variant" AS ENUM('quickstart', 'technical', 'engagement');
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DEFAULT 'technical'::"cms"."enum_service_variant";
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_service_variant" USING "variant"::"cms"."enum_service_variant";
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_template_key" SET DATA TYPE text;
  UPDATE "cms"."_service_v" SET "version_template_key" = CASE "version_template_key" WHEN 'service-standard' THEN 'service-technical' WHEN 'service-conversion' THEN 'service-quickstart' ELSE "version_template_key" END;
  DROP TYPE "cms"."enum__service_v_version_template_key";
  CREATE TYPE "cms"."enum__service_v_version_template_key" AS ENUM('service-quickstart', 'service-technical', 'service-engagement');
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_template_key" SET DATA TYPE "cms"."enum__service_v_version_template_key" USING "version_template_key"::"cms"."enum__service_v_version_template_key";
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DATA TYPE text;
  UPDATE "cms"."_service_v" SET "version_variant" = CASE "version_variant" WHEN 'standard' THEN 'technical' WHEN 'conversion' THEN 'quickstart' ELSE "version_variant" END;
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DEFAULT 'technical'::text;
  DROP TYPE "cms"."enum__service_v_version_variant";
  CREATE TYPE "cms"."enum__service_v_version_variant" AS ENUM('quickstart', 'technical', 'engagement');
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DEFAULT 'technical'::"cms"."enum__service_v_version_variant";
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DATA TYPE "cms"."enum__service_v_version_variant" USING "version_variant"::"cms"."enum__service_v_version_variant";
  ALTER TABLE "cms"."service_category_blocks_service_glance" ADD CONSTRAINT "service_category_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_service_glance" ADD CONSTRAINT "service_category_blocks_service_glance_shared_block_1d9860b9_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_governance" ADD CONSTRAINT "service_category_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_governance" ADD CONSTRAINT "service_category_blocks_governance_shared_block_id__ff1ffe3d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_team_model" ADD CONSTRAINT "service_category_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_team_model" ADD CONSTRAINT "service_category_blocks_team_model_shared_block_id__f18294cc_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_next_steps" ADD CONSTRAINT "service_category_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_next_steps" ADD CONSTRAINT "service_category_blocks_next_steps_shared_block_id__3f07b1aa_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_why_enosis" ADD CONSTRAINT "service_category_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_why_enosis" ADD CONSTRAINT "service_category_blocks_why_enosis_shared_block_id__5bcd3873_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_service_glance" ADD CONSTRAINT "_service_category_v_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_service_glance" ADD CONSTRAINT "_service_category_v_blocks_service_glance_shared_bl_e8b0e217_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_governance" ADD CONSTRAINT "_service_category_v_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_governance" ADD CONSTRAINT "_service_category_v_blocks_governance_shared_block__485dfaef_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_team_model" ADD CONSTRAINT "_service_category_v_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_team_model" ADD CONSTRAINT "_service_category_v_blocks_team_model_shared_block__2ce5b5ea_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_next_steps" ADD CONSTRAINT "_service_category_v_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_next_steps" ADD CONSTRAINT "_service_category_v_blocks_next_steps_shared_block__46209698_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_why_enosis" ADD CONSTRAINT "_service_category_v_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_why_enosis" ADD CONSTRAINT "_service_category_v_blocks_why_enosis_shared_block__25a42b99_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_service_glance" ADD CONSTRAINT "service_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_service_glance" ADD CONSTRAINT "service_blocks_service_glance_shared_block_id_share_a8b322ce_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_governance" ADD CONSTRAINT "service_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_governance" ADD CONSTRAINT "service_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_team_model" ADD CONSTRAINT "service_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_team_model" ADD CONSTRAINT "service_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_next_steps" ADD CONSTRAINT "service_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_next_steps" ADD CONSTRAINT "service_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_why_enosis" ADD CONSTRAINT "service_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_why_enosis" ADD CONSTRAINT "service_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_service_glance" ADD CONSTRAINT "_service_v_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_service_glance" ADD CONSTRAINT "_service_v_blocks_service_glance_shared_block_id_sh_ea3ad89a_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_governance" ADD CONSTRAINT "_service_v_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_governance" ADD CONSTRAINT "_service_v_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_team_model" ADD CONSTRAINT "_service_v_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_team_model" ADD CONSTRAINT "_service_v_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_next_steps" ADD CONSTRAINT "_service_v_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_next_steps" ADD CONSTRAINT "_service_v_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_why_enosis" ADD CONSTRAINT "_service_v_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_why_enosis" ADD CONSTRAINT "_service_v_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_service_glance" ADD CONSTRAINT "industry_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_service_glance" ADD CONSTRAINT "industry_blocks_service_glance_shared_block_id_shar_540adddf_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_governance" ADD CONSTRAINT "industry_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_governance" ADD CONSTRAINT "industry_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_team_model" ADD CONSTRAINT "industry_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_team_model" ADD CONSTRAINT "industry_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_next_steps" ADD CONSTRAINT "industry_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_next_steps" ADD CONSTRAINT "industry_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_why_enosis" ADD CONSTRAINT "industry_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_why_enosis" ADD CONSTRAINT "industry_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_service_glance" ADD CONSTRAINT "_industry_v_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_service_glance" ADD CONSTRAINT "_industry_v_blocks_service_glance_shared_block_id_s_0514d6ad_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_governance" ADD CONSTRAINT "_industry_v_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_governance" ADD CONSTRAINT "_industry_v_blocks_governance_shared_block_id_share_2f0cf2e9_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_team_model" ADD CONSTRAINT "_industry_v_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_team_model" ADD CONSTRAINT "_industry_v_blocks_team_model_shared_block_id_share_41e12d98_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_next_steps" ADD CONSTRAINT "_industry_v_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_next_steps" ADD CONSTRAINT "_industry_v_blocks_next_steps_shared_block_id_share_ba7d595e_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_why_enosis" ADD CONSTRAINT "_industry_v_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_why_enosis" ADD CONSTRAINT "_industry_v_blocks_why_enosis_shared_block_id_share_933a079f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_service_glance" ADD CONSTRAINT "case_study_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_service_glance" ADD CONSTRAINT "case_study_blocks_service_glance_shared_block_id_sh_bf96e697_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_governance" ADD CONSTRAINT "case_study_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_governance" ADD CONSTRAINT "case_study_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_team_model" ADD CONSTRAINT "case_study_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_team_model" ADD CONSTRAINT "case_study_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_next_steps" ADD CONSTRAINT "case_study_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_next_steps" ADD CONSTRAINT "case_study_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_why_enosis" ADD CONSTRAINT "case_study_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_why_enosis" ADD CONSTRAINT "case_study_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_service_glance" ADD CONSTRAINT "_case_study_v_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_service_glance" ADD CONSTRAINT "_case_study_v_blocks_service_glance_shared_block_id_c9f3b395_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_governance" ADD CONSTRAINT "_case_study_v_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_governance" ADD CONSTRAINT "_case_study_v_blocks_governance_shared_block_id_sha_dfa7d5a1_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_team_model" ADD CONSTRAINT "_case_study_v_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_team_model" ADD CONSTRAINT "_case_study_v_blocks_team_model_shared_block_id_sha_65841ff0_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_next_steps" ADD CONSTRAINT "_case_study_v_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_next_steps" ADD CONSTRAINT "_case_study_v_blocks_next_steps_shared_block_id_sha_e5a388b6_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_why_enosis" ADD CONSTRAINT "_case_study_v_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_why_enosis" ADD CONSTRAINT "_case_study_v_blocks_why_enosis_shared_block_id_sha_1ddea0e7_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_service_glance" ADD CONSTRAINT "article_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_service_glance" ADD CONSTRAINT "article_blocks_service_glance_shared_block_id_share_64354b8d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_governance" ADD CONSTRAINT "article_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_governance" ADD CONSTRAINT "article_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_team_model" ADD CONSTRAINT "article_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_team_model" ADD CONSTRAINT "article_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_next_steps" ADD CONSTRAINT "article_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_next_steps" ADD CONSTRAINT "article_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_why_enosis" ADD CONSTRAINT "article_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_why_enosis" ADD CONSTRAINT "article_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_service_glance" ADD CONSTRAINT "_article_v_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_service_glance" ADD CONSTRAINT "_article_v_blocks_service_glance_shared_block_id_sh_d5a94591_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_governance" ADD CONSTRAINT "_article_v_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_governance" ADD CONSTRAINT "_article_v_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_team_model" ADD CONSTRAINT "_article_v_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_team_model" ADD CONSTRAINT "_article_v_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_next_steps" ADD CONSTRAINT "_article_v_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_next_steps" ADD CONSTRAINT "_article_v_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_why_enosis" ADD CONSTRAINT "_article_v_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_why_enosis" ADD CONSTRAINT "_article_v_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_service_glance" ADD CONSTRAINT "page_blocks_service_glance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_service_glance" ADD CONSTRAINT "page_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_governance" ADD CONSTRAINT "page_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_governance" ADD CONSTRAINT "page_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_team_model" ADD CONSTRAINT "page_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_team_model" ADD CONSTRAINT "page_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_next_steps" ADD CONSTRAINT "page_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_next_steps" ADD CONSTRAINT "page_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_why_enosis" ADD CONSTRAINT "page_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_why_enosis" ADD CONSTRAINT "page_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_service_glance" ADD CONSTRAINT "_page_v_blocks_service_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_service_glance" ADD CONSTRAINT "_page_v_blocks_service_glance_shared_block_id_share_36151a0a_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_governance" ADD CONSTRAINT "_page_v_blocks_governance_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_governance" ADD CONSTRAINT "_page_v_blocks_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_team_model" ADD CONSTRAINT "_page_v_blocks_team_model_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_team_model" ADD CONSTRAINT "_page_v_blocks_team_model_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_next_steps" ADD CONSTRAINT "_page_v_blocks_next_steps_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_next_steps" ADD CONSTRAINT "_page_v_blocks_next_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_why_enosis" ADD CONSTRAINT "_page_v_blocks_why_enosis_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_why_enosis" ADD CONSTRAINT "_page_v_blocks_why_enosis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_category_blocks_service_glance_order_idx" ON "cms"."service_category_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "service_category_blocks_service_glance_parent_id_idx" ON "cms"."service_category_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_service_glance_path_idx" ON "cms"."service_category_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "service_category_blocks_service_glance_shared_block_idx" ON "cms"."service_category_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_governance_order_idx" ON "cms"."service_category_blocks_governance" USING btree ("_order");
  CREATE INDEX "service_category_blocks_governance_parent_id_idx" ON "cms"."service_category_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_governance_path_idx" ON "cms"."service_category_blocks_governance" USING btree ("_path");
  CREATE INDEX "service_category_blocks_governance_shared_block_idx" ON "cms"."service_category_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_team_model_order_idx" ON "cms"."service_category_blocks_team_model" USING btree ("_order");
  CREATE INDEX "service_category_blocks_team_model_parent_id_idx" ON "cms"."service_category_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_team_model_path_idx" ON "cms"."service_category_blocks_team_model" USING btree ("_path");
  CREATE INDEX "service_category_blocks_team_model_shared_block_idx" ON "cms"."service_category_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_next_steps_order_idx" ON "cms"."service_category_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "service_category_blocks_next_steps_parent_id_idx" ON "cms"."service_category_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_next_steps_path_idx" ON "cms"."service_category_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "service_category_blocks_next_steps_shared_block_idx" ON "cms"."service_category_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_why_enosis_order_idx" ON "cms"."service_category_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "service_category_blocks_why_enosis_parent_id_idx" ON "cms"."service_category_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_why_enosis_path_idx" ON "cms"."service_category_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "service_category_blocks_why_enosis_shared_block_idx" ON "cms"."service_category_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_service_glance_order_idx" ON "cms"."_service_category_v_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_service_glance_parent_id_idx" ON "cms"."_service_category_v_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_service_glance_path_idx" ON "cms"."_service_category_v_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_service_glance_shared_block_idx" ON "cms"."_service_category_v_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_governance_order_idx" ON "cms"."_service_category_v_blocks_governance" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_governance_parent_id_idx" ON "cms"."_service_category_v_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_governance_path_idx" ON "cms"."_service_category_v_blocks_governance" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_governance_shared_block_idx" ON "cms"."_service_category_v_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_team_model_order_idx" ON "cms"."_service_category_v_blocks_team_model" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_team_model_parent_id_idx" ON "cms"."_service_category_v_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_team_model_path_idx" ON "cms"."_service_category_v_blocks_team_model" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_team_model_shared_block_idx" ON "cms"."_service_category_v_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_next_steps_order_idx" ON "cms"."_service_category_v_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_next_steps_parent_id_idx" ON "cms"."_service_category_v_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_next_steps_path_idx" ON "cms"."_service_category_v_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_next_steps_shared_block_idx" ON "cms"."_service_category_v_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_why_enosis_order_idx" ON "cms"."_service_category_v_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_why_enosis_parent_id_idx" ON "cms"."_service_category_v_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_why_enosis_path_idx" ON "cms"."_service_category_v_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_why_enosis_shared_block_idx" ON "cms"."_service_category_v_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_service_glance_order_idx" ON "cms"."service_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "service_blocks_service_glance_parent_id_idx" ON "cms"."service_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_service_glance_path_idx" ON "cms"."service_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "service_blocks_service_glance_shared_block_idx" ON "cms"."service_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_governance_order_idx" ON "cms"."service_blocks_governance" USING btree ("_order");
  CREATE INDEX "service_blocks_governance_parent_id_idx" ON "cms"."service_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_governance_path_idx" ON "cms"."service_blocks_governance" USING btree ("_path");
  CREATE INDEX "service_blocks_governance_shared_block_idx" ON "cms"."service_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_team_model_order_idx" ON "cms"."service_blocks_team_model" USING btree ("_order");
  CREATE INDEX "service_blocks_team_model_parent_id_idx" ON "cms"."service_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_team_model_path_idx" ON "cms"."service_blocks_team_model" USING btree ("_path");
  CREATE INDEX "service_blocks_team_model_shared_block_idx" ON "cms"."service_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_next_steps_order_idx" ON "cms"."service_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "service_blocks_next_steps_parent_id_idx" ON "cms"."service_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_next_steps_path_idx" ON "cms"."service_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "service_blocks_next_steps_shared_block_idx" ON "cms"."service_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_why_enosis_order_idx" ON "cms"."service_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "service_blocks_why_enosis_parent_id_idx" ON "cms"."service_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_why_enosis_path_idx" ON "cms"."service_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "service_blocks_why_enosis_shared_block_idx" ON "cms"."service_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_service_glance_order_idx" ON "cms"."_service_v_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_service_glance_parent_id_idx" ON "cms"."_service_v_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_service_glance_path_idx" ON "cms"."_service_v_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_service_glance_shared_block_idx" ON "cms"."_service_v_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_governance_order_idx" ON "cms"."_service_v_blocks_governance" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_governance_parent_id_idx" ON "cms"."_service_v_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_governance_path_idx" ON "cms"."_service_v_blocks_governance" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_governance_shared_block_idx" ON "cms"."_service_v_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_team_model_order_idx" ON "cms"."_service_v_blocks_team_model" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_team_model_parent_id_idx" ON "cms"."_service_v_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_team_model_path_idx" ON "cms"."_service_v_blocks_team_model" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_team_model_shared_block_idx" ON "cms"."_service_v_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_next_steps_order_idx" ON "cms"."_service_v_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_next_steps_parent_id_idx" ON "cms"."_service_v_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_next_steps_path_idx" ON "cms"."_service_v_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_next_steps_shared_block_idx" ON "cms"."_service_v_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_why_enosis_order_idx" ON "cms"."_service_v_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_why_enosis_parent_id_idx" ON "cms"."_service_v_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_why_enosis_path_idx" ON "cms"."_service_v_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_why_enosis_shared_block_idx" ON "cms"."_service_v_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_service_glance_order_idx" ON "cms"."industry_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "industry_blocks_service_glance_parent_id_idx" ON "cms"."industry_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_service_glance_path_idx" ON "cms"."industry_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "industry_blocks_service_glance_shared_block_idx" ON "cms"."industry_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_governance_order_idx" ON "cms"."industry_blocks_governance" USING btree ("_order");
  CREATE INDEX "industry_blocks_governance_parent_id_idx" ON "cms"."industry_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_governance_path_idx" ON "cms"."industry_blocks_governance" USING btree ("_path");
  CREATE INDEX "industry_blocks_governance_shared_block_idx" ON "cms"."industry_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_team_model_order_idx" ON "cms"."industry_blocks_team_model" USING btree ("_order");
  CREATE INDEX "industry_blocks_team_model_parent_id_idx" ON "cms"."industry_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_team_model_path_idx" ON "cms"."industry_blocks_team_model" USING btree ("_path");
  CREATE INDEX "industry_blocks_team_model_shared_block_idx" ON "cms"."industry_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_next_steps_order_idx" ON "cms"."industry_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "industry_blocks_next_steps_parent_id_idx" ON "cms"."industry_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_next_steps_path_idx" ON "cms"."industry_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "industry_blocks_next_steps_shared_block_idx" ON "cms"."industry_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_why_enosis_order_idx" ON "cms"."industry_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "industry_blocks_why_enosis_parent_id_idx" ON "cms"."industry_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_why_enosis_path_idx" ON "cms"."industry_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "industry_blocks_why_enosis_shared_block_idx" ON "cms"."industry_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_service_glance_order_idx" ON "cms"."_industry_v_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_service_glance_parent_id_idx" ON "cms"."_industry_v_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_service_glance_path_idx" ON "cms"."_industry_v_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_service_glance_shared_block_idx" ON "cms"."_industry_v_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_governance_order_idx" ON "cms"."_industry_v_blocks_governance" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_governance_parent_id_idx" ON "cms"."_industry_v_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_governance_path_idx" ON "cms"."_industry_v_blocks_governance" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_governance_shared_block_idx" ON "cms"."_industry_v_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_team_model_order_idx" ON "cms"."_industry_v_blocks_team_model" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_team_model_parent_id_idx" ON "cms"."_industry_v_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_team_model_path_idx" ON "cms"."_industry_v_blocks_team_model" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_team_model_shared_block_idx" ON "cms"."_industry_v_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_next_steps_order_idx" ON "cms"."_industry_v_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_next_steps_parent_id_idx" ON "cms"."_industry_v_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_next_steps_path_idx" ON "cms"."_industry_v_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_next_steps_shared_block_idx" ON "cms"."_industry_v_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_why_enosis_order_idx" ON "cms"."_industry_v_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_why_enosis_parent_id_idx" ON "cms"."_industry_v_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_why_enosis_path_idx" ON "cms"."_industry_v_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_why_enosis_shared_block_idx" ON "cms"."_industry_v_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_service_glance_order_idx" ON "cms"."case_study_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "case_study_blocks_service_glance_parent_id_idx" ON "cms"."case_study_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_service_glance_path_idx" ON "cms"."case_study_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "case_study_blocks_service_glance_shared_block_idx" ON "cms"."case_study_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_governance_order_idx" ON "cms"."case_study_blocks_governance" USING btree ("_order");
  CREATE INDEX "case_study_blocks_governance_parent_id_idx" ON "cms"."case_study_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_governance_path_idx" ON "cms"."case_study_blocks_governance" USING btree ("_path");
  CREATE INDEX "case_study_blocks_governance_shared_block_idx" ON "cms"."case_study_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_team_model_order_idx" ON "cms"."case_study_blocks_team_model" USING btree ("_order");
  CREATE INDEX "case_study_blocks_team_model_parent_id_idx" ON "cms"."case_study_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_team_model_path_idx" ON "cms"."case_study_blocks_team_model" USING btree ("_path");
  CREATE INDEX "case_study_blocks_team_model_shared_block_idx" ON "cms"."case_study_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_next_steps_order_idx" ON "cms"."case_study_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "case_study_blocks_next_steps_parent_id_idx" ON "cms"."case_study_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_next_steps_path_idx" ON "cms"."case_study_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "case_study_blocks_next_steps_shared_block_idx" ON "cms"."case_study_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_why_enosis_order_idx" ON "cms"."case_study_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "case_study_blocks_why_enosis_parent_id_idx" ON "cms"."case_study_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_why_enosis_path_idx" ON "cms"."case_study_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "case_study_blocks_why_enosis_shared_block_idx" ON "cms"."case_study_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_service_glance_order_idx" ON "cms"."_case_study_v_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_service_glance_parent_id_idx" ON "cms"."_case_study_v_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_service_glance_path_idx" ON "cms"."_case_study_v_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_service_glance_shared_block_idx" ON "cms"."_case_study_v_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_governance_order_idx" ON "cms"."_case_study_v_blocks_governance" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_governance_parent_id_idx" ON "cms"."_case_study_v_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_governance_path_idx" ON "cms"."_case_study_v_blocks_governance" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_governance_shared_block_idx" ON "cms"."_case_study_v_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_team_model_order_idx" ON "cms"."_case_study_v_blocks_team_model" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_team_model_parent_id_idx" ON "cms"."_case_study_v_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_team_model_path_idx" ON "cms"."_case_study_v_blocks_team_model" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_team_model_shared_block_idx" ON "cms"."_case_study_v_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_next_steps_order_idx" ON "cms"."_case_study_v_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_next_steps_parent_id_idx" ON "cms"."_case_study_v_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_next_steps_path_idx" ON "cms"."_case_study_v_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_next_steps_shared_block_idx" ON "cms"."_case_study_v_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_why_enosis_order_idx" ON "cms"."_case_study_v_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_why_enosis_parent_id_idx" ON "cms"."_case_study_v_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_why_enosis_path_idx" ON "cms"."_case_study_v_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_why_enosis_shared_block_idx" ON "cms"."_case_study_v_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_service_glance_order_idx" ON "cms"."article_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "article_blocks_service_glance_parent_id_idx" ON "cms"."article_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_service_glance_path_idx" ON "cms"."article_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "article_blocks_service_glance_shared_block_idx" ON "cms"."article_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_governance_order_idx" ON "cms"."article_blocks_governance" USING btree ("_order");
  CREATE INDEX "article_blocks_governance_parent_id_idx" ON "cms"."article_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_governance_path_idx" ON "cms"."article_blocks_governance" USING btree ("_path");
  CREATE INDEX "article_blocks_governance_shared_block_idx" ON "cms"."article_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_team_model_order_idx" ON "cms"."article_blocks_team_model" USING btree ("_order");
  CREATE INDEX "article_blocks_team_model_parent_id_idx" ON "cms"."article_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_team_model_path_idx" ON "cms"."article_blocks_team_model" USING btree ("_path");
  CREATE INDEX "article_blocks_team_model_shared_block_idx" ON "cms"."article_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_next_steps_order_idx" ON "cms"."article_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "article_blocks_next_steps_parent_id_idx" ON "cms"."article_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_next_steps_path_idx" ON "cms"."article_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "article_blocks_next_steps_shared_block_idx" ON "cms"."article_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_why_enosis_order_idx" ON "cms"."article_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "article_blocks_why_enosis_parent_id_idx" ON "cms"."article_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_why_enosis_path_idx" ON "cms"."article_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "article_blocks_why_enosis_shared_block_idx" ON "cms"."article_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_service_glance_order_idx" ON "cms"."_article_v_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_service_glance_parent_id_idx" ON "cms"."_article_v_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_service_glance_path_idx" ON "cms"."_article_v_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_service_glance_shared_block_idx" ON "cms"."_article_v_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_governance_order_idx" ON "cms"."_article_v_blocks_governance" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_governance_parent_id_idx" ON "cms"."_article_v_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_governance_path_idx" ON "cms"."_article_v_blocks_governance" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_governance_shared_block_idx" ON "cms"."_article_v_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_team_model_order_idx" ON "cms"."_article_v_blocks_team_model" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_team_model_parent_id_idx" ON "cms"."_article_v_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_team_model_path_idx" ON "cms"."_article_v_blocks_team_model" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_team_model_shared_block_idx" ON "cms"."_article_v_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_next_steps_order_idx" ON "cms"."_article_v_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_next_steps_parent_id_idx" ON "cms"."_article_v_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_next_steps_path_idx" ON "cms"."_article_v_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_next_steps_shared_block_idx" ON "cms"."_article_v_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_why_enosis_order_idx" ON "cms"."_article_v_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_why_enosis_parent_id_idx" ON "cms"."_article_v_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_why_enosis_path_idx" ON "cms"."_article_v_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_why_enosis_shared_block_idx" ON "cms"."_article_v_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_service_glance_order_idx" ON "cms"."page_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "page_blocks_service_glance_parent_id_idx" ON "cms"."page_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_service_glance_path_idx" ON "cms"."page_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "page_blocks_service_glance_shared_block_idx" ON "cms"."page_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_governance_order_idx" ON "cms"."page_blocks_governance" USING btree ("_order");
  CREATE INDEX "page_blocks_governance_parent_id_idx" ON "cms"."page_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_governance_path_idx" ON "cms"."page_blocks_governance" USING btree ("_path");
  CREATE INDEX "page_blocks_governance_shared_block_idx" ON "cms"."page_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_team_model_order_idx" ON "cms"."page_blocks_team_model" USING btree ("_order");
  CREATE INDEX "page_blocks_team_model_parent_id_idx" ON "cms"."page_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_team_model_path_idx" ON "cms"."page_blocks_team_model" USING btree ("_path");
  CREATE INDEX "page_blocks_team_model_shared_block_idx" ON "cms"."page_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_next_steps_order_idx" ON "cms"."page_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "page_blocks_next_steps_parent_id_idx" ON "cms"."page_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_next_steps_path_idx" ON "cms"."page_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "page_blocks_next_steps_shared_block_idx" ON "cms"."page_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_why_enosis_order_idx" ON "cms"."page_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "page_blocks_why_enosis_parent_id_idx" ON "cms"."page_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_why_enosis_path_idx" ON "cms"."page_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "page_blocks_why_enosis_shared_block_idx" ON "cms"."page_blocks_why_enosis" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_service_glance_order_idx" ON "cms"."_page_v_blocks_service_glance" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_service_glance_parent_id_idx" ON "cms"."_page_v_blocks_service_glance" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_service_glance_path_idx" ON "cms"."_page_v_blocks_service_glance" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_service_glance_shared_block_idx" ON "cms"."_page_v_blocks_service_glance" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_governance_order_idx" ON "cms"."_page_v_blocks_governance" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_governance_parent_id_idx" ON "cms"."_page_v_blocks_governance" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_governance_path_idx" ON "cms"."_page_v_blocks_governance" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_governance_shared_block_idx" ON "cms"."_page_v_blocks_governance" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_team_model_order_idx" ON "cms"."_page_v_blocks_team_model" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_team_model_parent_id_idx" ON "cms"."_page_v_blocks_team_model" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_team_model_path_idx" ON "cms"."_page_v_blocks_team_model" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_team_model_shared_block_idx" ON "cms"."_page_v_blocks_team_model" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_next_steps_order_idx" ON "cms"."_page_v_blocks_next_steps" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_next_steps_parent_id_idx" ON "cms"."_page_v_blocks_next_steps" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_next_steps_path_idx" ON "cms"."_page_v_blocks_next_steps" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_next_steps_shared_block_idx" ON "cms"."_page_v_blocks_next_steps" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_why_enosis_order_idx" ON "cms"."_page_v_blocks_why_enosis" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_why_enosis_parent_id_idx" ON "cms"."_page_v_blocks_why_enosis" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_why_enosis_path_idx" ON "cms"."_page_v_blocks_why_enosis" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_why_enosis_shared_block_idx" ON "cms"."_page_v_blocks_why_enosis" USING btree ("shared_block_id");`)
  await db.execute(sql`SELECT cms.restrict_shared_block_fks()`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."service_category_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_category_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_category_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_category_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_category_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_blocks_service_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_blocks_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_blocks_team_model" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_blocks_next_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_blocks_why_enosis" DISABLE ROW LEVEL SECURITY;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_category_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_category_v_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."service_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."_service_v_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."industry_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."_industry_v_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."case_study_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."_case_study_v_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."article_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."_article_v_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."page_blocks_why_enosis" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_service_glance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_governance" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_team_model" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_next_steps" CASCADE;
  DROP TABLE IF EXISTS "cms"."_page_v_blocks_why_enosis" CASCADE;
  ALTER TABLE "cms"."service" ALTER COLUMN "template_key" SET DATA TYPE text;
  UPDATE "cms"."service" SET "template_key" = CASE "template_key" WHEN 'service-quickstart' THEN 'service-conversion' WHEN 'service-engagement' THEN 'service-conversion' WHEN 'service-technical' THEN 'service-technical' ELSE "template_key" END;
  DROP TYPE "cms"."enum_service_template_key";
  CREATE TYPE "cms"."enum_service_template_key" AS ENUM('service-standard', 'service-technical', 'service-conversion');
  ALTER TABLE "cms"."service" ALTER COLUMN "template_key" SET DATA TYPE "cms"."enum_service_template_key" USING "template_key"::"cms"."enum_service_template_key";
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DATA TYPE text;
  UPDATE "cms"."service" SET "variant" = CASE "variant" WHEN 'quickstart' THEN 'conversion' WHEN 'engagement' THEN 'conversion' WHEN 'technical' THEN 'technical' ELSE "variant" END;
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DEFAULT 'standard'::text;
  DROP TYPE "cms"."enum_service_variant";
  CREATE TYPE "cms"."enum_service_variant" AS ENUM('standard', 'technical', 'conversion');
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DEFAULT 'standard'::"cms"."enum_service_variant";
  ALTER TABLE "cms"."service" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_service_variant" USING "variant"::"cms"."enum_service_variant";
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_template_key" SET DATA TYPE text;
  UPDATE "cms"."_service_v" SET "version_template_key" = CASE "version_template_key" WHEN 'service-quickstart' THEN 'service-conversion' WHEN 'service-engagement' THEN 'service-conversion' WHEN 'service-technical' THEN 'service-technical' ELSE "version_template_key" END;
  DROP TYPE "cms"."enum__service_v_version_template_key";
  CREATE TYPE "cms"."enum__service_v_version_template_key" AS ENUM('service-standard', 'service-technical', 'service-conversion');
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_template_key" SET DATA TYPE "cms"."enum__service_v_version_template_key" USING "version_template_key"::"cms"."enum__service_v_version_template_key";
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DATA TYPE text;
  UPDATE "cms"."_service_v" SET "version_variant" = CASE "version_variant" WHEN 'quickstart' THEN 'conversion' WHEN 'engagement' THEN 'conversion' WHEN 'technical' THEN 'technical' ELSE "version_variant" END;
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DEFAULT 'standard'::text;
  DROP TYPE "cms"."enum__service_v_version_variant";
  CREATE TYPE "cms"."enum__service_v_version_variant" AS ENUM('standard', 'technical', 'conversion');
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DEFAULT 'standard'::"cms"."enum__service_v_version_variant";
  ALTER TABLE "cms"."_service_v" ALTER COLUMN "version_variant" SET DATA TYPE "cms"."enum__service_v_version_variant" USING "version_variant"::"cms"."enum__service_v_version_variant";
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "cms"."enum_shared_block_type";
  CREATE TYPE "cms"."enum_shared_block_type" AS ENUM('direct_summary', 'challenges', 'offering', 'outcomes', 'capabilities', 'approach', 'deliverables', 'scope_boundaries', 'who_its_for', 'tech_stack', 'comparison_table', 'engagement_models', 'use_cases', 'faq', 'stats', 'hero', 'cta_block', 'related_services', 'related_industries', 'related_insights', 'case_cards', 'rich_text', 'legal_text', 'article_body', 'office_list', 'contact_details', 'testimonial', 'team_grid', 'proof_strip', 'offer_variants', 'media_text', 'entity_cards');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE "cms"."enum_shared_block_type" USING "type"::"cms"."enum_shared_block_type";
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE "cms"."enum_shared_block_variant";
  CREATE TYPE "cms"."enum_shared_block_variant" AS ENUM('standard', 'callout', 'pairs', 'list', 'two-column', 'numbered', 'grouped', 'grid', 'table', 'steps', 'timeline', 'checklist', 'cards', 'inline', 'accordion', 'plain', 'row', 'compact', 'band', 'links', 'path', 'featured', 'prose', 'left', 'right');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_shared_block_variant" USING "variant"::"cms"."enum_shared_block_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_category_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_category_v_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum_service_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum__service_v_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum_industry_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum__industry_v_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum_case_study_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum__case_study_v_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum_article_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum__article_v_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum_page_blocks_why_enosis_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_service_glance_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_governance_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_team_model_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_next_steps_variant";
  DROP TYPE IF EXISTS "cms"."enum__page_v_blocks_why_enosis_variant";`)
}
