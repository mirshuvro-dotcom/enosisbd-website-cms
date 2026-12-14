-- Any reviewer may review (approve or reject) their own revision; the note is optional (doc 04 §68, owner decision 2026-12-14).
-- The guard trigger is unchanged: an author's decision must still be flagged override=true. Only the reason length rule goes.
ALTER TABLE cms.approval
  DROP CONSTRAINT approval_override_reason_ck,
  ADD CONSTRAINT approval_override_reason_ck CHECK (override OR override_reason IS NULL);
