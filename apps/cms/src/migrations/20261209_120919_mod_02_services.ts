import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_service_category_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum_service_category_template_key" AS ENUM('service-category');
  CREATE TYPE "cms"."enum_service_category_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum_service_category_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum_service_category_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum_service_category_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__service_category_v_version_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum__service_category_v_version_template_key" AS ENUM('service-category');
  CREATE TYPE "cms"."enum__service_category_v_version_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum__service_category_v_version_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum__service_category_v_version_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum__service_category_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_service_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum_service_template_key" AS ENUM('service-standard', 'service-technical', 'service-conversion');
  CREATE TYPE "cms"."enum_service_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum_service_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum_service_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum_service_variant" AS ENUM('standard', 'technical', 'conversion');
  CREATE TYPE "cms"."enum_service_launch_tier" AS ENUM('p0', 'p1', 'p2');
  CREATE TYPE "cms"."enum_service_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__service_v_version_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum__service_v_version_template_key" AS ENUM('service-standard', 'service-technical', 'service-conversion');
  CREATE TYPE "cms"."enum__service_v_version_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum__service_v_version_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum__service_v_version_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum__service_v_version_variant" AS ENUM('standard', 'technical', 'conversion');
  CREATE TYPE "cms"."enum__service_v_version_launch_tier" AS ENUM('p0', 'p1', 'p2');
  CREATE TYPE "cms"."enum__service_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "cms"."service_category_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum_service_category_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."service_category" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"internal_name" varchar,
  	"title" varchar,
  	"h1" varchar,
  	"summary" varchar,
  	"slug" varchar,
  	"template_key" "cms"."enum_service_category_template_key",
  	"workflow_status" "cms"."enum_service_category_workflow_status" DEFAULT 'draft',
  	"owner_id" uuid,
  	"reviewer_id" uuid,
  	"source_id" varchar,
  	"created_by_id" uuid,
  	"updated_by_id" uuid,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_index_policy" "cms"."enum_service_category_seo_index_policy" DEFAULT 'index',
  	"seo_primary_keyword" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_canonical_override" varchar,
  	"seo_schema_type" "cms"."enum_service_category_seo_schema_type",
  	"seo_review_date" timestamp(3) with time zone,
  	"display_order" numeric DEFAULT 0,
  	"has_landing_page" boolean DEFAULT false,
  	"business_objective" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_service_category_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."service_category_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."_service_category_v_version_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum__service_category_v_version_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."_service_category_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_internal_name" varchar,
  	"version_title" varchar,
  	"version_h1" varchar,
  	"version_summary" varchar,
  	"version_slug" varchar,
  	"version_template_key" "cms"."enum__service_category_v_version_template_key",
  	"version_workflow_status" "cms"."enum__service_category_v_version_workflow_status" DEFAULT 'draft',
  	"version_owner_id" uuid,
  	"version_reviewer_id" uuid,
  	"version_source_id" varchar,
  	"version_created_by_id" uuid,
  	"version_updated_by_id" uuid,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_index_policy" "cms"."enum__service_category_v_version_seo_index_policy" DEFAULT 'index',
  	"version_seo_primary_keyword" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_canonical_override" varchar,
  	"version_seo_schema_type" "cms"."enum__service_category_v_version_seo_schema_type",
  	"version_seo_review_date" timestamp(3) with time zone,
  	"version_display_order" numeric DEFAULT 0,
  	"version_has_landing_page" boolean DEFAULT false,
  	"version_business_objective" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__service_category_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_service_category_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."service_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum_service_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."service" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"internal_name" varchar,
  	"title" varchar,
  	"h1" varchar,
  	"summary" varchar,
  	"slug" varchar,
  	"template_key" "cms"."enum_service_template_key",
  	"workflow_status" "cms"."enum_service_workflow_status" DEFAULT 'draft',
  	"owner_id" uuid,
  	"reviewer_id" uuid,
  	"source_id" varchar,
  	"created_by_id" uuid,
  	"updated_by_id" uuid,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_index_policy" "cms"."enum_service_seo_index_policy" DEFAULT 'index',
  	"seo_primary_keyword" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_canonical_override" varchar,
  	"seo_schema_type" "cms"."enum_service_seo_schema_type",
  	"seo_review_date" timestamp(3) with time zone,
  	"category_id" uuid,
  	"variant" "cms"."enum_service_variant" DEFAULT 'standard',
  	"display_order" numeric DEFAULT 0,
  	"primary_keyword" varchar,
  	"us_monthly_sv" numeric,
  	"launch_tier" "cms"."enum_service_launch_tier",
  	"proof_required" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_service_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."service_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."_service_v_version_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum__service_v_version_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."_service_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_internal_name" varchar,
  	"version_title" varchar,
  	"version_h1" varchar,
  	"version_summary" varchar,
  	"version_slug" varchar,
  	"version_template_key" "cms"."enum__service_v_version_template_key",
  	"version_workflow_status" "cms"."enum__service_v_version_workflow_status" DEFAULT 'draft',
  	"version_owner_id" uuid,
  	"version_reviewer_id" uuid,
  	"version_source_id" varchar,
  	"version_created_by_id" uuid,
  	"version_updated_by_id" uuid,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_index_policy" "cms"."enum__service_v_version_seo_index_policy" DEFAULT 'index',
  	"version_seo_primary_keyword" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_canonical_override" varchar,
  	"version_seo_schema_type" "cms"."enum__service_v_version_seo_schema_type",
  	"version_seo_review_date" timestamp(3) with time zone,
  	"version_category_id" uuid,
  	"version_variant" "cms"."enum__service_v_version_variant" DEFAULT 'standard',
  	"version_display_order" numeric DEFAULT 0,
  	"version_primary_keyword" varchar,
  	"version_us_monthly_sv" numeric,
  	"version_launch_tier" "cms"."enum__service_v_version_launch_tier",
  	"version_proof_required" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__service_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_service_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."service_offer" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_service_id" uuid NOT NULL,
  	"name" varchar NOT NULL,
  	"summary" varchar,
  	"engagement_note" varchar,
  	"display_order" numeric DEFAULT 0 NOT NULL,
  	"enabled" boolean DEFAULT true NOT NULL,
  	"source_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "service_category_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "service_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "service_offer_id" uuid;
  ALTER TABLE "cms"."service_category_seo_robots_directives" ADD CONSTRAINT "service_category_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_category" ADD CONSTRAINT "service_category_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category" ADD CONSTRAINT "service_category_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category" ADD CONSTRAINT "service_category_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category" ADD CONSTRAINT "service_category_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_category_texts" ADD CONSTRAINT "service_category_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_version_seo_robots_directives" ADD CONSTRAINT "_service_category_v_version_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v" ADD CONSTRAINT "_service_category_v_parent_id_service_category_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."service_category"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v" ADD CONSTRAINT "_service_category_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v" ADD CONSTRAINT "_service_category_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v" ADD CONSTRAINT "_service_category_v_version_created_by_id_users_id_fk" FOREIGN KEY ("version_created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v" ADD CONSTRAINT "_service_category_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_category_v_texts" ADD CONSTRAINT "_service_category_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_service_category_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_seo_robots_directives" ADD CONSTRAINT "service_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service" ADD CONSTRAINT "service_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service" ADD CONSTRAINT "service_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service" ADD CONSTRAINT "service_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service" ADD CONSTRAINT "service_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service" ADD CONSTRAINT "service_category_id_service_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "cms"."service_category"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_texts" ADD CONSTRAINT "service_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_version_seo_robots_directives" ADD CONSTRAINT "_service_v_version_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v" ADD CONSTRAINT "_service_v_parent_id_service_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."service"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v" ADD CONSTRAINT "_service_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v" ADD CONSTRAINT "_service_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v" ADD CONSTRAINT "_service_v_version_created_by_id_users_id_fk" FOREIGN KEY ("version_created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v" ADD CONSTRAINT "_service_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v" ADD CONSTRAINT "_service_v_version_category_id_service_category_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "cms"."service_category"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_texts" ADD CONSTRAINT "_service_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_offer" ADD CONSTRAINT "service_offer_parent_service_id_service_id_fk" FOREIGN KEY ("parent_service_id") REFERENCES "cms"."service"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "service_category_seo_robots_directives_order_idx" ON "cms"."service_category_seo_robots_directives" USING btree ("order");
  CREATE INDEX "service_category_seo_robots_directives_parent_idx" ON "cms"."service_category_seo_robots_directives" USING btree ("parent_id");
  CREATE UNIQUE INDEX "service_category_slug_idx" ON "cms"."service_category" USING btree ("slug");
  CREATE INDEX "service_category_owner_idx" ON "cms"."service_category" USING btree ("owner_id");
  CREATE INDEX "service_category_reviewer_idx" ON "cms"."service_category" USING btree ("reviewer_id");
  CREATE INDEX "service_category_source_id_idx" ON "cms"."service_category" USING btree ("source_id");
  CREATE INDEX "service_category_created_by_idx" ON "cms"."service_category" USING btree ("created_by_id");
  CREATE INDEX "service_category_updated_by_idx" ON "cms"."service_category" USING btree ("updated_by_id");
  CREATE INDEX "service_category_updated_at_idx" ON "cms"."service_category" USING btree ("updated_at");
  CREATE INDEX "service_category_created_at_idx" ON "cms"."service_category" USING btree ("created_at");
  CREATE INDEX "service_category__status_idx" ON "cms"."service_category" USING btree ("_status");
  CREATE INDEX "service_category_texts_order_parent" ON "cms"."service_category_texts" USING btree ("order","parent_id");
  CREATE INDEX "_service_category_v_version_seo_robots_directives_order_idx" ON "cms"."_service_category_v_version_seo_robots_directives" USING btree ("order");
  CREATE INDEX "_service_category_v_version_seo_robots_directives_parent_idx" ON "cms"."_service_category_v_version_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "_service_category_v_parent_idx" ON "cms"."_service_category_v" USING btree ("parent_id");
  CREATE INDEX "_service_category_v_version_version_slug_idx" ON "cms"."_service_category_v" USING btree ("version_slug");
  CREATE INDEX "_service_category_v_version_version_owner_idx" ON "cms"."_service_category_v" USING btree ("version_owner_id");
  CREATE INDEX "_service_category_v_version_version_reviewer_idx" ON "cms"."_service_category_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_service_category_v_version_version_source_id_idx" ON "cms"."_service_category_v" USING btree ("version_source_id");
  CREATE INDEX "_service_category_v_version_version_created_by_idx" ON "cms"."_service_category_v" USING btree ("version_created_by_id");
  CREATE INDEX "_service_category_v_version_version_updated_by_idx" ON "cms"."_service_category_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_service_category_v_version_version_updated_at_idx" ON "cms"."_service_category_v" USING btree ("version_updated_at");
  CREATE INDEX "_service_category_v_version_version_created_at_idx" ON "cms"."_service_category_v" USING btree ("version_created_at");
  CREATE INDEX "_service_category_v_version_version__status_idx" ON "cms"."_service_category_v" USING btree ("version__status");
  CREATE INDEX "_service_category_v_created_at_idx" ON "cms"."_service_category_v" USING btree ("created_at");
  CREATE INDEX "_service_category_v_updated_at_idx" ON "cms"."_service_category_v" USING btree ("updated_at");
  CREATE INDEX "_service_category_v_latest_idx" ON "cms"."_service_category_v" USING btree ("latest");
  CREATE INDEX "_service_category_v_texts_order_parent" ON "cms"."_service_category_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "service_seo_robots_directives_order_idx" ON "cms"."service_seo_robots_directives" USING btree ("order");
  CREATE INDEX "service_seo_robots_directives_parent_idx" ON "cms"."service_seo_robots_directives" USING btree ("parent_id");
  CREATE UNIQUE INDEX "service_slug_idx" ON "cms"."service" USING btree ("slug");
  CREATE INDEX "service_owner_idx" ON "cms"."service" USING btree ("owner_id");
  CREATE INDEX "service_reviewer_idx" ON "cms"."service" USING btree ("reviewer_id");
  CREATE INDEX "service_source_id_idx" ON "cms"."service" USING btree ("source_id");
  CREATE INDEX "service_created_by_idx" ON "cms"."service" USING btree ("created_by_id");
  CREATE INDEX "service_updated_by_idx" ON "cms"."service" USING btree ("updated_by_id");
  CREATE INDEX "service_category_idx" ON "cms"."service" USING btree ("category_id");
  CREATE INDEX "service_updated_at_idx" ON "cms"."service" USING btree ("updated_at");
  CREATE INDEX "service_created_at_idx" ON "cms"."service" USING btree ("created_at");
  CREATE INDEX "service__status_idx" ON "cms"."service" USING btree ("_status");
  CREATE INDEX "service_texts_order_parent" ON "cms"."service_texts" USING btree ("order","parent_id");
  CREATE INDEX "_service_v_version_seo_robots_directives_order_idx" ON "cms"."_service_v_version_seo_robots_directives" USING btree ("order");
  CREATE INDEX "_service_v_version_seo_robots_directives_parent_idx" ON "cms"."_service_v_version_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "_service_v_parent_idx" ON "cms"."_service_v" USING btree ("parent_id");
  CREATE INDEX "_service_v_version_version_slug_idx" ON "cms"."_service_v" USING btree ("version_slug");
  CREATE INDEX "_service_v_version_version_owner_idx" ON "cms"."_service_v" USING btree ("version_owner_id");
  CREATE INDEX "_service_v_version_version_reviewer_idx" ON "cms"."_service_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_service_v_version_version_source_id_idx" ON "cms"."_service_v" USING btree ("version_source_id");
  CREATE INDEX "_service_v_version_version_created_by_idx" ON "cms"."_service_v" USING btree ("version_created_by_id");
  CREATE INDEX "_service_v_version_version_updated_by_idx" ON "cms"."_service_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_service_v_version_version_category_idx" ON "cms"."_service_v" USING btree ("version_category_id");
  CREATE INDEX "_service_v_version_version_updated_at_idx" ON "cms"."_service_v" USING btree ("version_updated_at");
  CREATE INDEX "_service_v_version_version_created_at_idx" ON "cms"."_service_v" USING btree ("version_created_at");
  CREATE INDEX "_service_v_version_version__status_idx" ON "cms"."_service_v" USING btree ("version__status");
  CREATE INDEX "_service_v_created_at_idx" ON "cms"."_service_v" USING btree ("created_at");
  CREATE INDEX "_service_v_updated_at_idx" ON "cms"."_service_v" USING btree ("updated_at");
  CREATE INDEX "_service_v_latest_idx" ON "cms"."_service_v" USING btree ("latest");
  CREATE INDEX "_service_v_texts_order_parent" ON "cms"."_service_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "service_offer_parent_service_idx" ON "cms"."service_offer" USING btree ("parent_service_id");
  CREATE INDEX "service_offer_updated_at_idx" ON "cms"."service_offer" USING btree ("updated_at");
  CREATE INDEX "service_offer_created_at_idx" ON "cms"."service_offer" USING btree ("created_at");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_service_category_fk" FOREIGN KEY ("service_category_id") REFERENCES "cms"."service_category"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_service_fk" FOREIGN KEY ("service_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_service_offer_fk" FOREIGN KEY ("service_offer_id") REFERENCES "cms"."service_offer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_service_category_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("service_category_id");
  CREATE INDEX "payload_locked_documents_rels_service_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("service_id");
  CREATE INDEX "payload_locked_documents_rels_service_offer_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("service_offer_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."service_category_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_category" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_category_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_version_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_category_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_version_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_service_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."service_offer" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."service_category_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."service_category" CASCADE;
  DROP TABLE "cms"."service_category_texts" CASCADE;
  DROP TABLE "cms"."_service_category_v_version_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."_service_category_v" CASCADE;
  DROP TABLE "cms"."_service_category_v_texts" CASCADE;
  DROP TABLE "cms"."service_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."service" CASCADE;
  DROP TABLE "cms"."service_texts" CASCADE;
  DROP TABLE "cms"."_service_v_version_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."_service_v" CASCADE;
  DROP TABLE "cms"."_service_v_texts" CASCADE;
  DROP TABLE "cms"."service_offer" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_service_category_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_service_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_service_offer_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_service_category_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_service_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_service_offer_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "service_category_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "service_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "service_offer_id";
  DROP TYPE "cms"."enum_service_category_seo_robots_directives";
  DROP TYPE "cms"."enum_service_category_template_key";
  DROP TYPE "cms"."enum_service_category_workflow_status";
  DROP TYPE "cms"."enum_service_category_seo_index_policy";
  DROP TYPE "cms"."enum_service_category_seo_schema_type";
  DROP TYPE "cms"."enum_service_category_status";
  DROP TYPE "cms"."enum__service_category_v_version_seo_robots_directives";
  DROP TYPE "cms"."enum__service_category_v_version_template_key";
  DROP TYPE "cms"."enum__service_category_v_version_workflow_status";
  DROP TYPE "cms"."enum__service_category_v_version_seo_index_policy";
  DROP TYPE "cms"."enum__service_category_v_version_seo_schema_type";
  DROP TYPE "cms"."enum__service_category_v_version_status";
  DROP TYPE "cms"."enum_service_seo_robots_directives";
  DROP TYPE "cms"."enum_service_template_key";
  DROP TYPE "cms"."enum_service_workflow_status";
  DROP TYPE "cms"."enum_service_seo_index_policy";
  DROP TYPE "cms"."enum_service_seo_schema_type";
  DROP TYPE "cms"."enum_service_variant";
  DROP TYPE "cms"."enum_service_launch_tier";
  DROP TYPE "cms"."enum_service_status";
  DROP TYPE "cms"."enum__service_v_version_seo_robots_directives";
  DROP TYPE "cms"."enum__service_v_version_template_key";
  DROP TYPE "cms"."enum__service_v_version_workflow_status";
  DROP TYPE "cms"."enum__service_v_version_seo_index_policy";
  DROP TYPE "cms"."enum__service_v_version_seo_schema_type";
  DROP TYPE "cms"."enum__service_v_version_variant";
  DROP TYPE "cms"."enum__service_v_version_launch_tier";
  DROP TYPE "cms"."enum__service_v_version_status";`)
}
