-- MOD-05: typed relationship tables get real constraints (doc 04 D2; db/reference-schema.sql "relationships").
-- Each join table: target NOT NULL, ON DELETE RESTRICT toward the target ("restrict deletion of referenced entities",
-- Requirements §7), at most one link per (owner, target) like the reference composite keys, and an index on the target
-- so "who refers to this?" (impact report) is an index lookup. The owner side stays ON DELETE CASCADE.
-- Version tables (_x_v_*) are history and keep Payload's SET NULL so old versions never block a delete.
DO $$
DECLARE r record; fk text;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('service_industry_links','industry_id','industry'),
    ('service_technology_links','technology_id','technology'),
    ('case_study_service_links','service_id','service'),
    ('case_study_industry_links','industry_id','industry'),
    ('case_study_technology_links','technology_id','technology'),
    ('article_service_links','service_id','service'),
    ('article_industry_links','industry_id','industry'),
    ('article_case_links','case_study_id','case_study')
  ) AS v(tbl, col, target) LOOP
    SELECT c.conname INTO fk FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
      WHERE c.contype = 'f' AND c.conrelid = format('cms.%I', r.tbl)::regclass AND a.attname = r.col;
    EXECUTE format('ALTER TABLE cms.%I DROP CONSTRAINT %I', r.tbl, fk);
    EXECUTE format('ALTER TABLE cms.%I ALTER COLUMN %I SET NOT NULL', r.tbl, r.col);
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES cms.%I(id) ON DELETE RESTRICT', r.tbl, r.tbl||'_'||r.col||'_restrict_fk', r.col, r.target);
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I UNIQUE (_parent_id, %I)', r.tbl, r.tbl||'_once_uq', r.col);
    EXECUTE format('CREATE INDEX %I ON cms.%I (%I)', r.tbl||'_'||r.col||'_ix', r.tbl, r.col);
  END LOOP;
END $$;
