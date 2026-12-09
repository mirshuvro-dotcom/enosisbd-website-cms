-- MOD-02: DB constraints on the Payload-generated service tables (ADR-008 §3). Mirrors db/reference-schema.sql.
-- Payload makes identity columns nullable because drafts are enabled; the application validates them even in drafts
-- (versions.drafts.validate), so the database can state the contract: they are never null.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['service_category','service'] LOOP
    EXECUTE format('ALTER TABLE cms.%I ALTER COLUMN internal_name SET NOT NULL, ALTER COLUMN title SET NOT NULL, ALTER COLUMN slug SET NOT NULL, ALTER COLUMN template_key SET NOT NULL', t);
    EXECUTE format($f$ALTER TABLE cms.%I ADD CONSTRAINT %I CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80)$f$, t, t||'_slug_format');
    EXECUTE format($f$ALTER TABLE cms.%I ADD CONSTRAINT %I CHECK (seo_canonical_override IS NULL OR seo_canonical_override ~ '^https://')$f$, t, t||'_canonical_https');
    EXECUTE format('CREATE UNIQUE INDEX %I ON cms.%I (source_id) WHERE source_id IS NOT NULL', t||'_source_uq', t);
  END LOOP;
END $$;

ALTER TABLE cms.service
  ALTER COLUMN category_id SET NOT NULL,
  ALTER COLUMN variant SET NOT NULL,
  DROP CONSTRAINT service_category_id_service_category_id_fk,
  ADD CONSTRAINT service_category_id_service_category_id_fk FOREIGN KEY (category_id) REFERENCES cms.service_category(id) ON DELETE RESTRICT;
CREATE INDEX service_category_ix ON cms.service (category_id, display_order);

-- A bundled offer lives and dies with its parent and is unique within it; it has no slug, route or sitemap entry by construction.
ALTER TABLE cms.service_offer
  DROP CONSTRAINT service_offer_parent_service_id_service_id_fk,
  ADD CONSTRAINT service_offer_parent_service_id_service_id_fk FOREIGN KEY (parent_service_id) REFERENCES cms.service(id) ON DELETE CASCADE,
  ADD CONSTRAINT service_offer_parent_name_uq UNIQUE (parent_service_id, name),
  ADD CONSTRAINT service_offer_source_id_uq UNIQUE (source_id);
