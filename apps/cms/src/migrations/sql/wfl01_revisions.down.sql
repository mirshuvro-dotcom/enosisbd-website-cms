DROP TRIGGER approval_guard ON cms.approval;
DROP FUNCTION cms.approval_guard();
DROP TRIGGER revision_sequence ON cms.revision;
DROP FUNCTION cms.revision_sequence();
DROP TRIGGER approval_immutable ON cms.approval;
DROP TRIGGER revision_immutable ON cms.revision;
DROP FUNCTION cms.ledger_immutable();
ALTER TABLE cms.approval DROP CONSTRAINT approval_content_hash_ck;
ALTER TABLE cms.revision DROP CONSTRAINT revision_no_positive_ck, DROP CONSTRAINT revision_reviewed_hash_ck, DROP CONSTRAINT revision_content_hash_ck;
