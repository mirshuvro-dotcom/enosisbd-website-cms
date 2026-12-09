import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum_service_category_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum_service_category_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum_service_category_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum_service_category_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum_service_category_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum_service_category_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum_service_category_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_service_category_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum_service_category_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_service_category_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum_service_category_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum__service_category_v_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum__service_category_v_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum__service_category_v_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum__service_category_v_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum__service_category_v_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum__service_category_v_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum__service_category_v_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum__service_category_v_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__service_category_v_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum__service_category_v_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__service_category_v_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum__service_category_v_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum_service_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum_service_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum_service_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum_service_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum_service_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum_service_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum_service_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum_service_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_service_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum_service_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_service_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum_service_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum__service_v_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum__service_v_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum__service_v_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum__service_v_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum__service_v_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum__service_v_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum__service_v_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum__service_v_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__service_v_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum__service_v_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__service_v_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum__service_v_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum_industry_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum_industry_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum_industry_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum_industry_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum_industry_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum_industry_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum_industry_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum_industry_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_industry_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum_industry_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_industry_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum_industry_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum__industry_v_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum__industry_v_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum__industry_v_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum__industry_v_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum__industry_v_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum__industry_v_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum__industry_v_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum__industry_v_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__industry_v_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum__industry_v_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__industry_v_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum__industry_v_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum_case_study_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum_case_study_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum_case_study_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum_case_study_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum_case_study_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum_case_study_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum_case_study_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum_case_study_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_case_study_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum_case_study_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_case_study_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum_case_study_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum__case_study_v_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum__case_study_v_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum__case_study_v_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum__case_study_v_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum__case_study_v_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum__case_study_v_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum__case_study_v_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum__case_study_v_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__case_study_v_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum__case_study_v_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__case_study_v_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum__case_study_v_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum_article_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum_article_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum_article_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum_article_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum_article_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum_article_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum_article_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum_article_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_article_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum_article_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_article_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum_article_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum__article_v_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum__article_v_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum__article_v_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum__article_v_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum__article_v_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum__article_v_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum__article_v_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum__article_v_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__article_v_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum__article_v_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__article_v_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum__article_v_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum_page_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum_page_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum_page_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum_page_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum_page_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum_page_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum_page_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum_page_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_page_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum_page_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum_page_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum_page_blocks_use_cases_variant" AS ENUM('cards', 'list');
  CREATE TYPE "cms"."enum__page_v_blocks_direct_summary_variant" AS ENUM('standard', 'callout');
  CREATE TYPE "cms"."enum__page_v_blocks_offering_variant" AS ENUM('standard', 'two-column');
  CREATE TYPE "cms"."enum__page_v_blocks_outcomes_variant" AS ENUM('list', 'numbered');
  CREATE TYPE "cms"."enum__page_v_blocks_capabilities_variant" AS ENUM('grouped', 'grid', 'table');
  CREATE TYPE "cms"."enum__page_v_blocks_approach_variant" AS ENUM('steps', 'timeline');
  CREATE TYPE "cms"."enum__page_v_blocks_deliverables_variant" AS ENUM('checklist', 'cards');
  CREATE TYPE "cms"."enum__page_v_blocks_scope_boundaries_variant" AS ENUM('two-column');
  CREATE TYPE "cms"."enum__page_v_blocks_who_its_for_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__page_v_blocks_tech_stack_variant" AS ENUM('grouped', 'inline');
  CREATE TYPE "cms"."enum__page_v_blocks_comparison_table_variant" AS ENUM('standard');
  CREATE TYPE "cms"."enum__page_v_blocks_engagement_models_variant" AS ENUM('cards', 'table');
  CREATE TYPE "cms"."enum__page_v_blocks_use_cases_variant" AS ENUM('cards', 'list');
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'direct_summary' BEFORE 'challenges';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'offering';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'outcomes';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'capabilities';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'approach';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'deliverables';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'scope_boundaries';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'who_its_for';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'tech_stack';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'comparison_table';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'engagement_models';
  ALTER TYPE "cms"."enum_shared_block_type" ADD VALUE 'use_cases';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'standard' BEFORE 'pairs';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'callout' BEFORE 'pairs';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'two-column';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'numbered';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'grouped';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'grid';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'table';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'steps';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'timeline';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'checklist';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'cards';
  ALTER TYPE "cms"."enum_shared_block_variant" ADD VALUE 'inline';
  CREATE TABLE "cms"."service_category_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_category_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_category_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."service_category_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."service_category_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."service_category_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."service_category_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."service_category_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_category_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."service_category_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_category_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."service_category_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_category_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_service_category_v_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_category_v_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."service_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."service_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."service_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."service_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."service_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."service_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."service_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."service_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."service_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_service_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_service_v_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_v_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_service_v_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_service_v_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."_service_v_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."_service_v_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."_service_v_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_v_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_service_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_service_v_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_service_v_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__service_v_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."industry_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."industry_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."industry_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."industry_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."industry_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."industry_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."industry_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."industry_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."industry_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."industry_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."industry_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."industry_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_industry_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_industry_v_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__industry_v_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."case_study_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."case_study_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."case_study_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."case_study_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."case_study_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."case_study_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."case_study_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."case_study_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."case_study_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."case_study_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."case_study_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."case_study_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_case_study_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_case_study_v_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__case_study_v_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."article_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."article_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."article_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."article_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."article_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."article_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."article_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."article_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."article_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."article_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."article_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."article_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_article_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_article_v_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_article_v_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_article_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_article_v_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_article_v_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."_article_v_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."_article_v_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."_article_v_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_article_v_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_article_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_article_v_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_article_v_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__article_v_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."page_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."page_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."page_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."page_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."page_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."page_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."page_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."page_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."page_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."page_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."page_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."page_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "cms"."enum_page_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_page_v_blocks_direct_summary" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_direct_summary_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_page_v_blocks_offering" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_offering_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_page_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_outcomes_variant" DEFAULT 'list',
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
  
  CREATE TABLE "cms"."_page_v_blocks_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_capabilities_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_page_v_blocks_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_approach_variant" DEFAULT 'steps',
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
  
  CREATE TABLE "cms"."_page_v_blocks_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_deliverables_variant" DEFAULT 'checklist',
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
  
  CREATE TABLE "cms"."_page_v_blocks_scope_boundaries" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_scope_boundaries_variant" DEFAULT 'two-column',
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
  
  CREATE TABLE "cms"."_page_v_blocks_who_its_for" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_who_its_for_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_page_v_blocks_tech_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_tech_stack_variant" DEFAULT 'grouped',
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
  
  CREATE TABLE "cms"."_page_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_comparison_table_variant" DEFAULT 'standard',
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
  
  CREATE TABLE "cms"."_page_v_blocks_engagement_models" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_engagement_models_variant" DEFAULT 'cards',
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
  
  CREATE TABLE "cms"."_page_v_blocks_use_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"variant" "cms"."enum__page_v_blocks_use_cases_variant" DEFAULT 'cards',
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
  
  ALTER TABLE "cms"."service_category_blocks_direct_summary" ADD CONSTRAINT "service_category_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_direct_summary" ADD CONSTRAINT "service_category_blocks_direct_summary_shared_block_e8d7ca8b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_offering" ADD CONSTRAINT "service_category_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_offering" ADD CONSTRAINT "service_category_blocks_offering_shared_block_id_sh_0f1633cf_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_outcomes" ADD CONSTRAINT "service_category_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_outcomes" ADD CONSTRAINT "service_category_blocks_outcomes_shared_block_id_sh_9462af8e_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_capabilities" ADD CONSTRAINT "service_category_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_capabilities" ADD CONSTRAINT "service_category_blocks_capabilities_shared_block_i_98359573_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_approach" ADD CONSTRAINT "service_category_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_approach" ADD CONSTRAINT "service_category_blocks_approach_shared_block_id_sh_0b149c8d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_deliverables" ADD CONSTRAINT "service_category_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_deliverables" ADD CONSTRAINT "service_category_blocks_deliverables_shared_block_i_8c3c3f2f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_scope_boundaries" ADD CONSTRAINT "service_category_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_scope_boundaries" ADD CONSTRAINT "service_category_blocks_scope_boundaries_shared_blo_521e1a48_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_who_its_for" ADD CONSTRAINT "service_category_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_who_its_for" ADD CONSTRAINT "service_category_blocks_who_its_for_shared_block_id_3794e070_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_tech_stack" ADD CONSTRAINT "service_category_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_tech_stack" ADD CONSTRAINT "service_category_blocks_tech_stack_shared_block_id__a03a2b90_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_comparison_table" ADD CONSTRAINT "service_category_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_comparison_table" ADD CONSTRAINT "service_category_blocks_comparison_table_shared_blo_3fe9d997_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_engagement_models" ADD CONSTRAINT "service_category_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_engagement_models" ADD CONSTRAINT "service_category_blocks_engagement_models_shared_bl_15e2ccfd_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_use_cases" ADD CONSTRAINT "service_category_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category_blocks_use_cases" ADD CONSTRAINT "service_category_blocks_use_cases_shared_block_id_s_dccb26e8_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_direct_summary" ADD CONSTRAINT "_service_category_v_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_direct_summary" ADD CONSTRAINT "_service_category_v_blocks_direct_summary_shared_bl_43b7b2ad_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_offering" ADD CONSTRAINT "_service_category_v_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_offering" ADD CONSTRAINT "_service_category_v_blocks_offering_shared_block_id_a26995fd_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_outcomes" ADD CONSTRAINT "_service_category_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_outcomes" ADD CONSTRAINT "_service_category_v_blocks_outcomes_shared_block_id_fd7e7c0c_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_capabilities" ADD CONSTRAINT "_service_category_v_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_capabilities" ADD CONSTRAINT "_service_category_v_blocks_capabilities_shared_bloc_1e33a69d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_approach" ADD CONSTRAINT "_service_category_v_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_approach" ADD CONSTRAINT "_service_category_v_blocks_approach_shared_block_id_9815d09f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_deliverables" ADD CONSTRAINT "_service_category_v_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_deliverables" ADD CONSTRAINT "_service_category_v_blocks_deliverables_shared_bloc_0734192d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_scope_boundaries" ADD CONSTRAINT "_service_category_v_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_scope_boundaries" ADD CONSTRAINT "_service_category_v_blocks_scope_boundaries_shared__2b3fea0a_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_who_its_for" ADD CONSTRAINT "_service_category_v_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_who_its_for" ADD CONSTRAINT "_service_category_v_blocks_who_its_for_shared_block_d8df0bb2_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_tech_stack" ADD CONSTRAINT "_service_category_v_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_tech_stack" ADD CONSTRAINT "_service_category_v_blocks_tech_stack_shared_block__b4dcf7ca_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_comparison_table" ADD CONSTRAINT "_service_category_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_comparison_table" ADD CONSTRAINT "_service_category_v_blocks_comparison_table_shared__c0c8fb05_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_engagement_models" ADD CONSTRAINT "_service_category_v_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_engagement_models" ADD CONSTRAINT "_service_category_v_blocks_engagement_models_shared_01905b33_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_use_cases" ADD CONSTRAINT "_service_category_v_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_blocks_use_cases" ADD CONSTRAINT "_service_category_v_blocks_use_cases_shared_block_i_fd918b3e_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_direct_summary" ADD CONSTRAINT "service_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_direct_summary" ADD CONSTRAINT "service_blocks_direct_summary_shared_block_id_share_80d1d2ec_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_offering" ADD CONSTRAINT "service_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_offering" ADD CONSTRAINT "service_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_outcomes" ADD CONSTRAINT "service_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_outcomes" ADD CONSTRAINT "service_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_capabilities" ADD CONSTRAINT "service_blocks_capabilities_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_capabilities" ADD CONSTRAINT "service_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_approach" ADD CONSTRAINT "service_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_approach" ADD CONSTRAINT "service_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_deliverables" ADD CONSTRAINT "service_blocks_deliverables_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_deliverables" ADD CONSTRAINT "service_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_scope_boundaries" ADD CONSTRAINT "service_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_scope_boundaries" ADD CONSTRAINT "service_blocks_scope_boundaries_shared_block_id_sha_3d2ceb27_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_who_its_for" ADD CONSTRAINT "service_blocks_who_its_for_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_who_its_for" ADD CONSTRAINT "service_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_tech_stack" ADD CONSTRAINT "service_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_tech_stack" ADD CONSTRAINT "service_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_comparison_table" ADD CONSTRAINT "service_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_comparison_table" ADD CONSTRAINT "service_blocks_comparison_table_shared_block_id_sha_1532ffc4_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_engagement_models" ADD CONSTRAINT "service_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_engagement_models" ADD CONSTRAINT "service_blocks_engagement_models_shared_block_id_sh_a36f4a8c_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_use_cases" ADD CONSTRAINT "service_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_blocks_use_cases" ADD CONSTRAINT "service_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_direct_summary" ADD CONSTRAINT "_service_v_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_direct_summary" ADD CONSTRAINT "_service_v_blocks_direct_summary_shared_block_id_sh_031b9c90_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_offering" ADD CONSTRAINT "_service_v_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_offering" ADD CONSTRAINT "_service_v_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_outcomes" ADD CONSTRAINT "_service_v_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_outcomes" ADD CONSTRAINT "_service_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_capabilities" ADD CONSTRAINT "_service_v_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_capabilities" ADD CONSTRAINT "_service_v_blocks_capabilities_shared_block_id_shar_85b74290_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_approach" ADD CONSTRAINT "_service_v_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_approach" ADD CONSTRAINT "_service_v_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_deliverables" ADD CONSTRAINT "_service_v_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_deliverables" ADD CONSTRAINT "_service_v_blocks_deliverables_shared_block_id_shar_d77a9710_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_scope_boundaries" ADD CONSTRAINT "_service_v_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_scope_boundaries" ADD CONSTRAINT "_service_v_blocks_scope_boundaries_shared_block_id__6bfba093_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_who_its_for" ADD CONSTRAINT "_service_v_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_who_its_for" ADD CONSTRAINT "_service_v_blocks_who_its_for_shared_block_id_share_fc8ef299_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_tech_stack" ADD CONSTRAINT "_service_v_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_tech_stack" ADD CONSTRAINT "_service_v_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_comparison_table" ADD CONSTRAINT "_service_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_comparison_table" ADD CONSTRAINT "_service_v_blocks_comparison_table_shared_block_id__eb9eccb0_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_engagement_models" ADD CONSTRAINT "_service_v_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_engagement_models" ADD CONSTRAINT "_service_v_blocks_engagement_models_shared_block_id_3ce0ce78_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_use_cases" ADD CONSTRAINT "_service_v_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_blocks_use_cases" ADD CONSTRAINT "_service_v_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_direct_summary" ADD CONSTRAINT "industry_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_direct_summary" ADD CONSTRAINT "industry_blocks_direct_summary_shared_block_id_shar_b12d8205_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_offering" ADD CONSTRAINT "industry_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_offering" ADD CONSTRAINT "industry_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_outcomes" ADD CONSTRAINT "industry_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_outcomes" ADD CONSTRAINT "industry_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_capabilities" ADD CONSTRAINT "industry_blocks_capabilities_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_capabilities" ADD CONSTRAINT "industry_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_approach" ADD CONSTRAINT "industry_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_approach" ADD CONSTRAINT "industry_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_deliverables" ADD CONSTRAINT "industry_blocks_deliverables_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_deliverables" ADD CONSTRAINT "industry_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_scope_boundaries" ADD CONSTRAINT "industry_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_scope_boundaries" ADD CONSTRAINT "industry_blocks_scope_boundaries_shared_block_id_sh_c9c771a2_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_who_its_for" ADD CONSTRAINT "industry_blocks_who_its_for_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_who_its_for" ADD CONSTRAINT "industry_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_tech_stack" ADD CONSTRAINT "industry_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_tech_stack" ADD CONSTRAINT "industry_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_comparison_table" ADD CONSTRAINT "industry_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_comparison_table" ADD CONSTRAINT "industry_blocks_comparison_table_shared_block_id_sh_edce3bbd_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_engagement_models" ADD CONSTRAINT "industry_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_engagement_models" ADD CONSTRAINT "industry_blocks_engagement_models_shared_block_id_s_0b205ebb_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_use_cases" ADD CONSTRAINT "industry_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_blocks_use_cases" ADD CONSTRAINT "industry_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_direct_summary" ADD CONSTRAINT "_industry_v_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_direct_summary" ADD CONSTRAINT "_industry_v_blocks_direct_summary_shared_block_id_s_d95bcef7_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_offering" ADD CONSTRAINT "_industry_v_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_offering" ADD CONSTRAINT "_industry_v_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_outcomes" ADD CONSTRAINT "_industry_v_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_outcomes" ADD CONSTRAINT "_industry_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_capabilities" ADD CONSTRAINT "_industry_v_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_capabilities" ADD CONSTRAINT "_industry_v_blocks_capabilities_shared_block_id_sha_dbd0c23f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_approach" ADD CONSTRAINT "_industry_v_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_approach" ADD CONSTRAINT "_industry_v_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_deliverables" ADD CONSTRAINT "_industry_v_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_deliverables" ADD CONSTRAINT "_industry_v_blocks_deliverables_shared_block_id_sha_e54aed0b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_scope_boundaries" ADD CONSTRAINT "_industry_v_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_scope_boundaries" ADD CONSTRAINT "_industry_v_blocks_scope_boundaries_shared_block_id_04f6eb5c_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_who_its_for" ADD CONSTRAINT "_industry_v_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_who_its_for" ADD CONSTRAINT "_industry_v_blocks_who_its_for_shared_block_id_shar_e1c0a314_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_tech_stack" ADD CONSTRAINT "_industry_v_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_tech_stack" ADD CONSTRAINT "_industry_v_blocks_tech_stack_shared_block_id_share_39d358a4_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_comparison_table" ADD CONSTRAINT "_industry_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_comparison_table" ADD CONSTRAINT "_industry_v_blocks_comparison_table_shared_block_id_481a883b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_engagement_models" ADD CONSTRAINT "_industry_v_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_engagement_models" ADD CONSTRAINT "_industry_v_blocks_engagement_models_shared_block_i_45847221_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_use_cases" ADD CONSTRAINT "_industry_v_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_blocks_use_cases" ADD CONSTRAINT "_industry_v_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_direct_summary" ADD CONSTRAINT "case_study_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_direct_summary" ADD CONSTRAINT "case_study_blocks_direct_summary_shared_block_id_sh_1a9db72d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_offering" ADD CONSTRAINT "case_study_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_offering" ADD CONSTRAINT "case_study_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_outcomes" ADD CONSTRAINT "case_study_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_outcomes" ADD CONSTRAINT "case_study_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_capabilities" ADD CONSTRAINT "case_study_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_capabilities" ADD CONSTRAINT "case_study_blocks_capabilities_shared_block_id_shar_b55bf71d_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_approach" ADD CONSTRAINT "case_study_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_approach" ADD CONSTRAINT "case_study_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_deliverables" ADD CONSTRAINT "case_study_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_deliverables" ADD CONSTRAINT "case_study_blocks_deliverables_shared_block_id_shar_9e5c69ad_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_scope_boundaries" ADD CONSTRAINT "case_study_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_scope_boundaries" ADD CONSTRAINT "case_study_blocks_scope_boundaries_shared_block_id__f6bcc28a_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_who_its_for" ADD CONSTRAINT "case_study_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_who_its_for" ADD CONSTRAINT "case_study_blocks_who_its_for_shared_block_id_share_a1a9c932_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_tech_stack" ADD CONSTRAINT "case_study_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_tech_stack" ADD CONSTRAINT "case_study_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_comparison_table" ADD CONSTRAINT "case_study_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_comparison_table" ADD CONSTRAINT "case_study_blocks_comparison_table_shared_block_id__8c45d385_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_engagement_models" ADD CONSTRAINT "case_study_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_engagement_models" ADD CONSTRAINT "case_study_blocks_engagement_models_shared_block_id_d7192cb3_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_use_cases" ADD CONSTRAINT "case_study_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_blocks_use_cases" ADD CONSTRAINT "case_study_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_direct_summary" ADD CONSTRAINT "_case_study_v_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_direct_summary" ADD CONSTRAINT "_case_study_v_blocks_direct_summary_shared_block_id_a0db656f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_offering" ADD CONSTRAINT "_case_study_v_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_offering" ADD CONSTRAINT "_case_study_v_blocks_offering_shared_block_id_share_f6d9423b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_outcomes" ADD CONSTRAINT "_case_study_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_outcomes" ADD CONSTRAINT "_case_study_v_blocks_outcomes_shared_block_id_share_4b21cefa_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_capabilities" ADD CONSTRAINT "_case_study_v_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_capabilities" ADD CONSTRAINT "_case_study_v_blocks_capabilities_shared_block_id_s_871f8c87_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_approach" ADD CONSTRAINT "_case_study_v_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_approach" ADD CONSTRAINT "_case_study_v_blocks_approach_shared_block_id_share_048e2551_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_deliverables" ADD CONSTRAINT "_case_study_v_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_deliverables" ADD CONSTRAINT "_case_study_v_blocks_deliverables_shared_block_id_s_77e3a743_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_scope_boundaries" ADD CONSTRAINT "_case_study_v_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_scope_boundaries" ADD CONSTRAINT "_case_study_v_blocks_scope_boundaries_shared_block__2cdf4df4_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_who_its_for" ADD CONSTRAINT "_case_study_v_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_who_its_for" ADD CONSTRAINT "_case_study_v_blocks_who_its_for_shared_block_id_sh_03872aac_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_tech_stack" ADD CONSTRAINT "_case_study_v_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_tech_stack" ADD CONSTRAINT "_case_study_v_blocks_tech_stack_shared_block_id_sha_bc08d99c_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_comparison_table" ADD CONSTRAINT "_case_study_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_comparison_table" ADD CONSTRAINT "_case_study_v_blocks_comparison_table_shared_block__8f84b7b3_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_engagement_models" ADD CONSTRAINT "_case_study_v_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_engagement_models" ADD CONSTRAINT "_case_study_v_blocks_engagement_models_shared_block_55e7a8e9_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_use_cases" ADD CONSTRAINT "_case_study_v_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_blocks_use_cases" ADD CONSTRAINT "_case_study_v_blocks_use_cases_shared_block_id_shar_be215f1c_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_direct_summary" ADD CONSTRAINT "article_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_direct_summary" ADD CONSTRAINT "article_blocks_direct_summary_shared_block_id_share_071ef157_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_offering" ADD CONSTRAINT "article_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_offering" ADD CONSTRAINT "article_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_outcomes" ADD CONSTRAINT "article_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_outcomes" ADD CONSTRAINT "article_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_capabilities" ADD CONSTRAINT "article_blocks_capabilities_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_capabilities" ADD CONSTRAINT "article_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_approach" ADD CONSTRAINT "article_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_approach" ADD CONSTRAINT "article_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_deliverables" ADD CONSTRAINT "article_blocks_deliverables_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_deliverables" ADD CONSTRAINT "article_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_scope_boundaries" ADD CONSTRAINT "article_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_scope_boundaries" ADD CONSTRAINT "article_blocks_scope_boundaries_shared_block_id_sha_e46260bc_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_who_its_for" ADD CONSTRAINT "article_blocks_who_its_for_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_who_its_for" ADD CONSTRAINT "article_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_tech_stack" ADD CONSTRAINT "article_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_tech_stack" ADD CONSTRAINT "article_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_comparison_table" ADD CONSTRAINT "article_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_comparison_table" ADD CONSTRAINT "article_blocks_comparison_table_shared_block_id_sha_1ae0c21b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_engagement_models" ADD CONSTRAINT "article_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_engagement_models" ADD CONSTRAINT "article_blocks_engagement_models_shared_block_id_sh_eff20601_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_use_cases" ADD CONSTRAINT "article_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_blocks_use_cases" ADD CONSTRAINT "article_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_direct_summary" ADD CONSTRAINT "_article_v_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_direct_summary" ADD CONSTRAINT "_article_v_blocks_direct_summary_shared_block_id_sh_d1378153_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_offering" ADD CONSTRAINT "_article_v_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_offering" ADD CONSTRAINT "_article_v_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_outcomes" ADD CONSTRAINT "_article_v_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_outcomes" ADD CONSTRAINT "_article_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_capabilities" ADD CONSTRAINT "_article_v_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_capabilities" ADD CONSTRAINT "_article_v_blocks_capabilities_shared_block_id_shar_9a13ed0b_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_approach" ADD CONSTRAINT "_article_v_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_approach" ADD CONSTRAINT "_article_v_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_deliverables" ADD CONSTRAINT "_article_v_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_deliverables" ADD CONSTRAINT "_article_v_blocks_deliverables_shared_block_id_shar_524b3237_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_scope_boundaries" ADD CONSTRAINT "_article_v_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_scope_boundaries" ADD CONSTRAINT "_article_v_blocks_scope_boundaries_shared_block_id__b0a1a870_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_who_its_for" ADD CONSTRAINT "_article_v_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_who_its_for" ADD CONSTRAINT "_article_v_blocks_who_its_for_shared_block_id_share_ba46cf38_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_tech_stack" ADD CONSTRAINT "_article_v_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_tech_stack" ADD CONSTRAINT "_article_v_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_comparison_table" ADD CONSTRAINT "_article_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_comparison_table" ADD CONSTRAINT "_article_v_blocks_comparison_table_shared_block_id__c824807f_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_engagement_models" ADD CONSTRAINT "_article_v_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_engagement_models" ADD CONSTRAINT "_article_v_blocks_engagement_models_shared_block_id_1781f2d5_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_use_cases" ADD CONSTRAINT "_article_v_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_blocks_use_cases" ADD CONSTRAINT "_article_v_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_direct_summary" ADD CONSTRAINT "page_blocks_direct_summary_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_direct_summary" ADD CONSTRAINT "page_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_offering" ADD CONSTRAINT "page_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_offering" ADD CONSTRAINT "page_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_outcomes" ADD CONSTRAINT "page_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_outcomes" ADD CONSTRAINT "page_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_capabilities" ADD CONSTRAINT "page_blocks_capabilities_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_capabilities" ADD CONSTRAINT "page_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_approach" ADD CONSTRAINT "page_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_approach" ADD CONSTRAINT "page_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_deliverables" ADD CONSTRAINT "page_blocks_deliverables_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_deliverables" ADD CONSTRAINT "page_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_scope_boundaries" ADD CONSTRAINT "page_blocks_scope_boundaries_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_scope_boundaries" ADD CONSTRAINT "page_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_who_its_for" ADD CONSTRAINT "page_blocks_who_its_for_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_who_its_for" ADD CONSTRAINT "page_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_tech_stack" ADD CONSTRAINT "page_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_tech_stack" ADD CONSTRAINT "page_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_comparison_table" ADD CONSTRAINT "page_blocks_comparison_table_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_comparison_table" ADD CONSTRAINT "page_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_engagement_models" ADD CONSTRAINT "page_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_engagement_models" ADD CONSTRAINT "page_blocks_engagement_models_shared_block_id_share_a186ba02_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_use_cases" ADD CONSTRAINT "page_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_blocks_use_cases" ADD CONSTRAINT "page_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_direct_summary" ADD CONSTRAINT "_page_v_blocks_direct_summary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_direct_summary" ADD CONSTRAINT "_page_v_blocks_direct_summary_shared_block_id_share_783103e0_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_offering" ADD CONSTRAINT "_page_v_blocks_offering_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_offering" ADD CONSTRAINT "_page_v_blocks_offering_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_outcomes" ADD CONSTRAINT "_page_v_blocks_outcomes_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_outcomes" ADD CONSTRAINT "_page_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_capabilities" ADD CONSTRAINT "_page_v_blocks_capabilities_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_capabilities" ADD CONSTRAINT "_page_v_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_approach" ADD CONSTRAINT "_page_v_blocks_approach_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_approach" ADD CONSTRAINT "_page_v_blocks_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_deliverables" ADD CONSTRAINT "_page_v_blocks_deliverables_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_deliverables" ADD CONSTRAINT "_page_v_blocks_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_scope_boundaries" ADD CONSTRAINT "_page_v_blocks_scope_boundaries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_scope_boundaries" ADD CONSTRAINT "_page_v_blocks_scope_boundaries_shared_block_id_sha_932ba703_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_who_its_for" ADD CONSTRAINT "_page_v_blocks_who_its_for_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_who_its_for" ADD CONSTRAINT "_page_v_blocks_who_its_for_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_tech_stack" ADD CONSTRAINT "_page_v_blocks_tech_stack_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_tech_stack" ADD CONSTRAINT "_page_v_blocks_tech_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_comparison_table" ADD CONSTRAINT "_page_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_comparison_table" ADD CONSTRAINT "_page_v_blocks_comparison_table_shared_block_id_sha_177dce00_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_engagement_models" ADD CONSTRAINT "_page_v_blocks_engagement_models_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_engagement_models" ADD CONSTRAINT "_page_v_blocks_engagement_models_shared_block_id_sh_95c79428_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_use_cases" ADD CONSTRAINT "_page_v_blocks_use_cases_shared_block_id_shared_block_id_fk" FOREIGN KEY ("shared_block_id") REFERENCES "cms"."shared_block"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_blocks_use_cases" ADD CONSTRAINT "_page_v_blocks_use_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_category_blocks_direct_summary_order_idx" ON "cms"."service_category_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "service_category_blocks_direct_summary_parent_id_idx" ON "cms"."service_category_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_direct_summary_path_idx" ON "cms"."service_category_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "service_category_blocks_direct_summary_shared_block_idx" ON "cms"."service_category_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_offering_order_idx" ON "cms"."service_category_blocks_offering" USING btree ("_order");
  CREATE INDEX "service_category_blocks_offering_parent_id_idx" ON "cms"."service_category_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_offering_path_idx" ON "cms"."service_category_blocks_offering" USING btree ("_path");
  CREATE INDEX "service_category_blocks_offering_shared_block_idx" ON "cms"."service_category_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_outcomes_order_idx" ON "cms"."service_category_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "service_category_blocks_outcomes_parent_id_idx" ON "cms"."service_category_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_outcomes_path_idx" ON "cms"."service_category_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "service_category_blocks_outcomes_shared_block_idx" ON "cms"."service_category_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_capabilities_order_idx" ON "cms"."service_category_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "service_category_blocks_capabilities_parent_id_idx" ON "cms"."service_category_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_capabilities_path_idx" ON "cms"."service_category_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "service_category_blocks_capabilities_shared_block_idx" ON "cms"."service_category_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_approach_order_idx" ON "cms"."service_category_blocks_approach" USING btree ("_order");
  CREATE INDEX "service_category_blocks_approach_parent_id_idx" ON "cms"."service_category_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_approach_path_idx" ON "cms"."service_category_blocks_approach" USING btree ("_path");
  CREATE INDEX "service_category_blocks_approach_shared_block_idx" ON "cms"."service_category_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_deliverables_order_idx" ON "cms"."service_category_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "service_category_blocks_deliverables_parent_id_idx" ON "cms"."service_category_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_deliverables_path_idx" ON "cms"."service_category_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "service_category_blocks_deliverables_shared_block_idx" ON "cms"."service_category_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_scope_boundaries_order_idx" ON "cms"."service_category_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "service_category_blocks_scope_boundaries_parent_id_idx" ON "cms"."service_category_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_scope_boundaries_path_idx" ON "cms"."service_category_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "service_category_blocks_scope_boundaries_shared_block_idx" ON "cms"."service_category_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_who_its_for_order_idx" ON "cms"."service_category_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "service_category_blocks_who_its_for_parent_id_idx" ON "cms"."service_category_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_who_its_for_path_idx" ON "cms"."service_category_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "service_category_blocks_who_its_for_shared_block_idx" ON "cms"."service_category_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_tech_stack_order_idx" ON "cms"."service_category_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "service_category_blocks_tech_stack_parent_id_idx" ON "cms"."service_category_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_tech_stack_path_idx" ON "cms"."service_category_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "service_category_blocks_tech_stack_shared_block_idx" ON "cms"."service_category_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_comparison_table_order_idx" ON "cms"."service_category_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "service_category_blocks_comparison_table_parent_id_idx" ON "cms"."service_category_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_comparison_table_path_idx" ON "cms"."service_category_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "service_category_blocks_comparison_table_shared_block_idx" ON "cms"."service_category_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_engagement_models_order_idx" ON "cms"."service_category_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "service_category_blocks_engagement_models_parent_id_idx" ON "cms"."service_category_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_engagement_models_path_idx" ON "cms"."service_category_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "service_category_blocks_engagement_models_shared_block_idx" ON "cms"."service_category_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "service_category_blocks_use_cases_order_idx" ON "cms"."service_category_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "service_category_blocks_use_cases_parent_id_idx" ON "cms"."service_category_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "service_category_blocks_use_cases_path_idx" ON "cms"."service_category_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "service_category_blocks_use_cases_shared_block_idx" ON "cms"."service_category_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_direct_summary_order_idx" ON "cms"."_service_category_v_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_direct_summary_parent_id_idx" ON "cms"."_service_category_v_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_direct_summary_path_idx" ON "cms"."_service_category_v_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_direct_summary_shared_block_idx" ON "cms"."_service_category_v_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_offering_order_idx" ON "cms"."_service_category_v_blocks_offering" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_offering_parent_id_idx" ON "cms"."_service_category_v_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_offering_path_idx" ON "cms"."_service_category_v_blocks_offering" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_offering_shared_block_idx" ON "cms"."_service_category_v_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_outcomes_order_idx" ON "cms"."_service_category_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_outcomes_parent_id_idx" ON "cms"."_service_category_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_outcomes_path_idx" ON "cms"."_service_category_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_outcomes_shared_block_idx" ON "cms"."_service_category_v_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_capabilities_order_idx" ON "cms"."_service_category_v_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_capabilities_parent_id_idx" ON "cms"."_service_category_v_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_capabilities_path_idx" ON "cms"."_service_category_v_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_capabilities_shared_block_idx" ON "cms"."_service_category_v_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_approach_order_idx" ON "cms"."_service_category_v_blocks_approach" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_approach_parent_id_idx" ON "cms"."_service_category_v_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_approach_path_idx" ON "cms"."_service_category_v_blocks_approach" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_approach_shared_block_idx" ON "cms"."_service_category_v_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_deliverables_order_idx" ON "cms"."_service_category_v_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_deliverables_parent_id_idx" ON "cms"."_service_category_v_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_deliverables_path_idx" ON "cms"."_service_category_v_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_deliverables_shared_block_idx" ON "cms"."_service_category_v_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_scope_boundaries_order_idx" ON "cms"."_service_category_v_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_scope_boundaries_parent_id_idx" ON "cms"."_service_category_v_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_scope_boundaries_path_idx" ON "cms"."_service_category_v_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_scope_boundaries_shared_block_idx" ON "cms"."_service_category_v_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_who_its_for_order_idx" ON "cms"."_service_category_v_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_who_its_for_parent_id_idx" ON "cms"."_service_category_v_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_who_its_for_path_idx" ON "cms"."_service_category_v_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_who_its_for_shared_block_idx" ON "cms"."_service_category_v_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_tech_stack_order_idx" ON "cms"."_service_category_v_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_tech_stack_parent_id_idx" ON "cms"."_service_category_v_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_tech_stack_path_idx" ON "cms"."_service_category_v_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_tech_stack_shared_block_idx" ON "cms"."_service_category_v_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_comparison_table_order_idx" ON "cms"."_service_category_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_comparison_table_parent_id_idx" ON "cms"."_service_category_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_comparison_table_path_idx" ON "cms"."_service_category_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_comparison_table_shared_block_idx" ON "cms"."_service_category_v_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_engagement_models_order_idx" ON "cms"."_service_category_v_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_engagement_models_parent_id_idx" ON "cms"."_service_category_v_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_engagement_models_path_idx" ON "cms"."_service_category_v_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_engagement_models_shared_bloc_idx" ON "cms"."_service_category_v_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "_service_category_v_blocks_use_cases_order_idx" ON "cms"."_service_category_v_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "_service_category_v_blocks_use_cases_parent_id_idx" ON "cms"."_service_category_v_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "_service_category_v_blocks_use_cases_path_idx" ON "cms"."_service_category_v_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "_service_category_v_blocks_use_cases_shared_block_idx" ON "cms"."_service_category_v_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_direct_summary_order_idx" ON "cms"."service_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "service_blocks_direct_summary_parent_id_idx" ON "cms"."service_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_direct_summary_path_idx" ON "cms"."service_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "service_blocks_direct_summary_shared_block_idx" ON "cms"."service_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_offering_order_idx" ON "cms"."service_blocks_offering" USING btree ("_order");
  CREATE INDEX "service_blocks_offering_parent_id_idx" ON "cms"."service_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_offering_path_idx" ON "cms"."service_blocks_offering" USING btree ("_path");
  CREATE INDEX "service_blocks_offering_shared_block_idx" ON "cms"."service_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_outcomes_order_idx" ON "cms"."service_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "service_blocks_outcomes_parent_id_idx" ON "cms"."service_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_outcomes_path_idx" ON "cms"."service_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "service_blocks_outcomes_shared_block_idx" ON "cms"."service_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_capabilities_order_idx" ON "cms"."service_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "service_blocks_capabilities_parent_id_idx" ON "cms"."service_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_capabilities_path_idx" ON "cms"."service_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "service_blocks_capabilities_shared_block_idx" ON "cms"."service_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_approach_order_idx" ON "cms"."service_blocks_approach" USING btree ("_order");
  CREATE INDEX "service_blocks_approach_parent_id_idx" ON "cms"."service_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_approach_path_idx" ON "cms"."service_blocks_approach" USING btree ("_path");
  CREATE INDEX "service_blocks_approach_shared_block_idx" ON "cms"."service_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_deliverables_order_idx" ON "cms"."service_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "service_blocks_deliverables_parent_id_idx" ON "cms"."service_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_deliverables_path_idx" ON "cms"."service_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "service_blocks_deliverables_shared_block_idx" ON "cms"."service_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_scope_boundaries_order_idx" ON "cms"."service_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "service_blocks_scope_boundaries_parent_id_idx" ON "cms"."service_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_scope_boundaries_path_idx" ON "cms"."service_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "service_blocks_scope_boundaries_shared_block_idx" ON "cms"."service_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_who_its_for_order_idx" ON "cms"."service_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "service_blocks_who_its_for_parent_id_idx" ON "cms"."service_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_who_its_for_path_idx" ON "cms"."service_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "service_blocks_who_its_for_shared_block_idx" ON "cms"."service_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_tech_stack_order_idx" ON "cms"."service_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "service_blocks_tech_stack_parent_id_idx" ON "cms"."service_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_tech_stack_path_idx" ON "cms"."service_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "service_blocks_tech_stack_shared_block_idx" ON "cms"."service_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_comparison_table_order_idx" ON "cms"."service_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "service_blocks_comparison_table_parent_id_idx" ON "cms"."service_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_comparison_table_path_idx" ON "cms"."service_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "service_blocks_comparison_table_shared_block_idx" ON "cms"."service_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_engagement_models_order_idx" ON "cms"."service_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "service_blocks_engagement_models_parent_id_idx" ON "cms"."service_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_engagement_models_path_idx" ON "cms"."service_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "service_blocks_engagement_models_shared_block_idx" ON "cms"."service_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "service_blocks_use_cases_order_idx" ON "cms"."service_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "service_blocks_use_cases_parent_id_idx" ON "cms"."service_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "service_blocks_use_cases_path_idx" ON "cms"."service_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "service_blocks_use_cases_shared_block_idx" ON "cms"."service_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_direct_summary_order_idx" ON "cms"."_service_v_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_direct_summary_parent_id_idx" ON "cms"."_service_v_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_direct_summary_path_idx" ON "cms"."_service_v_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_direct_summary_shared_block_idx" ON "cms"."_service_v_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_offering_order_idx" ON "cms"."_service_v_blocks_offering" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_offering_parent_id_idx" ON "cms"."_service_v_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_offering_path_idx" ON "cms"."_service_v_blocks_offering" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_offering_shared_block_idx" ON "cms"."_service_v_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_outcomes_order_idx" ON "cms"."_service_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_outcomes_parent_id_idx" ON "cms"."_service_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_outcomes_path_idx" ON "cms"."_service_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_outcomes_shared_block_idx" ON "cms"."_service_v_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_capabilities_order_idx" ON "cms"."_service_v_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_capabilities_parent_id_idx" ON "cms"."_service_v_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_capabilities_path_idx" ON "cms"."_service_v_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_capabilities_shared_block_idx" ON "cms"."_service_v_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_approach_order_idx" ON "cms"."_service_v_blocks_approach" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_approach_parent_id_idx" ON "cms"."_service_v_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_approach_path_idx" ON "cms"."_service_v_blocks_approach" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_approach_shared_block_idx" ON "cms"."_service_v_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_deliverables_order_idx" ON "cms"."_service_v_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_deliverables_parent_id_idx" ON "cms"."_service_v_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_deliverables_path_idx" ON "cms"."_service_v_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_deliverables_shared_block_idx" ON "cms"."_service_v_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_scope_boundaries_order_idx" ON "cms"."_service_v_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_scope_boundaries_parent_id_idx" ON "cms"."_service_v_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_scope_boundaries_path_idx" ON "cms"."_service_v_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_scope_boundaries_shared_block_idx" ON "cms"."_service_v_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_who_its_for_order_idx" ON "cms"."_service_v_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_who_its_for_parent_id_idx" ON "cms"."_service_v_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_who_its_for_path_idx" ON "cms"."_service_v_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_who_its_for_shared_block_idx" ON "cms"."_service_v_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_tech_stack_order_idx" ON "cms"."_service_v_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_tech_stack_parent_id_idx" ON "cms"."_service_v_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_tech_stack_path_idx" ON "cms"."_service_v_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_tech_stack_shared_block_idx" ON "cms"."_service_v_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_comparison_table_order_idx" ON "cms"."_service_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_comparison_table_parent_id_idx" ON "cms"."_service_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_comparison_table_path_idx" ON "cms"."_service_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_comparison_table_shared_block_idx" ON "cms"."_service_v_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_engagement_models_order_idx" ON "cms"."_service_v_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_engagement_models_parent_id_idx" ON "cms"."_service_v_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_engagement_models_path_idx" ON "cms"."_service_v_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_engagement_models_shared_block_idx" ON "cms"."_service_v_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "_service_v_blocks_use_cases_order_idx" ON "cms"."_service_v_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "_service_v_blocks_use_cases_parent_id_idx" ON "cms"."_service_v_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "_service_v_blocks_use_cases_path_idx" ON "cms"."_service_v_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "_service_v_blocks_use_cases_shared_block_idx" ON "cms"."_service_v_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_direct_summary_order_idx" ON "cms"."industry_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "industry_blocks_direct_summary_parent_id_idx" ON "cms"."industry_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_direct_summary_path_idx" ON "cms"."industry_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "industry_blocks_direct_summary_shared_block_idx" ON "cms"."industry_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_offering_order_idx" ON "cms"."industry_blocks_offering" USING btree ("_order");
  CREATE INDEX "industry_blocks_offering_parent_id_idx" ON "cms"."industry_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_offering_path_idx" ON "cms"."industry_blocks_offering" USING btree ("_path");
  CREATE INDEX "industry_blocks_offering_shared_block_idx" ON "cms"."industry_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_outcomes_order_idx" ON "cms"."industry_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "industry_blocks_outcomes_parent_id_idx" ON "cms"."industry_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_outcomes_path_idx" ON "cms"."industry_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "industry_blocks_outcomes_shared_block_idx" ON "cms"."industry_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_capabilities_order_idx" ON "cms"."industry_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "industry_blocks_capabilities_parent_id_idx" ON "cms"."industry_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_capabilities_path_idx" ON "cms"."industry_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "industry_blocks_capabilities_shared_block_idx" ON "cms"."industry_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_approach_order_idx" ON "cms"."industry_blocks_approach" USING btree ("_order");
  CREATE INDEX "industry_blocks_approach_parent_id_idx" ON "cms"."industry_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_approach_path_idx" ON "cms"."industry_blocks_approach" USING btree ("_path");
  CREATE INDEX "industry_blocks_approach_shared_block_idx" ON "cms"."industry_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_deliverables_order_idx" ON "cms"."industry_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "industry_blocks_deliverables_parent_id_idx" ON "cms"."industry_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_deliverables_path_idx" ON "cms"."industry_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "industry_blocks_deliverables_shared_block_idx" ON "cms"."industry_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_scope_boundaries_order_idx" ON "cms"."industry_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "industry_blocks_scope_boundaries_parent_id_idx" ON "cms"."industry_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_scope_boundaries_path_idx" ON "cms"."industry_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "industry_blocks_scope_boundaries_shared_block_idx" ON "cms"."industry_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_who_its_for_order_idx" ON "cms"."industry_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "industry_blocks_who_its_for_parent_id_idx" ON "cms"."industry_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_who_its_for_path_idx" ON "cms"."industry_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "industry_blocks_who_its_for_shared_block_idx" ON "cms"."industry_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_tech_stack_order_idx" ON "cms"."industry_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "industry_blocks_tech_stack_parent_id_idx" ON "cms"."industry_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_tech_stack_path_idx" ON "cms"."industry_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "industry_blocks_tech_stack_shared_block_idx" ON "cms"."industry_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_comparison_table_order_idx" ON "cms"."industry_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "industry_blocks_comparison_table_parent_id_idx" ON "cms"."industry_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_comparison_table_path_idx" ON "cms"."industry_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "industry_blocks_comparison_table_shared_block_idx" ON "cms"."industry_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_engagement_models_order_idx" ON "cms"."industry_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "industry_blocks_engagement_models_parent_id_idx" ON "cms"."industry_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_engagement_models_path_idx" ON "cms"."industry_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "industry_blocks_engagement_models_shared_block_idx" ON "cms"."industry_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "industry_blocks_use_cases_order_idx" ON "cms"."industry_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "industry_blocks_use_cases_parent_id_idx" ON "cms"."industry_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "industry_blocks_use_cases_path_idx" ON "cms"."industry_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "industry_blocks_use_cases_shared_block_idx" ON "cms"."industry_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_direct_summary_order_idx" ON "cms"."_industry_v_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_direct_summary_parent_id_idx" ON "cms"."_industry_v_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_direct_summary_path_idx" ON "cms"."_industry_v_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_direct_summary_shared_block_idx" ON "cms"."_industry_v_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_offering_order_idx" ON "cms"."_industry_v_blocks_offering" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_offering_parent_id_idx" ON "cms"."_industry_v_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_offering_path_idx" ON "cms"."_industry_v_blocks_offering" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_offering_shared_block_idx" ON "cms"."_industry_v_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_outcomes_order_idx" ON "cms"."_industry_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_outcomes_parent_id_idx" ON "cms"."_industry_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_outcomes_path_idx" ON "cms"."_industry_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_outcomes_shared_block_idx" ON "cms"."_industry_v_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_capabilities_order_idx" ON "cms"."_industry_v_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_capabilities_parent_id_idx" ON "cms"."_industry_v_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_capabilities_path_idx" ON "cms"."_industry_v_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_capabilities_shared_block_idx" ON "cms"."_industry_v_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_approach_order_idx" ON "cms"."_industry_v_blocks_approach" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_approach_parent_id_idx" ON "cms"."_industry_v_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_approach_path_idx" ON "cms"."_industry_v_blocks_approach" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_approach_shared_block_idx" ON "cms"."_industry_v_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_deliverables_order_idx" ON "cms"."_industry_v_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_deliverables_parent_id_idx" ON "cms"."_industry_v_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_deliverables_path_idx" ON "cms"."_industry_v_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_deliverables_shared_block_idx" ON "cms"."_industry_v_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_scope_boundaries_order_idx" ON "cms"."_industry_v_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_scope_boundaries_parent_id_idx" ON "cms"."_industry_v_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_scope_boundaries_path_idx" ON "cms"."_industry_v_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_scope_boundaries_shared_block_idx" ON "cms"."_industry_v_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_who_its_for_order_idx" ON "cms"."_industry_v_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_who_its_for_parent_id_idx" ON "cms"."_industry_v_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_who_its_for_path_idx" ON "cms"."_industry_v_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_who_its_for_shared_block_idx" ON "cms"."_industry_v_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_tech_stack_order_idx" ON "cms"."_industry_v_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_tech_stack_parent_id_idx" ON "cms"."_industry_v_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_tech_stack_path_idx" ON "cms"."_industry_v_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_tech_stack_shared_block_idx" ON "cms"."_industry_v_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_comparison_table_order_idx" ON "cms"."_industry_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_comparison_table_parent_id_idx" ON "cms"."_industry_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_comparison_table_path_idx" ON "cms"."_industry_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_comparison_table_shared_block_idx" ON "cms"."_industry_v_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_engagement_models_order_idx" ON "cms"."_industry_v_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_engagement_models_parent_id_idx" ON "cms"."_industry_v_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_engagement_models_path_idx" ON "cms"."_industry_v_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_engagement_models_shared_block_idx" ON "cms"."_industry_v_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "_industry_v_blocks_use_cases_order_idx" ON "cms"."_industry_v_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "_industry_v_blocks_use_cases_parent_id_idx" ON "cms"."_industry_v_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "_industry_v_blocks_use_cases_path_idx" ON "cms"."_industry_v_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "_industry_v_blocks_use_cases_shared_block_idx" ON "cms"."_industry_v_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_direct_summary_order_idx" ON "cms"."case_study_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "case_study_blocks_direct_summary_parent_id_idx" ON "cms"."case_study_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_direct_summary_path_idx" ON "cms"."case_study_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "case_study_blocks_direct_summary_shared_block_idx" ON "cms"."case_study_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_offering_order_idx" ON "cms"."case_study_blocks_offering" USING btree ("_order");
  CREATE INDEX "case_study_blocks_offering_parent_id_idx" ON "cms"."case_study_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_offering_path_idx" ON "cms"."case_study_blocks_offering" USING btree ("_path");
  CREATE INDEX "case_study_blocks_offering_shared_block_idx" ON "cms"."case_study_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_outcomes_order_idx" ON "cms"."case_study_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "case_study_blocks_outcomes_parent_id_idx" ON "cms"."case_study_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_outcomes_path_idx" ON "cms"."case_study_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "case_study_blocks_outcomes_shared_block_idx" ON "cms"."case_study_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_capabilities_order_idx" ON "cms"."case_study_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "case_study_blocks_capabilities_parent_id_idx" ON "cms"."case_study_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_capabilities_path_idx" ON "cms"."case_study_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "case_study_blocks_capabilities_shared_block_idx" ON "cms"."case_study_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_approach_order_idx" ON "cms"."case_study_blocks_approach" USING btree ("_order");
  CREATE INDEX "case_study_blocks_approach_parent_id_idx" ON "cms"."case_study_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_approach_path_idx" ON "cms"."case_study_blocks_approach" USING btree ("_path");
  CREATE INDEX "case_study_blocks_approach_shared_block_idx" ON "cms"."case_study_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_deliverables_order_idx" ON "cms"."case_study_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "case_study_blocks_deliverables_parent_id_idx" ON "cms"."case_study_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_deliverables_path_idx" ON "cms"."case_study_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "case_study_blocks_deliverables_shared_block_idx" ON "cms"."case_study_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_scope_boundaries_order_idx" ON "cms"."case_study_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "case_study_blocks_scope_boundaries_parent_id_idx" ON "cms"."case_study_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_scope_boundaries_path_idx" ON "cms"."case_study_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "case_study_blocks_scope_boundaries_shared_block_idx" ON "cms"."case_study_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_who_its_for_order_idx" ON "cms"."case_study_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "case_study_blocks_who_its_for_parent_id_idx" ON "cms"."case_study_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_who_its_for_path_idx" ON "cms"."case_study_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "case_study_blocks_who_its_for_shared_block_idx" ON "cms"."case_study_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_tech_stack_order_idx" ON "cms"."case_study_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "case_study_blocks_tech_stack_parent_id_idx" ON "cms"."case_study_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_tech_stack_path_idx" ON "cms"."case_study_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "case_study_blocks_tech_stack_shared_block_idx" ON "cms"."case_study_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_comparison_table_order_idx" ON "cms"."case_study_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "case_study_blocks_comparison_table_parent_id_idx" ON "cms"."case_study_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_comparison_table_path_idx" ON "cms"."case_study_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "case_study_blocks_comparison_table_shared_block_idx" ON "cms"."case_study_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_engagement_models_order_idx" ON "cms"."case_study_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "case_study_blocks_engagement_models_parent_id_idx" ON "cms"."case_study_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_engagement_models_path_idx" ON "cms"."case_study_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "case_study_blocks_engagement_models_shared_block_idx" ON "cms"."case_study_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "case_study_blocks_use_cases_order_idx" ON "cms"."case_study_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "case_study_blocks_use_cases_parent_id_idx" ON "cms"."case_study_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "case_study_blocks_use_cases_path_idx" ON "cms"."case_study_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "case_study_blocks_use_cases_shared_block_idx" ON "cms"."case_study_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_direct_summary_order_idx" ON "cms"."_case_study_v_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_direct_summary_parent_id_idx" ON "cms"."_case_study_v_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_direct_summary_path_idx" ON "cms"."_case_study_v_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_direct_summary_shared_block_idx" ON "cms"."_case_study_v_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_offering_order_idx" ON "cms"."_case_study_v_blocks_offering" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_offering_parent_id_idx" ON "cms"."_case_study_v_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_offering_path_idx" ON "cms"."_case_study_v_blocks_offering" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_offering_shared_block_idx" ON "cms"."_case_study_v_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_outcomes_order_idx" ON "cms"."_case_study_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_outcomes_parent_id_idx" ON "cms"."_case_study_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_outcomes_path_idx" ON "cms"."_case_study_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_outcomes_shared_block_idx" ON "cms"."_case_study_v_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_capabilities_order_idx" ON "cms"."_case_study_v_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_capabilities_parent_id_idx" ON "cms"."_case_study_v_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_capabilities_path_idx" ON "cms"."_case_study_v_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_capabilities_shared_block_idx" ON "cms"."_case_study_v_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_approach_order_idx" ON "cms"."_case_study_v_blocks_approach" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_approach_parent_id_idx" ON "cms"."_case_study_v_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_approach_path_idx" ON "cms"."_case_study_v_blocks_approach" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_approach_shared_block_idx" ON "cms"."_case_study_v_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_deliverables_order_idx" ON "cms"."_case_study_v_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_deliverables_parent_id_idx" ON "cms"."_case_study_v_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_deliverables_path_idx" ON "cms"."_case_study_v_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_deliverables_shared_block_idx" ON "cms"."_case_study_v_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_scope_boundaries_order_idx" ON "cms"."_case_study_v_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_scope_boundaries_parent_id_idx" ON "cms"."_case_study_v_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_scope_boundaries_path_idx" ON "cms"."_case_study_v_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_scope_boundaries_shared_block_idx" ON "cms"."_case_study_v_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_who_its_for_order_idx" ON "cms"."_case_study_v_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_who_its_for_parent_id_idx" ON "cms"."_case_study_v_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_who_its_for_path_idx" ON "cms"."_case_study_v_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_who_its_for_shared_block_idx" ON "cms"."_case_study_v_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_tech_stack_order_idx" ON "cms"."_case_study_v_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_tech_stack_parent_id_idx" ON "cms"."_case_study_v_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_tech_stack_path_idx" ON "cms"."_case_study_v_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_tech_stack_shared_block_idx" ON "cms"."_case_study_v_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_comparison_table_order_idx" ON "cms"."_case_study_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_comparison_table_parent_id_idx" ON "cms"."_case_study_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_comparison_table_path_idx" ON "cms"."_case_study_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_comparison_table_shared_block_idx" ON "cms"."_case_study_v_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_engagement_models_order_idx" ON "cms"."_case_study_v_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_engagement_models_parent_id_idx" ON "cms"."_case_study_v_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_engagement_models_path_idx" ON "cms"."_case_study_v_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_engagement_models_shared_block_idx" ON "cms"."_case_study_v_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "_case_study_v_blocks_use_cases_order_idx" ON "cms"."_case_study_v_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "_case_study_v_blocks_use_cases_parent_id_idx" ON "cms"."_case_study_v_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_blocks_use_cases_path_idx" ON "cms"."_case_study_v_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "_case_study_v_blocks_use_cases_shared_block_idx" ON "cms"."_case_study_v_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_direct_summary_order_idx" ON "cms"."article_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "article_blocks_direct_summary_parent_id_idx" ON "cms"."article_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_direct_summary_path_idx" ON "cms"."article_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "article_blocks_direct_summary_shared_block_idx" ON "cms"."article_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_offering_order_idx" ON "cms"."article_blocks_offering" USING btree ("_order");
  CREATE INDEX "article_blocks_offering_parent_id_idx" ON "cms"."article_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_offering_path_idx" ON "cms"."article_blocks_offering" USING btree ("_path");
  CREATE INDEX "article_blocks_offering_shared_block_idx" ON "cms"."article_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_outcomes_order_idx" ON "cms"."article_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "article_blocks_outcomes_parent_id_idx" ON "cms"."article_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_outcomes_path_idx" ON "cms"."article_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "article_blocks_outcomes_shared_block_idx" ON "cms"."article_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_capabilities_order_idx" ON "cms"."article_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "article_blocks_capabilities_parent_id_idx" ON "cms"."article_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_capabilities_path_idx" ON "cms"."article_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "article_blocks_capabilities_shared_block_idx" ON "cms"."article_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_approach_order_idx" ON "cms"."article_blocks_approach" USING btree ("_order");
  CREATE INDEX "article_blocks_approach_parent_id_idx" ON "cms"."article_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_approach_path_idx" ON "cms"."article_blocks_approach" USING btree ("_path");
  CREATE INDEX "article_blocks_approach_shared_block_idx" ON "cms"."article_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_deliverables_order_idx" ON "cms"."article_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "article_blocks_deliverables_parent_id_idx" ON "cms"."article_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_deliverables_path_idx" ON "cms"."article_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "article_blocks_deliverables_shared_block_idx" ON "cms"."article_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_scope_boundaries_order_idx" ON "cms"."article_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "article_blocks_scope_boundaries_parent_id_idx" ON "cms"."article_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_scope_boundaries_path_idx" ON "cms"."article_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "article_blocks_scope_boundaries_shared_block_idx" ON "cms"."article_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_who_its_for_order_idx" ON "cms"."article_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "article_blocks_who_its_for_parent_id_idx" ON "cms"."article_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_who_its_for_path_idx" ON "cms"."article_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "article_blocks_who_its_for_shared_block_idx" ON "cms"."article_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_tech_stack_order_idx" ON "cms"."article_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "article_blocks_tech_stack_parent_id_idx" ON "cms"."article_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_tech_stack_path_idx" ON "cms"."article_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "article_blocks_tech_stack_shared_block_idx" ON "cms"."article_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_comparison_table_order_idx" ON "cms"."article_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "article_blocks_comparison_table_parent_id_idx" ON "cms"."article_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_comparison_table_path_idx" ON "cms"."article_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "article_blocks_comparison_table_shared_block_idx" ON "cms"."article_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_engagement_models_order_idx" ON "cms"."article_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "article_blocks_engagement_models_parent_id_idx" ON "cms"."article_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_engagement_models_path_idx" ON "cms"."article_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "article_blocks_engagement_models_shared_block_idx" ON "cms"."article_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "article_blocks_use_cases_order_idx" ON "cms"."article_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "article_blocks_use_cases_parent_id_idx" ON "cms"."article_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "article_blocks_use_cases_path_idx" ON "cms"."article_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "article_blocks_use_cases_shared_block_idx" ON "cms"."article_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_direct_summary_order_idx" ON "cms"."_article_v_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_direct_summary_parent_id_idx" ON "cms"."_article_v_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_direct_summary_path_idx" ON "cms"."_article_v_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_direct_summary_shared_block_idx" ON "cms"."_article_v_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_offering_order_idx" ON "cms"."_article_v_blocks_offering" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_offering_parent_id_idx" ON "cms"."_article_v_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_offering_path_idx" ON "cms"."_article_v_blocks_offering" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_offering_shared_block_idx" ON "cms"."_article_v_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_outcomes_order_idx" ON "cms"."_article_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_outcomes_parent_id_idx" ON "cms"."_article_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_outcomes_path_idx" ON "cms"."_article_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_outcomes_shared_block_idx" ON "cms"."_article_v_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_capabilities_order_idx" ON "cms"."_article_v_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_capabilities_parent_id_idx" ON "cms"."_article_v_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_capabilities_path_idx" ON "cms"."_article_v_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_capabilities_shared_block_idx" ON "cms"."_article_v_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_approach_order_idx" ON "cms"."_article_v_blocks_approach" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_approach_parent_id_idx" ON "cms"."_article_v_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_approach_path_idx" ON "cms"."_article_v_blocks_approach" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_approach_shared_block_idx" ON "cms"."_article_v_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_deliverables_order_idx" ON "cms"."_article_v_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_deliverables_parent_id_idx" ON "cms"."_article_v_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_deliverables_path_idx" ON "cms"."_article_v_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_deliverables_shared_block_idx" ON "cms"."_article_v_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_scope_boundaries_order_idx" ON "cms"."_article_v_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_scope_boundaries_parent_id_idx" ON "cms"."_article_v_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_scope_boundaries_path_idx" ON "cms"."_article_v_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_scope_boundaries_shared_block_idx" ON "cms"."_article_v_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_who_its_for_order_idx" ON "cms"."_article_v_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_who_its_for_parent_id_idx" ON "cms"."_article_v_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_who_its_for_path_idx" ON "cms"."_article_v_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_who_its_for_shared_block_idx" ON "cms"."_article_v_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_tech_stack_order_idx" ON "cms"."_article_v_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_tech_stack_parent_id_idx" ON "cms"."_article_v_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_tech_stack_path_idx" ON "cms"."_article_v_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_tech_stack_shared_block_idx" ON "cms"."_article_v_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_comparison_table_order_idx" ON "cms"."_article_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_comparison_table_parent_id_idx" ON "cms"."_article_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_comparison_table_path_idx" ON "cms"."_article_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_comparison_table_shared_block_idx" ON "cms"."_article_v_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_engagement_models_order_idx" ON "cms"."_article_v_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_engagement_models_parent_id_idx" ON "cms"."_article_v_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_engagement_models_path_idx" ON "cms"."_article_v_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_engagement_models_shared_block_idx" ON "cms"."_article_v_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "_article_v_blocks_use_cases_order_idx" ON "cms"."_article_v_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "_article_v_blocks_use_cases_parent_id_idx" ON "cms"."_article_v_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "_article_v_blocks_use_cases_path_idx" ON "cms"."_article_v_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "_article_v_blocks_use_cases_shared_block_idx" ON "cms"."_article_v_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_direct_summary_order_idx" ON "cms"."page_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "page_blocks_direct_summary_parent_id_idx" ON "cms"."page_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_direct_summary_path_idx" ON "cms"."page_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "page_blocks_direct_summary_shared_block_idx" ON "cms"."page_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_offering_order_idx" ON "cms"."page_blocks_offering" USING btree ("_order");
  CREATE INDEX "page_blocks_offering_parent_id_idx" ON "cms"."page_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_offering_path_idx" ON "cms"."page_blocks_offering" USING btree ("_path");
  CREATE INDEX "page_blocks_offering_shared_block_idx" ON "cms"."page_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_outcomes_order_idx" ON "cms"."page_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "page_blocks_outcomes_parent_id_idx" ON "cms"."page_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_outcomes_path_idx" ON "cms"."page_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "page_blocks_outcomes_shared_block_idx" ON "cms"."page_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_capabilities_order_idx" ON "cms"."page_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "page_blocks_capabilities_parent_id_idx" ON "cms"."page_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_capabilities_path_idx" ON "cms"."page_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "page_blocks_capabilities_shared_block_idx" ON "cms"."page_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_approach_order_idx" ON "cms"."page_blocks_approach" USING btree ("_order");
  CREATE INDEX "page_blocks_approach_parent_id_idx" ON "cms"."page_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_approach_path_idx" ON "cms"."page_blocks_approach" USING btree ("_path");
  CREATE INDEX "page_blocks_approach_shared_block_idx" ON "cms"."page_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_deliverables_order_idx" ON "cms"."page_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "page_blocks_deliverables_parent_id_idx" ON "cms"."page_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_deliverables_path_idx" ON "cms"."page_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "page_blocks_deliverables_shared_block_idx" ON "cms"."page_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_scope_boundaries_order_idx" ON "cms"."page_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "page_blocks_scope_boundaries_parent_id_idx" ON "cms"."page_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_scope_boundaries_path_idx" ON "cms"."page_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "page_blocks_scope_boundaries_shared_block_idx" ON "cms"."page_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_who_its_for_order_idx" ON "cms"."page_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "page_blocks_who_its_for_parent_id_idx" ON "cms"."page_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_who_its_for_path_idx" ON "cms"."page_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "page_blocks_who_its_for_shared_block_idx" ON "cms"."page_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_tech_stack_order_idx" ON "cms"."page_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "page_blocks_tech_stack_parent_id_idx" ON "cms"."page_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_tech_stack_path_idx" ON "cms"."page_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "page_blocks_tech_stack_shared_block_idx" ON "cms"."page_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_comparison_table_order_idx" ON "cms"."page_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "page_blocks_comparison_table_parent_id_idx" ON "cms"."page_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_comparison_table_path_idx" ON "cms"."page_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "page_blocks_comparison_table_shared_block_idx" ON "cms"."page_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_engagement_models_order_idx" ON "cms"."page_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "page_blocks_engagement_models_parent_id_idx" ON "cms"."page_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_engagement_models_path_idx" ON "cms"."page_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "page_blocks_engagement_models_shared_block_idx" ON "cms"."page_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "page_blocks_use_cases_order_idx" ON "cms"."page_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "page_blocks_use_cases_parent_id_idx" ON "cms"."page_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "page_blocks_use_cases_path_idx" ON "cms"."page_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "page_blocks_use_cases_shared_block_idx" ON "cms"."page_blocks_use_cases" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_direct_summary_order_idx" ON "cms"."_page_v_blocks_direct_summary" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_direct_summary_parent_id_idx" ON "cms"."_page_v_blocks_direct_summary" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_direct_summary_path_idx" ON "cms"."_page_v_blocks_direct_summary" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_direct_summary_shared_block_idx" ON "cms"."_page_v_blocks_direct_summary" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_offering_order_idx" ON "cms"."_page_v_blocks_offering" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_offering_parent_id_idx" ON "cms"."_page_v_blocks_offering" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_offering_path_idx" ON "cms"."_page_v_blocks_offering" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_offering_shared_block_idx" ON "cms"."_page_v_blocks_offering" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_outcomes_order_idx" ON "cms"."_page_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_outcomes_parent_id_idx" ON "cms"."_page_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_outcomes_path_idx" ON "cms"."_page_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_outcomes_shared_block_idx" ON "cms"."_page_v_blocks_outcomes" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_capabilities_order_idx" ON "cms"."_page_v_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_capabilities_parent_id_idx" ON "cms"."_page_v_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_capabilities_path_idx" ON "cms"."_page_v_blocks_capabilities" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_capabilities_shared_block_idx" ON "cms"."_page_v_blocks_capabilities" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_approach_order_idx" ON "cms"."_page_v_blocks_approach" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_approach_parent_id_idx" ON "cms"."_page_v_blocks_approach" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_approach_path_idx" ON "cms"."_page_v_blocks_approach" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_approach_shared_block_idx" ON "cms"."_page_v_blocks_approach" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_deliverables_order_idx" ON "cms"."_page_v_blocks_deliverables" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_deliverables_parent_id_idx" ON "cms"."_page_v_blocks_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_deliverables_path_idx" ON "cms"."_page_v_blocks_deliverables" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_deliverables_shared_block_idx" ON "cms"."_page_v_blocks_deliverables" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_scope_boundaries_order_idx" ON "cms"."_page_v_blocks_scope_boundaries" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_scope_boundaries_parent_id_idx" ON "cms"."_page_v_blocks_scope_boundaries" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_scope_boundaries_path_idx" ON "cms"."_page_v_blocks_scope_boundaries" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_scope_boundaries_shared_block_idx" ON "cms"."_page_v_blocks_scope_boundaries" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_who_its_for_order_idx" ON "cms"."_page_v_blocks_who_its_for" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_who_its_for_parent_id_idx" ON "cms"."_page_v_blocks_who_its_for" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_who_its_for_path_idx" ON "cms"."_page_v_blocks_who_its_for" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_who_its_for_shared_block_idx" ON "cms"."_page_v_blocks_who_its_for" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_tech_stack_order_idx" ON "cms"."_page_v_blocks_tech_stack" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_tech_stack_parent_id_idx" ON "cms"."_page_v_blocks_tech_stack" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_tech_stack_path_idx" ON "cms"."_page_v_blocks_tech_stack" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_tech_stack_shared_block_idx" ON "cms"."_page_v_blocks_tech_stack" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_comparison_table_order_idx" ON "cms"."_page_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_comparison_table_parent_id_idx" ON "cms"."_page_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_comparison_table_path_idx" ON "cms"."_page_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_comparison_table_shared_block_idx" ON "cms"."_page_v_blocks_comparison_table" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_engagement_models_order_idx" ON "cms"."_page_v_blocks_engagement_models" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_engagement_models_parent_id_idx" ON "cms"."_page_v_blocks_engagement_models" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_engagement_models_path_idx" ON "cms"."_page_v_blocks_engagement_models" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_engagement_models_shared_block_idx" ON "cms"."_page_v_blocks_engagement_models" USING btree ("shared_block_id");
  CREATE INDEX "_page_v_blocks_use_cases_order_idx" ON "cms"."_page_v_blocks_use_cases" USING btree ("_order");
  CREATE INDEX "_page_v_blocks_use_cases_parent_id_idx" ON "cms"."_page_v_blocks_use_cases" USING btree ("_parent_id");
  CREATE INDEX "_page_v_blocks_use_cases_path_idx" ON "cms"."_page_v_blocks_use_cases" USING btree ("_path");
  CREATE INDEX "_page_v_blocks_use_cases_shared_block_idx" ON "cms"."_page_v_blocks_use_cases" USING btree ("shared_block_id");`)
  // SCT-04: shared-block references are RESTRICT (every new section type must call this).
  await db.execute(sql`SELECT cms.restrict_shared_block_fks()`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cms"."service_category_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."service_category_blocks_offering" CASCADE;
  DROP TABLE "cms"."service_category_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."service_category_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."service_category_blocks_approach" CASCADE;
  DROP TABLE "cms"."service_category_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."service_category_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."service_category_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."service_category_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."service_category_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."service_category_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."service_category_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_offering" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_approach" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."_service_category_v_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."service_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."service_blocks_offering" CASCADE;
  DROP TABLE "cms"."service_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."service_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."service_blocks_approach" CASCADE;
  DROP TABLE "cms"."service_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."service_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."service_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."service_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."service_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."service_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."service_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_offering" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_approach" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."_service_v_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."industry_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."industry_blocks_offering" CASCADE;
  DROP TABLE "cms"."industry_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."industry_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."industry_blocks_approach" CASCADE;
  DROP TABLE "cms"."industry_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."industry_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."industry_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."industry_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."industry_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."industry_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."industry_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_offering" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_approach" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."_industry_v_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."case_study_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."case_study_blocks_offering" CASCADE;
  DROP TABLE "cms"."case_study_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."case_study_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."case_study_blocks_approach" CASCADE;
  DROP TABLE "cms"."case_study_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."case_study_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."case_study_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."case_study_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."case_study_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."case_study_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."case_study_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_offering" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_approach" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."_case_study_v_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."article_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."article_blocks_offering" CASCADE;
  DROP TABLE "cms"."article_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."article_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."article_blocks_approach" CASCADE;
  DROP TABLE "cms"."article_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."article_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."article_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."article_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."article_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."article_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."article_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_offering" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_approach" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."_article_v_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."page_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."page_blocks_offering" CASCADE;
  DROP TABLE "cms"."page_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."page_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."page_blocks_approach" CASCADE;
  DROP TABLE "cms"."page_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."page_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."page_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."page_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."page_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."page_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."page_blocks_use_cases" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_direct_summary" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_offering" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_outcomes" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_capabilities" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_approach" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_deliverables" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_scope_boundaries" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_who_its_for" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_tech_stack" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_comparison_table" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_engagement_models" CASCADE;
  DROP TABLE "cms"."_page_v_blocks_use_cases" CASCADE;
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "cms"."enum_shared_block_type";
  CREATE TYPE "cms"."enum_shared_block_type" AS ENUM('challenges');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "type" SET DATA TYPE "cms"."enum_shared_block_type" USING "type"::"cms"."enum_shared_block_type";
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE "cms"."enum_shared_block_variant";
  CREATE TYPE "cms"."enum_shared_block_variant" AS ENUM('pairs', 'list');
  ALTER TABLE "cms"."shared_block" ALTER COLUMN "variant" SET DATA TYPE "cms"."enum_shared_block_variant" USING "variant"::"cms"."enum_shared_block_variant";
  DROP TYPE "cms"."enum_service_category_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum_service_category_blocks_offering_variant";
  DROP TYPE "cms"."enum_service_category_blocks_outcomes_variant";
  DROP TYPE "cms"."enum_service_category_blocks_capabilities_variant";
  DROP TYPE "cms"."enum_service_category_blocks_approach_variant";
  DROP TYPE "cms"."enum_service_category_blocks_deliverables_variant";
  DROP TYPE "cms"."enum_service_category_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum_service_category_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum_service_category_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum_service_category_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum_service_category_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum_service_category_blocks_use_cases_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_offering_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_outcomes_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_capabilities_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_approach_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_deliverables_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum__service_category_v_blocks_use_cases_variant";
  DROP TYPE "cms"."enum_service_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum_service_blocks_offering_variant";
  DROP TYPE "cms"."enum_service_blocks_outcomes_variant";
  DROP TYPE "cms"."enum_service_blocks_capabilities_variant";
  DROP TYPE "cms"."enum_service_blocks_approach_variant";
  DROP TYPE "cms"."enum_service_blocks_deliverables_variant";
  DROP TYPE "cms"."enum_service_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum_service_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum_service_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum_service_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum_service_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum_service_blocks_use_cases_variant";
  DROP TYPE "cms"."enum__service_v_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum__service_v_blocks_offering_variant";
  DROP TYPE "cms"."enum__service_v_blocks_outcomes_variant";
  DROP TYPE "cms"."enum__service_v_blocks_capabilities_variant";
  DROP TYPE "cms"."enum__service_v_blocks_approach_variant";
  DROP TYPE "cms"."enum__service_v_blocks_deliverables_variant";
  DROP TYPE "cms"."enum__service_v_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum__service_v_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum__service_v_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum__service_v_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum__service_v_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum__service_v_blocks_use_cases_variant";
  DROP TYPE "cms"."enum_industry_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum_industry_blocks_offering_variant";
  DROP TYPE "cms"."enum_industry_blocks_outcomes_variant";
  DROP TYPE "cms"."enum_industry_blocks_capabilities_variant";
  DROP TYPE "cms"."enum_industry_blocks_approach_variant";
  DROP TYPE "cms"."enum_industry_blocks_deliverables_variant";
  DROP TYPE "cms"."enum_industry_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum_industry_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum_industry_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum_industry_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum_industry_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum_industry_blocks_use_cases_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_offering_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_outcomes_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_capabilities_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_approach_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_deliverables_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum__industry_v_blocks_use_cases_variant";
  DROP TYPE "cms"."enum_case_study_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum_case_study_blocks_offering_variant";
  DROP TYPE "cms"."enum_case_study_blocks_outcomes_variant";
  DROP TYPE "cms"."enum_case_study_blocks_capabilities_variant";
  DROP TYPE "cms"."enum_case_study_blocks_approach_variant";
  DROP TYPE "cms"."enum_case_study_blocks_deliverables_variant";
  DROP TYPE "cms"."enum_case_study_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum_case_study_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum_case_study_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum_case_study_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum_case_study_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum_case_study_blocks_use_cases_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_offering_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_outcomes_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_capabilities_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_approach_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_deliverables_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum__case_study_v_blocks_use_cases_variant";
  DROP TYPE "cms"."enum_article_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum_article_blocks_offering_variant";
  DROP TYPE "cms"."enum_article_blocks_outcomes_variant";
  DROP TYPE "cms"."enum_article_blocks_capabilities_variant";
  DROP TYPE "cms"."enum_article_blocks_approach_variant";
  DROP TYPE "cms"."enum_article_blocks_deliverables_variant";
  DROP TYPE "cms"."enum_article_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum_article_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum_article_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum_article_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum_article_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum_article_blocks_use_cases_variant";
  DROP TYPE "cms"."enum__article_v_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum__article_v_blocks_offering_variant";
  DROP TYPE "cms"."enum__article_v_blocks_outcomes_variant";
  DROP TYPE "cms"."enum__article_v_blocks_capabilities_variant";
  DROP TYPE "cms"."enum__article_v_blocks_approach_variant";
  DROP TYPE "cms"."enum__article_v_blocks_deliverables_variant";
  DROP TYPE "cms"."enum__article_v_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum__article_v_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum__article_v_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum__article_v_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum__article_v_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum__article_v_blocks_use_cases_variant";
  DROP TYPE "cms"."enum_page_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum_page_blocks_offering_variant";
  DROP TYPE "cms"."enum_page_blocks_outcomes_variant";
  DROP TYPE "cms"."enum_page_blocks_capabilities_variant";
  DROP TYPE "cms"."enum_page_blocks_approach_variant";
  DROP TYPE "cms"."enum_page_blocks_deliverables_variant";
  DROP TYPE "cms"."enum_page_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum_page_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum_page_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum_page_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum_page_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum_page_blocks_use_cases_variant";
  DROP TYPE "cms"."enum__page_v_blocks_direct_summary_variant";
  DROP TYPE "cms"."enum__page_v_blocks_offering_variant";
  DROP TYPE "cms"."enum__page_v_blocks_outcomes_variant";
  DROP TYPE "cms"."enum__page_v_blocks_capabilities_variant";
  DROP TYPE "cms"."enum__page_v_blocks_approach_variant";
  DROP TYPE "cms"."enum__page_v_blocks_deliverables_variant";
  DROP TYPE "cms"."enum__page_v_blocks_scope_boundaries_variant";
  DROP TYPE "cms"."enum__page_v_blocks_who_its_for_variant";
  DROP TYPE "cms"."enum__page_v_blocks_tech_stack_variant";
  DROP TYPE "cms"."enum__page_v_blocks_comparison_table_variant";
  DROP TYPE "cms"."enum__page_v_blocks_engagement_models_variant";
  DROP TYPE "cms"."enum__page_v_blocks_use_cases_variant";`)
}
