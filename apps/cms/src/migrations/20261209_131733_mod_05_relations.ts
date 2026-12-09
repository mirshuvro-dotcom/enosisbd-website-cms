import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "cms"."service_industry_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"industry_id" uuid,
  	"context_note" varchar,
  	"editorial_priority" numeric DEFAULT 0,
  	"pinned" boolean DEFAULT false
  );
  
  CREATE TABLE "cms"."service_technology_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"technology_id" uuid
  );
  
  CREATE TABLE "cms"."_service_v_version_industry_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"industry_id" uuid,
  	"context_note" varchar,
  	"editorial_priority" numeric DEFAULT 0,
  	"pinned" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_service_v_version_technology_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"technology_id" uuid,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."case_study_service_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"service_id" uuid,
  	"pinned" boolean DEFAULT false
  );
  
  CREATE TABLE "cms"."case_study_industry_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"industry_id" uuid,
  	"pinned" boolean DEFAULT false
  );
  
  CREATE TABLE "cms"."case_study_technology_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"technology_id" uuid
  );
  
  CREATE TABLE "cms"."_case_study_v_version_service_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"service_id" uuid,
  	"pinned" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v_version_industry_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"industry_id" uuid,
  	"pinned" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_case_study_v_version_technology_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"technology_id" uuid,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."article_service_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"service_id" uuid
  );
  
  CREATE TABLE "cms"."article_industry_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"industry_id" uuid
  );
  
  CREATE TABLE "cms"."article_case_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"case_study_id" uuid
  );
  
  CREATE TABLE "cms"."_article_v_version_service_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"service_id" uuid,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_article_v_version_industry_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"industry_id" uuid,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_article_v_version_case_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"case_study_id" uuid,
  	"_uuid" varchar
  );
  
  ALTER TABLE "cms"."service_industry_links" ADD CONSTRAINT "service_industry_links_industry_id_industry_id_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_industry_links" ADD CONSTRAINT "service_industry_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."service_technology_links" ADD CONSTRAINT "service_technology_links_technology_id_technology_id_fk" FOREIGN KEY ("technology_id") REFERENCES "cms"."technology"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."service_technology_links" ADD CONSTRAINT "service_technology_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."service"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_version_industry_links" ADD CONSTRAINT "_service_v_version_industry_links_industry_id_industry_id_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_version_industry_links" ADD CONSTRAINT "_service_v_version_industry_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_version_technology_links" ADD CONSTRAINT "_service_v_version_technology_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_service_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_service_v_version_technology_links" ADD CONSTRAINT "_service_v_version_technology_links_technology_id_t_dec5cc6a_fk" FOREIGN KEY ("technology_id") REFERENCES "cms"."technology"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_service_links" ADD CONSTRAINT "case_study_service_links_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "cms"."service"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_service_links" ADD CONSTRAINT "case_study_service_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_industry_links" ADD CONSTRAINT "case_study_industry_links_industry_id_industry_id_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_industry_links" ADD CONSTRAINT "case_study_industry_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."case_study_technology_links" ADD CONSTRAINT "case_study_technology_links_technology_id_technology_id_fk" FOREIGN KEY ("technology_id") REFERENCES "cms"."technology"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."case_study_technology_links" ADD CONSTRAINT "case_study_technology_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."case_study"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_service_links" ADD CONSTRAINT "_case_study_v_version_service_links_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "cms"."service"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_service_links" ADD CONSTRAINT "_case_study_v_version_service_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_industry_links" ADD CONSTRAINT "_case_study_v_version_industry_links_industry_id_industry_id_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_industry_links" ADD CONSTRAINT "_case_study_v_version_industry_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_technology_links" ADD CONSTRAINT "_case_study_v_version_technology_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_case_study_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_case_study_v_version_technology_links" ADD CONSTRAINT "_case_study_v_version_technology_links_technology_i_cf2344ab_fk" FOREIGN KEY ("technology_id") REFERENCES "cms"."technology"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_service_links" ADD CONSTRAINT "article_service_links_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "cms"."service"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_service_links" ADD CONSTRAINT "article_service_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_industry_links" ADD CONSTRAINT "article_industry_links_industry_id_industry_id_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_industry_links" ADD CONSTRAINT "article_industry_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."article_case_links" ADD CONSTRAINT "article_case_links_case_study_id_case_study_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "cms"."case_study"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."article_case_links" ADD CONSTRAINT "article_case_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."article"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_service_links" ADD CONSTRAINT "_article_v_version_service_links_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "cms"."service"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_service_links" ADD CONSTRAINT "_article_v_version_service_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_industry_links" ADD CONSTRAINT "_article_v_version_industry_links_industry_id_industry_id_fk" FOREIGN KEY ("industry_id") REFERENCES "cms"."industry"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_industry_links" ADD CONSTRAINT "_article_v_version_industry_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_case_links" ADD CONSTRAINT "_article_v_version_case_links_case_study_id_case_study_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "cms"."case_study"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_article_v_version_case_links" ADD CONSTRAINT "_article_v_version_case_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_article_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_industry_links_order_idx" ON "cms"."service_industry_links" USING btree ("_order");
  CREATE INDEX "service_industry_links_parent_id_idx" ON "cms"."service_industry_links" USING btree ("_parent_id");
  CREATE INDEX "service_industry_links_industry_idx" ON "cms"."service_industry_links" USING btree ("industry_id");
  CREATE INDEX "service_technology_links_order_idx" ON "cms"."service_technology_links" USING btree ("_order");
  CREATE INDEX "service_technology_links_parent_id_idx" ON "cms"."service_technology_links" USING btree ("_parent_id");
  CREATE INDEX "service_technology_links_technology_idx" ON "cms"."service_technology_links" USING btree ("technology_id");
  CREATE INDEX "_service_v_version_industry_links_order_idx" ON "cms"."_service_v_version_industry_links" USING btree ("_order");
  CREATE INDEX "_service_v_version_industry_links_parent_id_idx" ON "cms"."_service_v_version_industry_links" USING btree ("_parent_id");
  CREATE INDEX "_service_v_version_industry_links_industry_idx" ON "cms"."_service_v_version_industry_links" USING btree ("industry_id");
  CREATE INDEX "_service_v_version_technology_links_order_idx" ON "cms"."_service_v_version_technology_links" USING btree ("_order");
  CREATE INDEX "_service_v_version_technology_links_parent_id_idx" ON "cms"."_service_v_version_technology_links" USING btree ("_parent_id");
  CREATE INDEX "_service_v_version_technology_links_technology_idx" ON "cms"."_service_v_version_technology_links" USING btree ("technology_id");
  CREATE INDEX "case_study_service_links_order_idx" ON "cms"."case_study_service_links" USING btree ("_order");
  CREATE INDEX "case_study_service_links_parent_id_idx" ON "cms"."case_study_service_links" USING btree ("_parent_id");
  CREATE INDEX "case_study_service_links_service_idx" ON "cms"."case_study_service_links" USING btree ("service_id");
  CREATE INDEX "case_study_industry_links_order_idx" ON "cms"."case_study_industry_links" USING btree ("_order");
  CREATE INDEX "case_study_industry_links_parent_id_idx" ON "cms"."case_study_industry_links" USING btree ("_parent_id");
  CREATE INDEX "case_study_industry_links_industry_idx" ON "cms"."case_study_industry_links" USING btree ("industry_id");
  CREATE INDEX "case_study_technology_links_order_idx" ON "cms"."case_study_technology_links" USING btree ("_order");
  CREATE INDEX "case_study_technology_links_parent_id_idx" ON "cms"."case_study_technology_links" USING btree ("_parent_id");
  CREATE INDEX "case_study_technology_links_technology_idx" ON "cms"."case_study_technology_links" USING btree ("technology_id");
  CREATE INDEX "_case_study_v_version_service_links_order_idx" ON "cms"."_case_study_v_version_service_links" USING btree ("_order");
  CREATE INDEX "_case_study_v_version_service_links_parent_id_idx" ON "cms"."_case_study_v_version_service_links" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_version_service_links_service_idx" ON "cms"."_case_study_v_version_service_links" USING btree ("service_id");
  CREATE INDEX "_case_study_v_version_industry_links_order_idx" ON "cms"."_case_study_v_version_industry_links" USING btree ("_order");
  CREATE INDEX "_case_study_v_version_industry_links_parent_id_idx" ON "cms"."_case_study_v_version_industry_links" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_version_industry_links_industry_idx" ON "cms"."_case_study_v_version_industry_links" USING btree ("industry_id");
  CREATE INDEX "_case_study_v_version_technology_links_order_idx" ON "cms"."_case_study_v_version_technology_links" USING btree ("_order");
  CREATE INDEX "_case_study_v_version_technology_links_parent_id_idx" ON "cms"."_case_study_v_version_technology_links" USING btree ("_parent_id");
  CREATE INDEX "_case_study_v_version_technology_links_technology_idx" ON "cms"."_case_study_v_version_technology_links" USING btree ("technology_id");
  CREATE INDEX "article_service_links_order_idx" ON "cms"."article_service_links" USING btree ("_order");
  CREATE INDEX "article_service_links_parent_id_idx" ON "cms"."article_service_links" USING btree ("_parent_id");
  CREATE INDEX "article_service_links_service_idx" ON "cms"."article_service_links" USING btree ("service_id");
  CREATE INDEX "article_industry_links_order_idx" ON "cms"."article_industry_links" USING btree ("_order");
  CREATE INDEX "article_industry_links_parent_id_idx" ON "cms"."article_industry_links" USING btree ("_parent_id");
  CREATE INDEX "article_industry_links_industry_idx" ON "cms"."article_industry_links" USING btree ("industry_id");
  CREATE INDEX "article_case_links_order_idx" ON "cms"."article_case_links" USING btree ("_order");
  CREATE INDEX "article_case_links_parent_id_idx" ON "cms"."article_case_links" USING btree ("_parent_id");
  CREATE INDEX "article_case_links_case_study_idx" ON "cms"."article_case_links" USING btree ("case_study_id");
  CREATE INDEX "_article_v_version_service_links_order_idx" ON "cms"."_article_v_version_service_links" USING btree ("_order");
  CREATE INDEX "_article_v_version_service_links_parent_id_idx" ON "cms"."_article_v_version_service_links" USING btree ("_parent_id");
  CREATE INDEX "_article_v_version_service_links_service_idx" ON "cms"."_article_v_version_service_links" USING btree ("service_id");
  CREATE INDEX "_article_v_version_industry_links_order_idx" ON "cms"."_article_v_version_industry_links" USING btree ("_order");
  CREATE INDEX "_article_v_version_industry_links_parent_id_idx" ON "cms"."_article_v_version_industry_links" USING btree ("_parent_id");
  CREATE INDEX "_article_v_version_industry_links_industry_idx" ON "cms"."_article_v_version_industry_links" USING btree ("industry_id");
  CREATE INDEX "_article_v_version_case_links_order_idx" ON "cms"."_article_v_version_case_links" USING btree ("_order");
  CREATE INDEX "_article_v_version_case_links_parent_id_idx" ON "cms"."_article_v_version_case_links" USING btree ("_parent_id");
  CREATE INDEX "_article_v_version_case_links_case_study_idx" ON "cms"."_article_v_version_case_links" USING btree ("case_study_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cms"."service_industry_links" CASCADE;
  DROP TABLE "cms"."service_technology_links" CASCADE;
  DROP TABLE "cms"."_service_v_version_industry_links" CASCADE;
  DROP TABLE "cms"."_service_v_version_technology_links" CASCADE;
  DROP TABLE "cms"."case_study_service_links" CASCADE;
  DROP TABLE "cms"."case_study_industry_links" CASCADE;
  DROP TABLE "cms"."case_study_technology_links" CASCADE;
  DROP TABLE "cms"."_case_study_v_version_service_links" CASCADE;
  DROP TABLE "cms"."_case_study_v_version_industry_links" CASCADE;
  DROP TABLE "cms"."_case_study_v_version_technology_links" CASCADE;
  DROP TABLE "cms"."article_service_links" CASCADE;
  DROP TABLE "cms"."article_industry_links" CASCADE;
  DROP TABLE "cms"."article_case_links" CASCADE;
  DROP TABLE "cms"."_article_v_version_service_links" CASCADE;
  DROP TABLE "cms"."_article_v_version_industry_links" CASCADE;
  DROP TABLE "cms"."_article_v_version_case_links" CASCADE;`)
}
