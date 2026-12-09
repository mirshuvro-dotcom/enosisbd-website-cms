import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_case_study_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum_case_study_results_approval_state" AS ENUM('unverified', 'in_validation', 'approved', 'rejected');
  CREATE TYPE "cms"."enum_case_study_template_key" AS ENUM('case-study-detail');
  CREATE TYPE "cms"."enum_case_study_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum_case_study_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum_case_study_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum_case_study_permission_state" AS ENUM('not_requested', 'requested', 'named_approved', 'anonymized_approved', 'denied');
  CREATE TYPE "cms"."enum_case_study_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__case_study_v_version_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum__case_study_v_version_results_approval_state" AS ENUM('unverified', 'in_validation', 'approved', 'rejected');
  CREATE TYPE "cms"."enum__case_study_v_version_template_key" AS ENUM('case-study-detail');
  CREATE TYPE "cms"."enum__case_study_v_version_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum__case_study_v_version_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum__case_study_v_version_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum__case_study_v_version_permission_state" AS ENUM('not_requested', 'requested', 'named_approved', 'anonymized_approved', 'denied');
  CREATE TYPE "cms"."enum__case_study_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_testimonial_approval_state" AS ENUM('unverified', 'in_validation', 'approved', 'rejected');
  CREATE TYPE "cms"."enum_article_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum_article_template_key" AS ENUM('article-detail');
  CREATE TYPE "cms"."enum_article_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum_article_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum_article_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum_article_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__article_v_version_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum__article_v_version_template_key" AS ENUM('article-detail');
  CREATE TYPE "cms"."enum__article_v_version_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum__article_v_version_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum__article_v_version_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum__article_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_page_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum_page_template_key" AS ENUM('page-home', 'page-hub', 'page-company', 'page-contact', 'page-legal', 'page-campaign', 'page-system');
  CREATE TYPE "cms"."enum_page_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum_page_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum_page_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum_page_page_kind" AS ENUM('home', 'hub', 'company', 'contact', 'legal', 'campaign', 'system');
  CREATE TYPE "cms"."enum_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__page_v_version_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum__page_v_version_template_key" AS ENUM('page-home', 'page-hub', 'page-company', 'page-contact', 'page-legal', 'page-campaign', 'page-system');
  CREATE TYPE "cms"."enum__page_v_version_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum__page_v_version_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum__page_v_version_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum__page_v_version_page_kind" AS ENUM('home', 'hub', 'company', 'contact', 'legal', 'campaign', 'system');
  CREATE TYPE "cms"."enum__page_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "cms"."case_study_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum_case_study_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."case_study_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"metric_value" varchar,
  	"metric_unit" varchar,
  	"metric_period" varchar,
  	"source" varchar,
  	"approval_state" "cms"."enum_case_study_results_approval_state" DEFAULT 'unverified',
  	"expires_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."case_study" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"internal_name" varchar,
  	"title" varchar,
  	"h1" varchar,
  	"summary" varchar,
  	"slug" varchar,
  	"template_key" "cms"."enum_case_study_template_key",
  	"workflow_status" "cms"."enum_case_study_workflow_status" DEFAULT 'draft',
  	"owner_id" uuid,
  	"reviewer_id" uuid,
  	"source_id" varchar,
  	"created_by_id" uuid,
  	"updated_by_id" uuid,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_index_policy" "cms"."enum_case_study_seo_index_policy" DEFAULT 'index',
  	"seo_primary_keyword" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_canonical_override" varchar,
  	"seo_schema_type" "cms"."enum_case_study_seo_schema_type",
  	"seo_review_date" timestamp(3) with time zone,
  	"client_id" uuid,
  	"is_anonymized" boolean DEFAULT false,
  	"permission_state" "cms"."enum_case_study_permission_state" DEFAULT 'not_requested',
  	"duration_months" numeric,
  	"team_size" numeric,
  	"source_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_case_study_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."case_study_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v_version_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum__case_study_v_version_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."_case_study_v_version_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"statement" varchar,
  	"metric_value" varchar,
  	"metric_unit" varchar,
  	"metric_period" varchar,
  	"source" varchar,
  	"approval_state" "cms"."enum__case_study_v_version_results_approval_state" DEFAULT 'unverified',
  	"expires_at" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_internal_name" varchar,
  	"version_title" varchar,
  	"version_h1" varchar,
  	"version_summary" varchar,
  	"version_slug" varchar,
  	"version_template_key" "cms"."enum__case_study_v_version_template_key",
  	"version_workflow_status" "cms"."enum__case_study_v_version_workflow_status" DEFAULT 'draft',
  	"version_owner_id" uuid,
  	"version_reviewer_id" uuid,
  	"version_source_id" varchar,
  	"version_created_by_id" uuid,
  	"version_updated_by_id" uuid,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_index_policy" "cms"."enum__case_study_v_version_seo_index_policy" DEFAULT 'index',
  	"version_seo_primary_keyword" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_canonical_override" varchar,
  	"version_seo_schema_type" "cms"."enum__case_study_v_version_seo_schema_type",
  	"version_seo_review_date" timestamp(3) with time zone,
  	"version_client_id" uuid,
  	"version_is_anonymized" boolean DEFAULT false,
  	"version_permission_state" "cms"."enum__case_study_v_version_permission_state" DEFAULT 'not_requested',
  	"version_duration_months" numeric,
  	"version_team_size" numeric,
  	"version_source_url" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__case_study_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_case_study_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."testimonial" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"quote" varchar NOT NULL,
  	"attribution" varchar NOT NULL,
  	"case_study_id" uuid,
  	"client_id" uuid,
  	"source" varchar NOT NULL,
  	"approval_state" "cms"."enum_testimonial_approval_state" DEFAULT 'unverified' NOT NULL,
  	"expires_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."article_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum_article_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."article_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tag" varchar
  );
  
  CREATE TABLE "cms"."article_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "cms"."article" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"internal_name" varchar,
  	"title" varchar,
  	"h1" varchar,
  	"summary" varchar,
  	"slug" varchar,
  	"template_key" "cms"."enum_article_template_key",
  	"workflow_status" "cms"."enum_article_workflow_status" DEFAULT 'draft',
  	"owner_id" uuid,
  	"reviewer_id" uuid,
  	"source_id" varchar,
  	"created_by_id" uuid,
  	"updated_by_id" uuid,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_index_policy" "cms"."enum_article_seo_index_policy" DEFAULT 'index',
  	"seo_primary_keyword" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_canonical_override" varchar,
  	"seo_schema_type" "cms"."enum_article_seo_schema_type",
  	"seo_review_date" timestamp(3) with time zone,
  	"author_id" uuid,
  	"reviewer_author_id" uuid,
  	"category" varchar,
  	"published_at" timestamp(3) with time zone,
  	"content_updated_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_article_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."article_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."_article_v_version_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum__article_v_version_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."_article_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"tag" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_article_v_version_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_article_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_internal_name" varchar,
  	"version_title" varchar,
  	"version_h1" varchar,
  	"version_summary" varchar,
  	"version_slug" varchar,
  	"version_template_key" "cms"."enum__article_v_version_template_key",
  	"version_workflow_status" "cms"."enum__article_v_version_workflow_status" DEFAULT 'draft',
  	"version_owner_id" uuid,
  	"version_reviewer_id" uuid,
  	"version_source_id" varchar,
  	"version_created_by_id" uuid,
  	"version_updated_by_id" uuid,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_index_policy" "cms"."enum__article_v_version_seo_index_policy" DEFAULT 'index',
  	"version_seo_primary_keyword" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_canonical_override" varchar,
  	"version_seo_schema_type" "cms"."enum__article_v_version_seo_schema_type",
  	"version_seo_review_date" timestamp(3) with time zone,
  	"version_author_id" uuid,
  	"version_reviewer_author_id" uuid,
  	"version_category" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_content_updated_at" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__article_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_article_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."page_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum_page_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."page" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"internal_name" varchar,
  	"title" varchar,
  	"h1" varchar,
  	"summary" varchar,
  	"slug" varchar,
  	"template_key" "cms"."enum_page_template_key",
  	"workflow_status" "cms"."enum_page_workflow_status" DEFAULT 'draft',
  	"owner_id" uuid,
  	"reviewer_id" uuid,
  	"source_id" varchar,
  	"created_by_id" uuid,
  	"updated_by_id" uuid,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_index_policy" "cms"."enum_page_seo_index_policy" DEFAULT 'index',
  	"seo_primary_keyword" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_canonical_override" varchar,
  	"seo_schema_type" "cms"."enum_page_seo_schema_type",
  	"seo_review_date" timestamp(3) with time zone,
  	"page_kind" "cms"."enum_page_page_kind",
  	"is_singleton" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_page_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."page_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."_page_v_version_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum__page_v_version_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."_page_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_internal_name" varchar,
  	"version_title" varchar,
  	"version_h1" varchar,
  	"version_summary" varchar,
  	"version_slug" varchar,
  	"version_template_key" "cms"."enum__page_v_version_template_key",
  	"version_workflow_status" "cms"."enum__page_v_version_workflow_status" DEFAULT 'draft',
  	"version_owner_id" uuid,
  	"version_reviewer_id" uuid,
  	"version_source_id" varchar,
  	"version_created_by_id" uuid,
  	"version_updated_by_id" uuid,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_index_policy" "cms"."enum__page_v_version_seo_index_policy" DEFAULT 'index',
  	"version_seo_primary_keyword" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_canonical_override" varchar,
  	"version_seo_schema_type" "cms"."enum__page_v_version_seo_schema_type",
  	"version_seo_review_date" timestamp(3) with time zone,
  	"version_page_kind" "cms"."enum__page_v_version_page_kind",
  	"version_is_singleton" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__page_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_page_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "case_study_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "testimonial_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "article_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "page_id" uuid;
  ALTER TABLE "cms"."case_study_seo_robots_directives" ADD CONSTRAINT "case_study_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_results" ADD CONSTRAINT "case_study_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study" ADD CONSTRAINT "case_study_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study" ADD CONSTRAINT "case_study_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study" ADD CONSTRAINT "case_study_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study" ADD CONSTRAINT "case_study_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study" ADD CONSTRAINT "case_study_client_id_client_id_fk" FOREIGN KEY ("client_id") REFERENCES "cms"."client"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_texts" ADD CONSTRAINT "case_study_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_seo_robots_directives" ADD CONSTRAINT "_case_study_v_version_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_results" ADD CONSTRAINT "_case_study_v_version_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v" ADD CONSTRAINT "_case_study_v_parent_id_case_study_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."case_study"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v" ADD CONSTRAINT "_case_study_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v" ADD CONSTRAINT "_case_study_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v" ADD CONSTRAINT "_case_study_v_version_created_by_id_users_id_fk" FOREIGN KEY ("version_created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v" ADD CONSTRAINT "_case_study_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v" ADD CONSTRAINT "_case_study_v_version_client_id_client_id_fk" FOREIGN KEY ("version_client_id") REFERENCES "cms"."client"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_texts" ADD CONSTRAINT "_case_study_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."testimonial" ADD CONSTRAINT "testimonial_case_study_id_case_study_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "cms"."case_study"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."testimonial" ADD CONSTRAINT "testimonial_client_id_client_id_fk" FOREIGN KEY ("client_id") REFERENCES "cms"."client"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_seo_robots_directives" ADD CONSTRAINT "article_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_tags" ADD CONSTRAINT "article_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_references" ADD CONSTRAINT "article_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article" ADD CONSTRAINT "article_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article" ADD CONSTRAINT "article_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article" ADD CONSTRAINT "article_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article" ADD CONSTRAINT "article_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article" ADD CONSTRAINT "article_author_id_author_id_fk" FOREIGN KEY ("author_id") REFERENCES "cms"."author"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article" ADD CONSTRAINT "article_reviewer_author_id_author_id_fk" FOREIGN KEY ("reviewer_author_id") REFERENCES "cms"."author"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_texts" ADD CONSTRAINT "article_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_seo_robots_directives" ADD CONSTRAINT "_article_v_version_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_tags" ADD CONSTRAINT "_article_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_references" ADD CONSTRAINT "_article_v_version_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_parent_id_article_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."article"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_version_created_by_id_users_id_fk" FOREIGN KEY ("version_created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_version_author_id_author_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "cms"."author"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v" ADD CONSTRAINT "_article_v_version_reviewer_author_id_author_id_fk" FOREIGN KEY ("version_reviewer_author_id") REFERENCES "cms"."author"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_texts" ADD CONSTRAINT "_article_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page_seo_robots_directives" ADD CONSTRAINT "page_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."page" ADD CONSTRAINT "page_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page" ADD CONSTRAINT "page_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page" ADD CONSTRAINT "page_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page" ADD CONSTRAINT "page_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."page_texts" ADD CONSTRAINT "page_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_version_seo_robots_directives" ADD CONSTRAINT "_page_v_version_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_page_v" ADD CONSTRAINT "_page_v_parent_id_page_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."page"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v" ADD CONSTRAINT "_page_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v" ADD CONSTRAINT "_page_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v" ADD CONSTRAINT "_page_v_version_created_by_id_users_id_fk" FOREIGN KEY ("version_created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v" ADD CONSTRAINT "_page_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_page_v_texts" ADD CONSTRAINT "_page_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_study_seo_robots_directives_order_idx" ON "cms"."case_study_seo_robots_directives" USING btree ("order");
  CREATE INDEX "case_study_seo_robots_directives_parent_idx" ON "cms"."case_study_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "case_study_results_order_idx" ON "cms"."case_study_results" USING btree ("_order");
  CREATE INDEX "case_study_results_parent_id_idx" ON "cms"."case_study_results" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "case_study_slug_idx" ON "cms"."case_study" USING btree ("slug");
  CREATE INDEX "case_study_owner_idx" ON "cms"."case_study" USING btree ("owner_id");
  CREATE INDEX "case_study_reviewer_idx" ON "cms"."case_study" USING btree ("reviewer_id");
  CREATE INDEX "case_study_source_id_idx" ON "cms"."case_study" USING btree ("source_id");
  CREATE INDEX "case_study_created_by_idx" ON "cms"."case_study" USING btree ("created_by_id");
  CREATE INDEX "case_study_updated_by_idx" ON "cms"."case_study" USING btree ("updated_by_id");
  CREATE INDEX "case_study_client_idx" ON "cms"."case_study" USING btree ("client_id");
  CREATE INDEX "case_study_updated_at_idx" ON "cms"."case_study" USING btree ("updated_at");
  CREATE INDEX "case_study_created_at_idx" ON "cms"."case_study" USING btree ("created_at");
  CREATE INDEX "case_study__status_idx" ON "cms"."case_study" USING btree ("_status");
  CREATE INDEX "case_study_texts_order_parent" ON "cms"."case_study_texts" USING btree ("order","parent_id");
  CREATE INDEX "_case_study_v_version_seo_robots_directives_order_idx" ON "cms"."_case_study_v_version_seo_robots_directives" USING btree ("order");
  CREATE INDEX "_case_study_v_version_seo_robots_directives_parent_idx" ON "cms"."_case_study_v_version_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "_case_study_v_version_results_order_idx" ON "cms"."_case_study_v_version_results" USING btree ("_order");
  CREATE INDEX "_case_study_v_version_results_parent_id_idx" ON "cms"."_case_study_v_version_results" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_parent_idx" ON "cms"."_case_study_v" USING btree ("parent_id");
  CREATE INDEX "_case_study_v_version_version_slug_idx" ON "cms"."_case_study_v" USING btree ("version_slug");
  CREATE INDEX "_case_study_v_version_version_owner_idx" ON "cms"."_case_study_v" USING btree ("version_owner_id");
  CREATE INDEX "_case_study_v_version_version_reviewer_idx" ON "cms"."_case_study_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_case_study_v_version_version_source_id_idx" ON "cms"."_case_study_v" USING btree ("version_source_id");
  CREATE INDEX "_case_study_v_version_version_created_by_idx" ON "cms"."_case_study_v" USING btree ("version_created_by_id");
  CREATE INDEX "_case_study_v_version_version_updated_by_idx" ON "cms"."_case_study_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_case_study_v_version_version_client_idx" ON "cms"."_case_study_v" USING btree ("version_client_id");
  CREATE INDEX "_case_study_v_version_version_updated_at_idx" ON "cms"."_case_study_v" USING btree ("version_updated_at");
  CREATE INDEX "_case_study_v_version_version_created_at_idx" ON "cms"."_case_study_v" USING btree ("version_created_at");
  CREATE INDEX "_case_study_v_version_version__status_idx" ON "cms"."_case_study_v" USING btree ("version__status");
  CREATE INDEX "_case_study_v_created_at_idx" ON "cms"."_case_study_v" USING btree ("created_at");
  CREATE INDEX "_case_study_v_updated_at_idx" ON "cms"."_case_study_v" USING btree ("updated_at");
  CREATE INDEX "_case_study_v_latest_idx" ON "cms"."_case_study_v" USING btree ("latest");
  CREATE INDEX "_case_study_v_texts_order_parent" ON "cms"."_case_study_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "testimonial_case_study_idx" ON "cms"."testimonial" USING btree ("case_study_id");
  CREATE INDEX "testimonial_client_idx" ON "cms"."testimonial" USING btree ("client_id");
  CREATE INDEX "testimonial_updated_at_idx" ON "cms"."testimonial" USING btree ("updated_at");
  CREATE INDEX "testimonial_created_at_idx" ON "cms"."testimonial" USING btree ("created_at");
  CREATE INDEX "article_seo_robots_directives_order_idx" ON "cms"."article_seo_robots_directives" USING btree ("order");
  CREATE INDEX "article_seo_robots_directives_parent_idx" ON "cms"."article_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "article_tags_order_idx" ON "cms"."article_tags" USING btree ("_order");
  CREATE INDEX "article_tags_parent_id_idx" ON "cms"."article_tags" USING btree ("_parent_id");
  CREATE INDEX "article_references_order_idx" ON "cms"."article_references" USING btree ("_order");
  CREATE INDEX "article_references_parent_id_idx" ON "cms"."article_references" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "article_slug_idx" ON "cms"."article" USING btree ("slug");
  CREATE INDEX "article_owner_idx" ON "cms"."article" USING btree ("owner_id");
  CREATE INDEX "article_reviewer_idx" ON "cms"."article" USING btree ("reviewer_id");
  CREATE INDEX "article_source_id_idx" ON "cms"."article" USING btree ("source_id");
  CREATE INDEX "article_created_by_idx" ON "cms"."article" USING btree ("created_by_id");
  CREATE INDEX "article_updated_by_idx" ON "cms"."article" USING btree ("updated_by_id");
  CREATE INDEX "article_author_idx" ON "cms"."article" USING btree ("author_id");
  CREATE INDEX "article_reviewer_author_idx" ON "cms"."article" USING btree ("reviewer_author_id");
  CREATE INDEX "article_updated_at_idx" ON "cms"."article" USING btree ("updated_at");
  CREATE INDEX "article_created_at_idx" ON "cms"."article" USING btree ("created_at");
  CREATE INDEX "article__status_idx" ON "cms"."article" USING btree ("_status");
  CREATE INDEX "article_texts_order_parent" ON "cms"."article_texts" USING btree ("order","parent_id");
  CREATE INDEX "_article_v_version_seo_robots_directives_order_idx" ON "cms"."_article_v_version_seo_robots_directives" USING btree ("order");
  CREATE INDEX "_article_v_version_seo_robots_directives_parent_idx" ON "cms"."_article_v_version_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "_article_v_version_tags_order_idx" ON "cms"."_article_v_version_tags" USING btree ("_order");
  CREATE INDEX "_article_v_version_tags_parent_id_idx" ON "cms"."_article_v_version_tags" USING btree ("_parent_id");
  CREATE INDEX "_article_v_version_references_order_idx" ON "cms"."_article_v_version_references" USING btree ("_order");
  CREATE INDEX "_article_v_version_references_parent_id_idx" ON "cms"."_article_v_version_references" USING btree ("_parent_id");
  CREATE INDEX "_article_v_parent_idx" ON "cms"."_article_v" USING btree ("parent_id");
  CREATE INDEX "_article_v_version_version_slug_idx" ON "cms"."_article_v" USING btree ("version_slug");
  CREATE INDEX "_article_v_version_version_owner_idx" ON "cms"."_article_v" USING btree ("version_owner_id");
  CREATE INDEX "_article_v_version_version_reviewer_idx" ON "cms"."_article_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_article_v_version_version_source_id_idx" ON "cms"."_article_v" USING btree ("version_source_id");
  CREATE INDEX "_article_v_version_version_created_by_idx" ON "cms"."_article_v" USING btree ("version_created_by_id");
  CREATE INDEX "_article_v_version_version_updated_by_idx" ON "cms"."_article_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_article_v_version_version_author_idx" ON "cms"."_article_v" USING btree ("version_author_id");
  CREATE INDEX "_article_v_version_version_reviewer_author_idx" ON "cms"."_article_v" USING btree ("version_reviewer_author_id");
  CREATE INDEX "_article_v_version_version_updated_at_idx" ON "cms"."_article_v" USING btree ("version_updated_at");
  CREATE INDEX "_article_v_version_version_created_at_idx" ON "cms"."_article_v" USING btree ("version_created_at");
  CREATE INDEX "_article_v_version_version__status_idx" ON "cms"."_article_v" USING btree ("version__status");
  CREATE INDEX "_article_v_created_at_idx" ON "cms"."_article_v" USING btree ("created_at");
  CREATE INDEX "_article_v_updated_at_idx" ON "cms"."_article_v" USING btree ("updated_at");
  CREATE INDEX "_article_v_latest_idx" ON "cms"."_article_v" USING btree ("latest");
  CREATE INDEX "_article_v_texts_order_parent" ON "cms"."_article_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "page_seo_robots_directives_order_idx" ON "cms"."page_seo_robots_directives" USING btree ("order");
  CREATE INDEX "page_seo_robots_directives_parent_idx" ON "cms"."page_seo_robots_directives" USING btree ("parent_id");
  CREATE UNIQUE INDEX "page_slug_idx" ON "cms"."page" USING btree ("slug");
  CREATE INDEX "page_owner_idx" ON "cms"."page" USING btree ("owner_id");
  CREATE INDEX "page_reviewer_idx" ON "cms"."page" USING btree ("reviewer_id");
  CREATE INDEX "page_source_id_idx" ON "cms"."page" USING btree ("source_id");
  CREATE INDEX "page_created_by_idx" ON "cms"."page" USING btree ("created_by_id");
  CREATE INDEX "page_updated_by_idx" ON "cms"."page" USING btree ("updated_by_id");
  CREATE INDEX "page_updated_at_idx" ON "cms"."page" USING btree ("updated_at");
  CREATE INDEX "page_created_at_idx" ON "cms"."page" USING btree ("created_at");
  CREATE INDEX "page__status_idx" ON "cms"."page" USING btree ("_status");
  CREATE INDEX "page_texts_order_parent" ON "cms"."page_texts" USING btree ("order","parent_id");
  CREATE INDEX "_page_v_version_seo_robots_directives_order_idx" ON "cms"."_page_v_version_seo_robots_directives" USING btree ("order");
  CREATE INDEX "_page_v_version_seo_robots_directives_parent_idx" ON "cms"."_page_v_version_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "_page_v_parent_idx" ON "cms"."_page_v" USING btree ("parent_id");
  CREATE INDEX "_page_v_version_version_slug_idx" ON "cms"."_page_v" USING btree ("version_slug");
  CREATE INDEX "_page_v_version_version_owner_idx" ON "cms"."_page_v" USING btree ("version_owner_id");
  CREATE INDEX "_page_v_version_version_reviewer_idx" ON "cms"."_page_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_page_v_version_version_source_id_idx" ON "cms"."_page_v" USING btree ("version_source_id");
  CREATE INDEX "_page_v_version_version_created_by_idx" ON "cms"."_page_v" USING btree ("version_created_by_id");
  CREATE INDEX "_page_v_version_version_updated_by_idx" ON "cms"."_page_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_page_v_version_version_updated_at_idx" ON "cms"."_page_v" USING btree ("version_updated_at");
  CREATE INDEX "_page_v_version_version_created_at_idx" ON "cms"."_page_v" USING btree ("version_created_at");
  CREATE INDEX "_page_v_version_version__status_idx" ON "cms"."_page_v" USING btree ("version__status");
  CREATE INDEX "_page_v_created_at_idx" ON "cms"."_page_v" USING btree ("created_at");
  CREATE INDEX "_page_v_updated_at_idx" ON "cms"."_page_v" USING btree ("updated_at");
  CREATE INDEX "_page_v_latest_idx" ON "cms"."_page_v" USING btree ("latest");
  CREATE INDEX "_page_v_texts_order_parent" ON "cms"."_page_v_texts" USING btree ("order","parent_id");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_study_fk" FOREIGN KEY ("case_study_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonial_fk" FOREIGN KEY ("testimonial_id") REFERENCES "cms"."testimonial"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_article_fk" FOREIGN KEY ("article_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_page_fk" FOREIGN KEY ("page_id") REFERENCES "cms"."page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_case_study_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("case_study_id");
  CREATE INDEX "payload_locked_documents_rels_testimonial_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("testimonial_id");
  CREATE INDEX "payload_locked_documents_rels_article_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("article_id");
  CREATE INDEX "payload_locked_documents_rels_page_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("page_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."case_study_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_results" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."case_study_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_version_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_version_results" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_case_study_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."testimonial" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."article_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_version_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_version_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_version_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_article_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."page_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_version_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_page_v_texts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."case_study_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."case_study_results" CASCADE;
  DROP TABLE "cms"."case_study" CASCADE;
  DROP TABLE "cms"."case_study_texts" CASCADE;
  DROP TABLE "cms"."_case_study_v_version_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."_case_study_v_version_results" CASCADE;
  DROP TABLE "cms"."_case_study_v" CASCADE;
  DROP TABLE "cms"."_case_study_v_texts" CASCADE;
  DROP TABLE "cms"."testimonial" CASCADE;
  DROP TABLE "cms"."article_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."article_tags" CASCADE;
  DROP TABLE "cms"."article_references" CASCADE;
  DROP TABLE "cms"."article" CASCADE;
  DROP TABLE "cms"."article_texts" CASCADE;
  DROP TABLE "cms"."_article_v_version_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."_article_v_version_tags" CASCADE;
  DROP TABLE "cms"."_article_v_version_references" CASCADE;
  DROP TABLE "cms"."_article_v" CASCADE;
  DROP TABLE "cms"."_article_v_texts" CASCADE;
  DROP TABLE "cms"."page_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."page" CASCADE;
  DROP TABLE "cms"."page_texts" CASCADE;
  DROP TABLE "cms"."_page_v_version_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."_page_v" CASCADE;
  DROP TABLE "cms"."_page_v_texts" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_case_study_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_testimonial_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_article_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_page_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_case_study_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_testimonial_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_article_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_page_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "case_study_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "testimonial_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "article_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "page_id";
  DROP TYPE "cms"."enum_case_study_seo_robots_directives";
  DROP TYPE "cms"."enum_case_study_results_approval_state";
  DROP TYPE "cms"."enum_case_study_template_key";
  DROP TYPE "cms"."enum_case_study_workflow_status";
  DROP TYPE "cms"."enum_case_study_seo_index_policy";
  DROP TYPE "cms"."enum_case_study_seo_schema_type";
  DROP TYPE "cms"."enum_case_study_permission_state";
  DROP TYPE "cms"."enum_case_study_status";
  DROP TYPE "cms"."enum__case_study_v_version_seo_robots_directives";
  DROP TYPE "cms"."enum__case_study_v_version_results_approval_state";
  DROP TYPE "cms"."enum__case_study_v_version_template_key";
  DROP TYPE "cms"."enum__case_study_v_version_workflow_status";
  DROP TYPE "cms"."enum__case_study_v_version_seo_index_policy";
  DROP TYPE "cms"."enum__case_study_v_version_seo_schema_type";
  DROP TYPE "cms"."enum__case_study_v_version_permission_state";
  DROP TYPE "cms"."enum__case_study_v_version_status";
  DROP TYPE "cms"."enum_testimonial_approval_state";
  DROP TYPE "cms"."enum_article_seo_robots_directives";
  DROP TYPE "cms"."enum_article_template_key";
  DROP TYPE "cms"."enum_article_workflow_status";
  DROP TYPE "cms"."enum_article_seo_index_policy";
  DROP TYPE "cms"."enum_article_seo_schema_type";
  DROP TYPE "cms"."enum_article_status";
  DROP TYPE "cms"."enum__article_v_version_seo_robots_directives";
  DROP TYPE "cms"."enum__article_v_version_template_key";
  DROP TYPE "cms"."enum__article_v_version_workflow_status";
  DROP TYPE "cms"."enum__article_v_version_seo_index_policy";
  DROP TYPE "cms"."enum__article_v_version_seo_schema_type";
  DROP TYPE "cms"."enum__article_v_version_status";
  DROP TYPE "cms"."enum_page_seo_robots_directives";
  DROP TYPE "cms"."enum_page_template_key";
  DROP TYPE "cms"."enum_page_workflow_status";
  DROP TYPE "cms"."enum_page_seo_index_policy";
  DROP TYPE "cms"."enum_page_seo_schema_type";
  DROP TYPE "cms"."enum_page_page_kind";
  DROP TYPE "cms"."enum_page_status";
  DROP TYPE "cms"."enum__page_v_version_seo_robots_directives";
  DROP TYPE "cms"."enum__page_v_version_template_key";
  DROP TYPE "cms"."enum__page_v_version_workflow_status";
  DROP TYPE "cms"."enum__page_v_version_seo_index_policy";
  DROP TYPE "cms"."enum__page_v_version_seo_schema_type";
  DROP TYPE "cms"."enum__page_v_version_page_kind";
  DROP TYPE "cms"."enum__page_v_version_status";`)
}
