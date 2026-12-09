-- AUD-01: the row-level trigger from DB-01 does not fire for TRUNCATE; close that, and index the two common lookups.
CREATE TRIGGER audit_log_no_truncate BEFORE TRUNCATE ON ops.audit_log FOR EACH STATEMENT EXECUTE FUNCTION ops.forbid_mutation();
CREATE INDEX audit_actor_ix ON ops.audit_log (actor_id, at DESC);
CREATE INDEX audit_action_ix ON ops.audit_log (action, at DESC);
