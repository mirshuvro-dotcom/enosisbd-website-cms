-- SCT-04: shared blocks (CMP-05). Mirrors db/reference-schema.sql `cms.shared_block` + `section_instance.shared_block_id ... ON DELETE RESTRICT`.
ALTER TABLE cms.shared_block
  ALTER COLUMN name SET NOT NULL, ALTER COLUMN type SET NOT NULL, ALTER COLUMN schema_version SET NOT NULL,
  ALTER COLUMN payload SET NOT NULL, ALTER COLUMN version_no SET NOT NULL, ALTER COLUMN workflow_status SET NOT NULL,
  ADD CONSTRAINT shared_block_schema_version_ck CHECK (schema_version > 0),
  ADD CONSTRAINT shared_block_version_no_ck CHECK (version_no > 0),
  ADD CONSTRAINT shared_block_payload_object_ck CHECK (jsonb_typeof(payload) = 'object');

-- Payload stores a section's shared-block link in one table per (collection, section type). Every one of them must refuse
-- deleting a shared block that is still used. Each new section type adds such tables, so its migration calls this again (idempotent).
CREATE FUNCTION cms.restrict_shared_block_fks() RETURNS void LANGUAGE plpgsql AS $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT c.conrelid::regclass::text AS tbl, c.conname
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace AND n.nspname = 'cms'
     WHERE c.contype = 'f' AND c.confrelid = 'cms.shared_block'::regclass AND c.confdeltype <> 'r'
       AND t.relname LIKE '%\_blocks\_%' AND t.relname NOT LIKE '\_%'          -- live tables only; _x_v_ history keeps SET NULL
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (shared_block_id) REFERENCES cms.shared_block(id) ON DELETE RESTRICT', r.tbl, r.conname);
  END LOOP;
END $$;
SELECT cms.restrict_shared_block_fks();
