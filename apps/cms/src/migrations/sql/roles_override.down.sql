-- Reversal notes: Postgres cannot drop an enum value; 'superadmin' stays in the enums (unused once rows are removed).
DELETE FROM cms.users_roles WHERE value = 'superadmin';
CREATE OR REPLACE FUNCTION cms.approval_guard() RETURNS trigger LANGUAGE plpgsql AS $$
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
ALTER TABLE cms.approval DROP CONSTRAINT approval_override_reason_ck, DROP COLUMN override_reason, DROP COLUMN override;
