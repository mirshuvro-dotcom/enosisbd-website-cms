-- RTE-01: route state machine and retired status, enforced in the database (mirrors packages/content-rules/src/route-rules.ts).
ALTER TABLE cms.route
  ADD CONSTRAINT route_retired_status_ck CHECK ((state = 'retired') = (retired_status IS NOT NULL)),
  ADD CONSTRAINT route_path_len_ck CHECK (length(path) <= 200);

CREATE FUNCTION cms.route_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  -- An existing route's identity never changes: a slug change reserves a NEW route (RTE-02) and retires/withdraws this one.
  IF NEW.path <> OLD.path OR NEW.entity_type <> OLD.entity_type OR NEW.entity_id <> OLD.entity_id THEN
    RAISE EXCEPTION 'route identity is immutable (path, entity)' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.state <> OLD.state AND NOT (
       (OLD.state = 'reserved'  AND NEW.state IN ('live','retired')) OR
       (OLD.state = 'live'      AND NEW.state IN ('withdrawn','retired')) OR
       (OLD.state = 'withdrawn' AND NEW.state IN ('live','retired'))) THEN
    RAISE EXCEPTION 'illegal route transition % -> %', OLD.state, NEW.state USING ERRCODE = 'check_violation';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER route_guard BEFORE UPDATE ON cms.route FOR EACH ROW EXECUTE FUNCTION cms.route_guard();

-- A retired path is never handed to another entity: no DELETE of retired rows either.
CREATE FUNCTION cms.route_no_delete() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.state IN ('live','retired','withdrawn') THEN
    RAISE EXCEPTION 'only a reserved route can be deleted (state %)', OLD.state USING ERRCODE = 'check_violation';
  END IF;
  RETURN OLD;
END $$;
CREATE TRIGGER route_no_delete BEFORE DELETE ON cms.route FOR EACH ROW EXECUTE FUNCTION cms.route_no_delete();
