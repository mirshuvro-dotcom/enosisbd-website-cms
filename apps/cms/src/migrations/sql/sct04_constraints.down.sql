DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT c.conrelid::regclass::text AS tbl, c.conname
      FROM pg_constraint c JOIN pg_class t ON t.oid = c.conrelid JOIN pg_namespace n ON n.oid = t.relnamespace AND n.nspname = 'cms'
     WHERE c.contype = 'f' AND c.confrelid = 'cms.shared_block'::regclass AND c.confdeltype = 'r'
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (shared_block_id) REFERENCES cms.shared_block(id) ON DELETE SET NULL', r.tbl, r.conname);
  END LOOP;
END $$;
DROP FUNCTION cms.restrict_shared_block_fks();
ALTER TABLE cms.shared_block
  DROP CONSTRAINT shared_block_payload_object_ck, DROP CONSTRAINT shared_block_version_no_ck, DROP CONSTRAINT shared_block_schema_version_ck,
  ALTER COLUMN workflow_status DROP NOT NULL, ALTER COLUMN version_no DROP NOT NULL, ALTER COLUMN payload DROP NOT NULL,
  ALTER COLUMN schema_version DROP NOT NULL, ALTER COLUMN type DROP NOT NULL, ALTER COLUMN name DROP NOT NULL;
