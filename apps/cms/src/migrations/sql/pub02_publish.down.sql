DROP TABLE cms.scheduled_publish;
DROP TRIGGER snapshot_guard ON pub.snapshot;
DROP FUNCTION pub.snapshot_guard();
DROP TRIGGER publish_batch_guard ON pub.publish_batch;
DROP FUNCTION pub.batch_guard();
DROP INDEX pub.publish_batch_idem_uq;
ALTER TABLE pub.publish_batch DROP CONSTRAINT publish_batch_rollback_ck, DROP CONSTRAINT publish_batch_reason_ck, DROP CONSTRAINT publish_batch_kind_ck;
ALTER TABLE pub.publish_batch DROP COLUMN kind, DROP COLUMN idempotency_key;
