-- MOD-03: DB constraints on the Payload-generated proof/entity tables (ADR-008 §3). Mirrors db/reference-schema.sql.
ALTER TABLE cms.industry
  ALTER COLUMN internal_name SET NOT NULL, ALTER COLUMN title SET NOT NULL, ALTER COLUMN slug SET NOT NULL,
  ALTER COLUMN template_key SET NOT NULL, ALTER COLUMN tier SET NOT NULL, ALTER COLUMN evidence_state SET NOT NULL,
  ADD CONSTRAINT industry_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80),
  ADD CONSTRAINT industry_canonical_https CHECK (seo_canonical_override IS NULL OR seo_canonical_override ~ '^https://'),
  -- Invariant 7: whatever code path sets the status, a conditional/validate industry cannot be live without approved evidence.
  ADD CONSTRAINT industry_live_needs_evidence CHECK (workflow_status NOT IN ('scheduled','published') OR tier = 'core' OR evidence_state = 'approved');
CREATE UNIQUE INDEX industry_source_uq ON cms.industry (source_id) WHERE source_id IS NOT NULL;
CREATE INDEX industry_tier_ix ON cms.industry (tier, display_order);

-- Technologies are tags: a standalone page is impossible (Requirements §10).
ALTER TABLE cms.technology
  ALTER COLUMN has_page SET NOT NULL,
  ADD CONSTRAINT technology_no_page CHECK (has_page = false),
  ADD CONSTRAINT technology_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80);

ALTER TABLE cms.author
  ADD CONSTRAINT author_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80);
