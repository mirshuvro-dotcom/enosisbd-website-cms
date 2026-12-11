-- Roles + audited approval override (docs/phase-2/cms-admin-audit.md, option A).
-- Approval by the revision's own author is allowed ONLY when it is an explicit override with a reason.
ALTER TABLE cms.approval
  ADD COLUMN override boolean NOT NULL DEFAULT false,
  ADD COLUMN override_reason text,
  ADD CONSTRAINT approval_override_reason_ck CHECK (NOT override OR length(btrim(coalesce(override_reason, ''))) >= 10);

CREATE OR REPLACE FUNCTION cms.approval_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r cms.revision%ROWTYPE;
BEGIN
  SELECT * INTO r FROM cms.revision WHERE id = NEW.revision_id;
  IF NEW.content_hash <> r.content_hash THEN
    RAISE EXCEPTION 'approval content_hash does not match the revision' USING ERRCODE = 'check_violation';
  END IF;
  IF r.created_by IS NOT NULL AND NEW.reviewer_id = r.created_by AND NOT NEW.override THEN
    RAISE EXCEPTION 'the author of a revision cannot review it without an explicit override' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

-- 2) Existing administrators held user management and system settings (now Super Admin only). Promote them so nobody is locked out;
--    they keep every capability they had. Skipped when a Super Admin already exists.
INSERT INTO cms.users_roles ("order", parent_id, value)
SELECT 1000, u.id, 'superadmin'
FROM cms.users u
WHERE EXISTS (SELECT 1 FROM cms.users_roles r WHERE r.parent_id = u.id AND r.value = 'administrator')
  AND NOT EXISTS (SELECT 1 FROM cms.users_roles r WHERE r.value = 'superadmin');
