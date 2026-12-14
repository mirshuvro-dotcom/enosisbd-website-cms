-- Restores the 10-character reason rule for new rows. NOT VALID: overrides recorded without a reason meanwhile stay as they are.
ALTER TABLE cms.approval
  DROP CONSTRAINT approval_override_reason_ck,
  ADD CONSTRAINT approval_override_reason_ck CHECK (NOT override OR length(btrim(coalesce(override_reason, ''))) >= 10) NOT VALID;
