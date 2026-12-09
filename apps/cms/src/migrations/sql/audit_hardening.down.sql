DROP INDEX IF EXISTS ops.audit_action_ix;
DROP INDEX IF EXISTS ops.audit_actor_ix;
DROP TRIGGER IF EXISTS audit_log_no_truncate ON ops.audit_log;
