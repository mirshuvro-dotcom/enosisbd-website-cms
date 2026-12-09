-- MOD-04: DB constraints on the Payload-generated case study / testimonial / article / page tables (ADR-008 §3).
-- Mirrors db/reference-schema.sql. Identity columns are NOT NULL (the app validates them even in drafts).
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['case_study','article','page'] LOOP
    EXECUTE format('ALTER TABLE cms.%I ALTER COLUMN internal_name SET NOT NULL, ALTER COLUMN title SET NOT NULL, ALTER COLUMN slug SET NOT NULL, ALTER COLUMN template_key SET NOT NULL', t);
    EXECUTE format($f$ALTER TABLE cms.%I ADD CONSTRAINT %I CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80)$f$, t, t||'_slug_format');
    EXECUTE format($f$ALTER TABLE cms.%I ADD CONSTRAINT %I CHECK (seo_canonical_override IS NULL OR seo_canonical_override ~ '^https://')$f$, t, t||'_canonical_https');
    EXECUTE format('CREATE UNIQUE INDEX %I ON cms.%I (source_id) WHERE source_id IS NOT NULL', t||'_source_uq', t);
  END LOOP;
END $$;

-- Case study: a client that has case studies cannot be deleted; results are verified results only, with a source.
ALTER TABLE cms.case_study
  ALTER COLUMN permission_state SET NOT NULL,
  ALTER COLUMN is_anonymized SET NOT NULL,
  ADD CONSTRAINT case_study_duration_positive CHECK (duration_months IS NULL OR duration_months > 0),
  ADD CONSTRAINT case_study_team_positive CHECK (team_size IS NULL OR team_size > 0),
  ADD CONSTRAINT case_study_source_https CHECK (source_url IS NULL OR source_url ~ '^https://'),
  DROP CONSTRAINT case_study_client_id_client_id_fk,
  ADD CONSTRAINT case_study_client_id_client_id_fk FOREIGN KEY (client_id) REFERENCES cms.client(id) ON DELETE RESTRICT;

ALTER TABLE cms.case_study_results
  ALTER COLUMN statement SET NOT NULL, ALTER COLUMN source SET NOT NULL, ALTER COLUMN approval_state SET NOT NULL,
  ADD CONSTRAINT case_result_source_not_blank CHECK (btrim(source) <> '');

-- Testimonial: only ties to an existing case or client (no orphans); neither can be deleted while one points at it.
ALTER TABLE cms.testimonial
  ALTER COLUMN approval_state SET NOT NULL,
  ADD CONSTRAINT testimonial_has_subject CHECK (case_study_id IS NOT NULL OR client_id IS NOT NULL),
  ADD CONSTRAINT testimonial_source_not_blank CHECK (btrim(source) <> ''),
  DROP CONSTRAINT testimonial_case_study_id_case_study_id_fk,
  DROP CONSTRAINT testimonial_client_id_client_id_fk,
  ADD CONSTRAINT testimonial_case_study_id_case_study_id_fk FOREIGN KEY (case_study_id) REFERENCES cms.case_study(id) ON DELETE RESTRICT,
  ADD CONSTRAINT testimonial_client_id_client_id_fk FOREIGN KEY (client_id) REFERENCES cms.client(id) ON DELETE RESTRICT;

-- Article: authors that are bylined cannot be deleted; references are https links (checked in the app, JSON of rows).
ALTER TABLE cms.article
  DROP CONSTRAINT article_author_id_author_id_fk,
  DROP CONSTRAINT article_reviewer_author_id_author_id_fk,
  ADD CONSTRAINT article_author_id_author_id_fk FOREIGN KEY (author_id) REFERENCES cms.author(id) ON DELETE RESTRICT,
  ADD CONSTRAINT article_reviewer_author_id_author_id_fk FOREIGN KEY (reviewer_author_id) REFERENCES cms.author(id) ON DELETE RESTRICT;
CREATE INDEX article_published_ix ON cms.article (published_at DESC) WHERE workflow_status = 'published';
ALTER TABLE cms.article_references ADD CONSTRAINT article_reference_https CHECK (url ~ '^https://');

-- Page: kind is required; at most one singleton page per kind (e.g. one home).
ALTER TABLE cms.page
  ALTER COLUMN page_kind SET NOT NULL,
  ALTER COLUMN is_singleton SET NOT NULL;
CREATE UNIQUE INDEX page_singleton_kind_uq ON cms.page (page_kind) WHERE is_singleton;
