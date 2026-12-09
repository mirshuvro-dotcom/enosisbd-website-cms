DO $$
DECLARE r record;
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
    EXECUTE format('DROP INDEX cms.%I', r.tbl||'_'||r.col||'_ix');
    EXECUTE format('ALTER TABLE cms.%I DROP CONSTRAINT %I', r.tbl, r.tbl||'_once_uq');
    EXECUTE format('ALTER TABLE cms.%I DROP CONSTRAINT %I', r.tbl, r.tbl||'_'||r.col||'_restrict_fk');
    EXECUTE format('ALTER TABLE cms.%I ALTER COLUMN %I DROP NOT NULL', r.tbl, r.col);
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES cms.%I(id) ON DELETE SET NULL', r.tbl, r.tbl||'_'||r.col||'_fk', r.col, r.target);
  END LOOP;
END $$;
