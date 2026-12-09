DROP INDEX cms.page_singleton_kind_uq;
ALTER TABLE cms.page ALTER COLUMN is_singleton DROP NOT NULL, ALTER COLUMN page_kind DROP NOT NULL;

ALTER TABLE cms.article_references DROP CONSTRAINT IF EXISTS article_reference_https;
DROP INDEX cms.article_published_ix;
ALTER TABLE cms.article
  DROP CONSTRAINT article_author_id_author_id_fk,
  DROP CONSTRAINT article_reviewer_author_id_author_id_fk,
  ADD CONSTRAINT article_author_id_author_id_fk FOREIGN KEY (author_id) REFERENCES cms.author(id) ON DELETE SET NULL,
  ADD CONSTRAINT article_reviewer_author_id_author_id_fk FOREIGN KEY (reviewer_author_id) REFERENCES cms.author(id) ON DELETE SET NULL;

ALTER TABLE cms.testimonial
  DROP CONSTRAINT testimonial_case_study_id_case_study_id_fk,
  DROP CONSTRAINT testimonial_client_id_client_id_fk,
  ADD CONSTRAINT testimonial_case_study_id_case_study_id_fk FOREIGN KEY (case_study_id) REFERENCES cms.case_study(id) ON DELETE SET NULL,
  ADD CONSTRAINT testimonial_client_id_client_id_fk FOREIGN KEY (client_id) REFERENCES cms.client(id) ON DELETE SET NULL,
  DROP CONSTRAINT testimonial_source_not_blank, DROP CONSTRAINT testimonial_has_subject,
  ALTER COLUMN approval_state DROP NOT NULL;

ALTER TABLE cms.case_study_results
  DROP CONSTRAINT case_result_source_not_blank,
  ALTER COLUMN approval_state DROP NOT NULL, ALTER COLUMN source DROP NOT NULL, ALTER COLUMN statement DROP NOT NULL;

ALTER TABLE cms.case_study
  DROP CONSTRAINT case_study_client_id_client_id_fk,
  ADD CONSTRAINT case_study_client_id_client_id_fk FOREIGN KEY (client_id) REFERENCES cms.client(id) ON DELETE SET NULL,
  DROP CONSTRAINT case_study_source_https, DROP CONSTRAINT case_study_team_positive, DROP CONSTRAINT case_study_duration_positive,
  ALTER COLUMN is_anonymized DROP NOT NULL, ALTER COLUMN permission_state DROP NOT NULL;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['page','article','case_study'] LOOP
    EXECUTE format('DROP INDEX cms.%I', t||'_source_uq');
    EXECUTE format('ALTER TABLE cms.%I DROP CONSTRAINT %I, DROP CONSTRAINT %I', t, t||'_canonical_https', t||'_slug_format');
    EXECUTE format('ALTER TABLE cms.%I ALTER COLUMN template_key DROP NOT NULL, ALTER COLUMN slug DROP NOT NULL, ALTER COLUMN title DROP NOT NULL, ALTER COLUMN internal_name DROP NOT NULL', t);
  END LOOP;
END $$;
