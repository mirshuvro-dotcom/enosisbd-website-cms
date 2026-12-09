ALTER TABLE cms.author DROP CONSTRAINT author_slug_format;
ALTER TABLE cms.technology DROP CONSTRAINT technology_slug_format, DROP CONSTRAINT technology_no_page, ALTER COLUMN has_page DROP NOT NULL;
DROP INDEX cms.industry_tier_ix;
DROP INDEX cms.industry_source_uq;
ALTER TABLE cms.industry
  DROP CONSTRAINT industry_live_needs_evidence, DROP CONSTRAINT industry_canonical_https, DROP CONSTRAINT industry_slug_format,
  ALTER COLUMN evidence_state DROP NOT NULL, ALTER COLUMN tier DROP NOT NULL, ALTER COLUMN template_key DROP NOT NULL,
  ALTER COLUMN slug DROP NOT NULL, ALTER COLUMN title DROP NOT NULL, ALTER COLUMN internal_name DROP NOT NULL;
