-- PUB-02: atomic publish batches, idempotency, scheduling, rollback. Hand-written (ADR-008): Payload does not own pub.*.

ALTER TABLE pub.publish_batch
  ADD COLUMN idempotency_key text,
  ADD COLUMN kind text NOT NULL DEFAULT 'publish';
ALTER TABLE pub.publish_batch
  ADD CONSTRAINT publish_batch_kind_ck CHECK (kind IN ('publish', 'rollback')),
  ADD CONSTRAINT publish_batch_reason_ck CHECK (reason IS NOT NULL AND btrim(reason) <> ''),
  ADD CONSTRAINT publish_batch_rollback_ck CHECK ((kind = 'rollback') = (rollback_of IS NOT NULL));
CREATE UNIQUE INDEX publish_batch_idem_uq ON pub.publish_batch (idempotency_key) WHERE idempotency_key IS NOT NULL;

-- A committed or failed batch is history. The only change allowed is committed -> rolled_back (a rollback batch points at it).
CREATE FUNCTION pub.batch_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'pub.publish_batch rows are never deleted'; END IF;
  IF OLD.status IN ('committed', 'rolled_back', 'failed') THEN
    IF OLD.status = 'committed' AND NEW.status = 'rolled_back'
       AND (to_jsonb(NEW) - 'status') = (to_jsonb(OLD) - 'status') THEN RETURN NEW; END IF;
    RAISE EXCEPTION 'a % batch is immutable', OLD.status;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER publish_batch_guard BEFORE UPDATE OR DELETE ON pub.publish_batch FOR EACH ROW EXECUTE FUNCTION pub.batch_guard();

-- Snapshots are immutable; the only change is current -> not current (superseded or unpublished).
CREATE FUNCTION pub.snapshot_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'pub.snapshot rows are never deleted'; END IF;
  IF OLD.is_current IS NOT TRUE OR NEW.is_current IS TRUE
     OR (to_jsonb(NEW) - 'is_current') <> (to_jsonb(OLD) - 'is_current') THEN
    RAISE EXCEPTION 'pub.snapshot is immutable; a snapshot can only stop being current';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER snapshot_guard BEFORE UPDATE OR DELETE ON pub.snapshot FOR EACH ROW EXECUTE FUNCTION pub.snapshot_guard();

-- Scheduled publishing (UTC). cms schema, not pub: the public role must not see what is queued.
CREATE TABLE cms.scheduled_publish (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL,
  revision_id uuid NOT NULL REFERENCES cms.revision(id),
  run_at timestamptz NOT NULL,
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'done', 'failed', 'cancelled')),
  batch_id uuid REFERENCES pub.publish_batch(id), error text,
  requested_by uuid NOT NULL REFERENCES cms.users(id),
  created_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz,
  CHECK ((state = 'pending') = (finished_at IS NULL))
);
CREATE INDEX scheduled_publish_due_ix ON cms.scheduled_publish (run_at) WHERE state = 'pending';
CREATE UNIQUE INDEX scheduled_publish_one_pending_uq ON cms.scheduled_publish (entity_type, entity_id) WHERE state = 'pending';
