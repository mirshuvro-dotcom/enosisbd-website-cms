ALTER TABLE cms.service_offer
  DROP CONSTRAINT service_offer_source_id_uq,
  DROP CONSTRAINT service_offer_parent_name_uq,
  DROP CONSTRAINT service_offer_parent_service_id_service_id_fk,
  ADD CONSTRAINT service_offer_parent_service_id_service_id_fk FOREIGN KEY (parent_service_id) REFERENCES cms.service(id) ON DELETE SET NULL;
ALTER TABLE cms.service ALTER COLUMN category_id DROP NOT NULL, ALTER COLUMN variant DROP NOT NULL,
  DROP CONSTRAINT service_category_id_service_category_id_fk,
  ADD CONSTRAINT service_category_id_service_category_id_fk FOREIGN KEY (category_id) REFERENCES cms.service_category(id) ON DELETE SET NULL;
DROP INDEX IF EXISTS cms.service_category_ix;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['service_category','service'] LOOP
    EXECUTE format('DROP INDEX IF EXISTS cms.%I', t||'_source_uq');
    EXECUTE format('ALTER TABLE cms.%I DROP CONSTRAINT %I, DROP CONSTRAINT %I', t, t||'_canonical_https', t||'_slug_format');
    EXECUTE format('ALTER TABLE cms.%I ALTER COLUMN internal_name DROP NOT NULL, ALTER COLUMN title DROP NOT NULL, ALTER COLUMN slug DROP NOT NULL, ALTER COLUMN template_key DROP NOT NULL', t);
  END LOOP;
END $$;
