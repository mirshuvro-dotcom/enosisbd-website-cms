-- WFL-01: revisions and approvals are an immutable ledger (Requirements §8). Mirrors db/reference-schema.sql.
ALTER TABLE cms.revision
  ADD CONSTRAINT revision_content_hash_ck CHECK (content_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT revision_reviewed_hash_ck CHECK (reviewed_fields_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT revision_no_positive_ck CHECK (revision_no > 0);
ALTER TABLE cms.approval
  ADD CONSTRAINT approval_content_hash_ck CHECK (content_hash ~ '^[0-9a-f]{64}$');

CREATE FUNCTION cms.ledger_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only (% refused)', TG_TABLE_NAME, TG_OP USING ERRCODE = 'check_violation';
END $$;
CREATE TRIGGER revision_immutable BEFORE UPDATE OR DELETE ON cms.revision FOR EACH ROW EXECUTE FUNCTION cms.ledger_immutable();
CREATE TRIGGER approval_immutable BEFORE UPDATE OR DELETE ON cms.approval FOR EACH ROW EXECUTE FUNCTION cms.ledger_immutable();

-- Revision numbers are contiguous per entity (a gap or a rewrite of history is refused).
CREATE FUNCTION cms.revision_sequence() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE last int;
BEGIN
  SELECT coalesce(max(revision_no), 0) INTO last FROM cms.revision WHERE entity_type = NEW.entity_type AND entity_id = NEW.entity_id;
  IF NEW.revision_no <> last + 1 THEN
    RAISE EXCEPTION 'revision_no must be % (got %)', last + 1, NEW.revision_no USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER revision_sequence BEFORE INSERT ON cms.revision FOR EACH ROW EXECUTE FUNCTION cms.revision_sequence();

-- An approval is bound to the exact content it was made on, and never by the revision's own author (4-eyes).
CREATE FUNCTION cms.approval_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r cms.revision%ROWTYPE;
BEGIN
  SELECT * INTO r FROM cms.revision WHERE id = NEW.revision_id;
  IF NEW.content_hash <> r.content_hash THEN
    RAISE EXCEPTION 'approval content_hash does not match the revision' USING ERRCODE = 'check_violation';
  END IF;
  IF r.created_by IS NOT NULL AND NEW.reviewer_id = r.created_by THEN
    RAISE EXCEPTION 'the author of a revision cannot review it' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER approval_guard BEFORE INSERT ON cms.approval FOR EACH ROW EXECUTE FUNCTION cms.approval_guard();
