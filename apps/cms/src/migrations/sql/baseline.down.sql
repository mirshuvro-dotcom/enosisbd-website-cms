-- Reverse of baseline.up.sql. Cluster-level roles (enosis_public_ro, enosis_intake) are intentionally kept: they are shared
-- by every database on the cluster. Plain DROP (no CASCADE): fails loudly rather than silently deleting dependants.
REVOKE ALL ON ALL TABLES IN SCHEMA pub FROM enosis_public_ro;
REVOKE ALL ON ALL TABLES IN SCHEMA ops FROM enosis_intake;
REVOKE USAGE ON SCHEMA pub FROM enosis_public_ro;
REVOKE USAGE ON SCHEMA ops FROM enosis_intake;
DROP TABLE pub.snapshot, pub.publish_batch;
DROP TABLE ops.import_log, ops.audit_log, ops.consent_record, ops.crm_delivery, ops.outbox_event, ops.form_submission;
DROP FUNCTION ops.forbid_mutation();
DROP TABLE cms.redirect, cms.route, cms.approval, cms.revision;
DROP TYPE pub.batch_status, ops.outbox_status, cms.approval_decision, cms.approval_kind, cms.route_state, cms.role_key, cms.entity_type, cms.content_status;
