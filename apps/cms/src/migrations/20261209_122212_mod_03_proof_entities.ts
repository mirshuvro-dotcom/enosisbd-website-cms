import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_industry_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum_industry_template_key" AS ENUM('industry-detail');
  CREATE TYPE "cms"."enum_industry_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum_industry_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum_industry_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum_industry_tier" AS ENUM('core', 'conditional', 'validate');
  CREATE TYPE "cms"."enum_industry_evidence_state" AS ENUM('unverified', 'in_validation', 'approved', 'rejected');
  CREATE TYPE "cms"."enum_industry_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__industry_v_version_seo_robots_directives" AS ENUM('nofollow', 'noarchive', 'nosnippet', 'noimageindex');
  CREATE TYPE "cms"."enum__industry_v_version_template_key" AS ENUM('industry-detail');
  CREATE TYPE "cms"."enum__industry_v_version_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TYPE "cms"."enum__industry_v_version_seo_index_policy" AS ENUM('index', 'noindex');
  CREATE TYPE "cms"."enum__industry_v_version_seo_schema_type" AS ENUM('WebPage', 'Service', 'Article', 'BlogPosting', 'AboutPage', 'ContactPage', 'CollectionPage');
  CREATE TYPE "cms"."enum__industry_v_version_tier" AS ENUM('core', 'conditional', 'validate');
  CREATE TYPE "cms"."enum__industry_v_version_evidence_state" AS ENUM('unverified', 'in_validation', 'approved', 'rejected');
  CREATE TYPE "cms"."enum__industry_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_client_permission_state" AS ENUM('not_requested', 'requested', 'named_approved', 'anonymized_approved', 'denied');
  CREATE TYPE "cms"."enum_author_workflow_status" AS ENUM('draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'archived');
  CREATE TABLE "cms"."industry_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum_industry_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."industry" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"internal_name" varchar,
  	"title" varchar,
  	"h1" varchar,
  	"summary" varchar,
  	"slug" varchar,
  	"template_key" "cms"."enum_industry_template_key",
  	"workflow_status" "cms"."enum_industry_workflow_status" DEFAULT 'draft',
  	"owner_id" uuid,
  	"reviewer_id" uuid,
  	"source_id" varchar,
  	"created_by_id" uuid,
  	"updated_by_id" uuid,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_index_policy" "cms"."enum_industry_seo_index_policy" DEFAULT 'index',
  	"seo_primary_keyword" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_canonical_override" varchar,
  	"seo_schema_type" "cms"."enum_industry_seo_schema_type",
  	"seo_review_date" timestamp(3) with time zone,
  	"tier" "cms"."enum_industry_tier",
  	"target_buyer" varchar,
  	"evidence_state" "cms"."enum_industry_evidence_state" DEFAULT 'unverified',
  	"claim_guardrails" varchar,
  	"primary_keyword" varchar,
  	"display_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_industry_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."industry_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."_industry_v_version_seo_robots_directives" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "cms"."enum__industry_v_version_seo_robots_directives",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "cms"."_industry_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_internal_name" varchar,
  	"version_title" varchar,
  	"version_h1" varchar,
  	"version_summary" varchar,
  	"version_slug" varchar,
  	"version_template_key" "cms"."enum__industry_v_version_template_key",
  	"version_workflow_status" "cms"."enum__industry_v_version_workflow_status" DEFAULT 'draft',
  	"version_owner_id" uuid,
  	"version_reviewer_id" uuid,
  	"version_source_id" varchar,
  	"version_created_by_id" uuid,
  	"version_updated_by_id" uuid,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_index_policy" "cms"."enum__industry_v_version_seo_index_policy" DEFAULT 'index',
  	"version_seo_primary_keyword" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_canonical_override" varchar,
  	"version_seo_schema_type" "cms"."enum__industry_v_version_seo_schema_type",
  	"version_seo_review_date" timestamp(3) with time zone,
  	"version_tier" "cms"."enum__industry_v_version_tier",
  	"version_target_buyer" varchar,
  	"version_evidence_state" "cms"."enum__industry_v_version_evidence_state" DEFAULT 'unverified',
  	"version_claim_guardrails" varchar,
  	"version_primary_keyword" varchar,
  	"version_display_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__industry_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_industry_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."technology" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"has_page" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."client" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"display_name" varchar NOT NULL,
  	"legal_name" varchar,
  	"permission_state" "cms"."enum_client_permission_state" DEFAULT 'not_requested' NOT NULL,
  	"permission_evidence" varchar,
  	"permission_expires_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."author_credentials" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"issuer" varchar,
  	"verified_by_id" uuid,
  	"verified_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."author_profile_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."author" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"role_title" varchar,
  	"bio" varchar,
  	"workflow_status" "cms"."enum_author_workflow_status" DEFAULT 'draft' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."author_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "industry_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "technology_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "client_id" uuid;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "author_id" uuid;
  ALTER TABLE "cms"."industry_seo_robots_directives" ADD CONSTRAINT "industry_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."industry" ADD CONSTRAINT "industry_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry" ADD CONSTRAINT "industry_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry" ADD CONSTRAINT "industry_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry" ADD CONSTRAINT "industry_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."industry_texts" ADD CONSTRAINT "industry_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_version_seo_robots_directives" ADD CONSTRAINT "_industry_v_version_seo_robots_directives_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v" ADD CONSTRAINT "_industry_v_parent_id_industry_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v" ADD CONSTRAINT "_industry_v_version_owner_id_users_id_fk" FOREIGN KEY ("version_owner_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v" ADD CONSTRAINT "_industry_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v" ADD CONSTRAINT "_industry_v_version_created_by_id_users_id_fk" FOREIGN KEY ("version_created_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v" ADD CONSTRAINT "_industry_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_industry_v_texts" ADD CONSTRAINT "_industry_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_industry_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."author_credentials" ADD CONSTRAINT "author_credentials_verified_by_id_users_id_fk" FOREIGN KEY ("verified_by_id") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."author_credentials" ADD CONSTRAINT "author_credentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."author"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."author_profile_links" ADD CONSTRAINT "author_profile_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."author"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."author_texts" ADD CONSTRAINT "author_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."author"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "industry_seo_robots_directives_order_idx" ON "cms"."industry_seo_robots_directives" USING btree ("order");
  CREATE INDEX "industry_seo_robots_directives_parent_idx" ON "cms"."industry_seo_robots_directives" USING btree ("parent_id");
  CREATE UNIQUE INDEX "industry_slug_idx" ON "cms"."industry" USING btree ("slug");
  CREATE INDEX "industry_owner_idx" ON "cms"."industry" USING btree ("owner_id");
  CREATE INDEX "industry_reviewer_idx" ON "cms"."industry" USING btree ("reviewer_id");
  CREATE INDEX "industry_source_id_idx" ON "cms"."industry" USING btree ("source_id");
  CREATE INDEX "industry_created_by_idx" ON "cms"."industry" USING btree ("created_by_id");
  CREATE INDEX "industry_updated_by_idx" ON "cms"."industry" USING btree ("updated_by_id");
  CREATE INDEX "industry_updated_at_idx" ON "cms"."industry" USING btree ("updated_at");
  CREATE INDEX "industry_created_at_idx" ON "cms"."industry" USING btree ("created_at");
  CREATE INDEX "industry__status_idx" ON "cms"."industry" USING btree ("_status");
  CREATE INDEX "industry_texts_order_parent" ON "cms"."industry_texts" USING btree ("order","parent_id");
  CREATE INDEX "_industry_v_version_seo_robots_directives_order_idx" ON "cms"."_industry_v_version_seo_robots_directives" USING btree ("order");
  CREATE INDEX "_industry_v_version_seo_robots_directives_parent_idx" ON "cms"."_industry_v_version_seo_robots_directives" USING btree ("parent_id");
  CREATE INDEX "_industry_v_parent_idx" ON "cms"."_industry_v" USING btree ("parent_id");
  CREATE INDEX "_industry_v_version_version_slug_idx" ON "cms"."_industry_v" USING btree ("version_slug");
  CREATE INDEX "_industry_v_version_version_owner_idx" ON "cms"."_industry_v" USING btree ("version_owner_id");
  CREATE INDEX "_industry_v_version_version_reviewer_idx" ON "cms"."_industry_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_industry_v_version_version_source_id_idx" ON "cms"."_industry_v" USING btree ("version_source_id");
  CREATE INDEX "_industry_v_version_version_created_by_idx" ON "cms"."_industry_v" USING btree ("version_created_by_id");
  CREATE INDEX "_industry_v_version_version_updated_by_idx" ON "cms"."_industry_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_industry_v_version_version_updated_at_idx" ON "cms"."_industry_v" USING btree ("version_updated_at");
  CREATE INDEX "_industry_v_version_version_created_at_idx" ON "cms"."_industry_v" USING btree ("version_created_at");
  CREATE INDEX "_industry_v_version_version__status_idx" ON "cms"."_industry_v" USING btree ("version__status");
  CREATE INDEX "_industry_v_created_at_idx" ON "cms"."_industry_v" USING btree ("created_at");
  CREATE INDEX "_industry_v_updated_at_idx" ON "cms"."_industry_v" USING btree ("updated_at");
  CREATE INDEX "_industry_v_latest_idx" ON "cms"."_industry_v" USING btree ("latest");
  CREATE INDEX "_industry_v_texts_order_parent" ON "cms"."_industry_v_texts" USING btree ("order","parent_id");
  CREATE UNIQUE INDEX "technology_name_idx" ON "cms"."technology" USING btree ("name");
  CREATE UNIQUE INDEX "technology_slug_idx" ON "cms"."technology" USING btree ("slug");
  CREATE INDEX "technology_updated_at_idx" ON "cms"."technology" USING btree ("updated_at");
  CREATE INDEX "technology_created_at_idx" ON "cms"."technology" USING btree ("created_at");
  CREATE INDEX "client_updated_at_idx" ON "cms"."client" USING btree ("updated_at");
  CREATE INDEX "client_created_at_idx" ON "cms"."client" USING btree ("created_at");
  CREATE INDEX "author_credentials_order_idx" ON "cms"."author_credentials" USING btree ("_order");
  CREATE INDEX "author_credentials_parent_id_idx" ON "cms"."author_credentials" USING btree ("_parent_id");
  CREATE INDEX "author_credentials_verified_by_idx" ON "cms"."author_credentials" USING btree ("verified_by_id");
  CREATE INDEX "author_profile_links_order_idx" ON "cms"."author_profile_links" USING btree ("_order");
  CREATE INDEX "author_profile_links_parent_id_idx" ON "cms"."author_profile_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "author_slug_idx" ON "cms"."author" USING btree ("slug");
  CREATE INDEX "author_updated_at_idx" ON "cms"."author" USING btree ("updated_at");
  CREATE INDEX "author_created_at_idx" ON "cms"."author" USING btree ("created_at");
  CREATE INDEX "author_texts_order_parent" ON "cms"."author_texts" USING btree ("order","parent_id");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_industry_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_technology_fk" FOREIGN KEY ("technology_id") REFERENCES "cms"."technology"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_client_fk" FOREIGN KEY ("client_id") REFERENCES "cms"."client"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_author_fk" FOREIGN KEY ("author_id") REFERENCES "cms"."author"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_industry_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("industry_id");
  CREATE INDEX "payload_locked_documents_rels_technology_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("technology_id");
  CREATE INDEX "payload_locked_documents_rels_client_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("client_id");
  CREATE INDEX "payload_locked_documents_rels_author_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("author_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."industry_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."industry_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_version_seo_robots_directives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_industry_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."technology" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."client" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."author_credentials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."author_profile_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."author" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."author_texts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."industry_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."industry" CASCADE;
  DROP TABLE "cms"."industry_texts" CASCADE;
  DROP TABLE "cms"."_industry_v_version_seo_robots_directives" CASCADE;
  DROP TABLE "cms"."_industry_v" CASCADE;
  DROP TABLE "cms"."_industry_v_texts" CASCADE;
  DROP TABLE "cms"."technology" CASCADE;
  DROP TABLE "cms"."client" CASCADE;
  DROP TABLE "cms"."author_credentials" CASCADE;
  DROP TABLE "cms"."author_profile_links" CASCADE;
  DROP TABLE "cms"."author" CASCADE;
  DROP TABLE "cms"."author_texts" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_industry_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_technology_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_client_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_author_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_industry_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_technology_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_client_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_author_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "industry_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "technology_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "client_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "author_id";
  DROP TYPE "cms"."enum_industry_seo_robots_directives";
  DROP TYPE "cms"."enum_industry_template_key";
  DROP TYPE "cms"."enum_industry_workflow_status";
  DROP TYPE "cms"."enum_industry_seo_index_policy";
  DROP TYPE "cms"."enum_industry_seo_schema_type";
  DROP TYPE "cms"."enum_industry_tier";
  DROP TYPE "cms"."enum_industry_evidence_state";
  DROP TYPE "cms"."enum_industry_status";
  DROP TYPE "cms"."enum__industry_v_version_seo_robots_directives";
  DROP TYPE "cms"."enum__industry_v_version_template_key";
  DROP TYPE "cms"."enum__industry_v_version_workflow_status";
  DROP TYPE "cms"."enum__industry_v_version_seo_index_policy";
  DROP TYPE "cms"."enum__industry_v_version_seo_schema_type";
  DROP TYPE "cms"."enum__industry_v_version_tier";
  DROP TYPE "cms"."enum__industry_v_version_evidence_state";
  DROP TYPE "cms"."enum__industry_v_version_status";
  DROP TYPE "cms"."enum_client_permission_state";
  DROP TYPE "cms"."enum_author_workflow_status";`)
}
