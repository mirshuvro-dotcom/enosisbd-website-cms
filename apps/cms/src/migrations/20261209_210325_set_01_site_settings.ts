import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_site_settings_social_network" AS ENUM('linkedin', 'x', 'facebook', 'youtube', 'github', 'instagram');
  CREATE TYPE "cms"."enum_site_settings_notices_severity" AS ENUM('info', 'warning', 'critical');
  CREATE TABLE "cms"."site_settings_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" "cms"."enum_site_settings_social_network" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."site_settings_notices" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"message" varchar NOT NULL,
  	"severity" "cms"."enum_site_settings_notices_severity" DEFAULT 'info' NOT NULL,
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"enabled" boolean DEFAULT true
  );
  
  CREATE TABLE "cms"."site_settings" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar DEFAULT 'Site settings',
  	"organization_display_name" varchar,
  	"organization_legal_name" varchar,
  	"logos_light_id" uuid,
  	"logos_dark_id" uuid,
  	"logos_mark_id" uuid,
  	"contacts_email" varchar,
  	"contacts_phone" varchar,
  	"contacts_address" varchar,
  	"default_og_image_id" uuid,
  	"features_search" boolean DEFAULT false,
  	"features_chatbot" boolean DEFAULT false,
  	"features_resource_gating" boolean DEFAULT false,
  	"features_campaign_banner" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "site_settings_id" uuid;
  ALTER TABLE "cms"."site_settings_social" ADD CONSTRAINT "site_settings_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."site_settings_notices" ADD CONSTRAINT "site_settings_notices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_logos_light_id_media_id_fk" FOREIGN KEY ("logos_light_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_logos_dark_id_media_id_fk" FOREIGN KEY ("logos_dark_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_logos_mark_id_media_id_fk" FOREIGN KEY ("logos_mark_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_default_og_image_id_media_id_fk" FOREIGN KEY ("default_og_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_social_order_idx" ON "cms"."site_settings_social" USING btree ("_order");
  CREATE INDEX "site_settings_social_parent_id_idx" ON "cms"."site_settings_social" USING btree ("_parent_id");
  CREATE INDEX "site_settings_notices_order_idx" ON "cms"."site_settings_notices" USING btree ("_order");
  CREATE INDEX "site_settings_notices_parent_id_idx" ON "cms"."site_settings_notices" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logos_logos_light_idx" ON "cms"."site_settings" USING btree ("logos_light_id");
  CREATE INDEX "site_settings_logos_logos_dark_idx" ON "cms"."site_settings" USING btree ("logos_dark_id");
  CREATE INDEX "site_settings_logos_logos_mark_idx" ON "cms"."site_settings" USING btree ("logos_mark_id");
  CREATE INDEX "site_settings_default_og_image_idx" ON "cms"."site_settings" USING btree ("default_og_image_id");
  CREATE INDEX "site_settings_updated_at_idx" ON "cms"."site_settings" USING btree ("updated_at");
  CREATE INDEX "site_settings_created_at_idx" ON "cms"."site_settings" USING btree ("created_at");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_site_settings_fk" FOREIGN KEY ("site_settings_id") REFERENCES "cms"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_site_settings_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("site_settings_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."site_settings_social" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."site_settings_notices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."site_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."site_settings_social" CASCADE;
  DROP TABLE "cms"."site_settings_notices" CASCADE;
  DROP TABLE "cms"."site_settings" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_site_settings_fk";
  
  DROP INDEX IF EXISTS "cms"."payload_locked_documents_rels_site_settings_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "site_settings_id";
  DROP TYPE "cms"."enum_site_settings_social_network";
  DROP TYPE "cms"."enum_site_settings_notices_severity";`)
}
