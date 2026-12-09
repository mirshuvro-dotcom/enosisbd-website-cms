-- DB-01 baseline: the parts of db/reference-schema.sql that are NOT Payload collections.
-- Content-entity constraints arrive with their collections (MOD-*, NVG-01, SCT-*, MED-01, SET-01, LEAD-01).
-- Source of truth for shape: db/reference-schema.sql. Forward-only; see baseline.down.sql for the reverse.

-- ───── enums (shared vocabulary; Payload keeps its own enum for users.roles, equality asserted in AUTH-01) ─────
CREATE TYPE cms.content_status AS ENUM ('draft','in_review','changes_requested','approved','scheduled','published','archived');
CREATE TYPE cms.entity_type    AS ENUM ('service_category','service','service_offer','industry','case_study','article','author','page','technology','client','testimonial','resource','form','navigation','site_settings','shared_block');
CREATE TYPE cms.role_key       AS ENUM ('administrator','editor','subject_reviewer','seo_reviewer','publisher','analyst');
CREATE TYPE cms.route_state    AS ENUM ('reserved','live','withdrawn','retired');
CREATE TYPE cms.approval_kind  AS ENUM ('content','seo','legal');
CREATE TYPE cms.approval_decision AS ENUM ('approved','rejected');
CREATE TYPE ops.outbox_status  AS ENUM ('pending','in_flight','delivered','failed','dead');
CREATE TYPE pub.batch_status   AS ENUM ('validating','committed','failed','rolled_back');

-- ───── revisions & approvals (Requirements §8) ─────
CREATE TABLE cms.revision (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL,
  revision_no int NOT NULL,
  content jsonb NOT NULL,
  content_hash char(64) NOT NULL,
  reviewed_fields_hash char(64) NOT NULL,
  created_by uuid REFERENCES cms.users(id), created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entity_type, entity_id, revision_no)
);
CREATE INDEX revision_entity_ix ON cms.revision (entity_type, entity_id, revision_no DESC);
CREATE TABLE cms.approval (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  revision_id uuid NOT NULL REFERENCES cms.revision(id) ON DELETE CASCADE,
  kind cms.approval_kind NOT NULL, decision cms.approval_decision NOT NULL,
  reviewer_id uuid NOT NULL REFERENCES cms.users(id), comment text,
  content_hash char(64) NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (revision_id, kind, reviewer_id)
);

-- ───── routing & redirects (Requirements §9) ─────
CREATE TABLE cms.route (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL UNIQUE CHECK (path ~ '^/([a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)*)?$'),
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL,
  state cms.route_state NOT NULL DEFAULT 'reserved',
  retired_status smallint CHECK (retired_status IN (404,410)),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX route_entity_live_uq ON cms.route (entity_type, entity_id) WHERE state IN ('reserved','live');
CREATE TABLE cms.redirect (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_path text NOT NULL UNIQUE CHECK (from_path ~ '^/'),
  to_path text, status_code smallint NOT NULL CHECK (status_code IN (301,302,308,410)),
  reason text NOT NULL, approved_by uuid NOT NULL REFERENCES cms.users(id),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status_code = 410 AND to_path IS NULL) OR (status_code <> 410 AND to_path IS NOT NULL AND to_path <> from_path))
);

-- ───── ops: leads, consent, outbox, audit, import log (PII → restricted) ─────
CREATE TABLE ops.form_submission (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_key text NOT NULL, received_at timestamptz NOT NULL DEFAULT now(),
  payload_encrypted bytea NOT NULL,
  consent_notice_version text NOT NULL, consent_given boolean NOT NULL CHECK (consent_given),
  landing_url text, referrer text, utm jsonb NOT NULL DEFAULT '{}',
  source_entity_type cms.entity_type, source_entity_id uuid, ip_hash char(64),
  retention_until date NOT NULL
);
CREATE TABLE ops.outbox_event (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL CHECK (topic IN ('crm.lead','cache.invalidate','sitemap.rebuild','notify')),
  idempotency_key text NOT NULL UNIQUE,
  payload jsonb NOT NULL, status ops.outbox_status NOT NULL DEFAULT 'pending',
  attempts int NOT NULL DEFAULT 0 CHECK (attempts >= 0), max_attempts int NOT NULL DEFAULT 8,
  next_attempt_at timestamptz NOT NULL DEFAULT now(), last_error text,
  delivered_at timestamptz, dead_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX outbox_due_ix ON ops.outbox_event (next_attempt_at) WHERE status IN ('pending','failed');
CREATE TABLE ops.crm_delivery (
  submission_id uuid PRIMARY KEY REFERENCES ops.form_submission(id), crm_record_id text NOT NULL, confirmed_at timestamptz NOT NULL
);
CREATE TABLE ops.consent_record (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), visitor_token_hash char(64) NOT NULL,
  notice_version text NOT NULL, necessary boolean NOT NULL DEFAULT true, analytics boolean NOT NULL, marketing boolean NOT NULL,
  region text, recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ops.audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(), actor_id uuid, actor_roles cms.role_key[], action text NOT NULL,
  entity_type cms.entity_type, entity_id uuid, reason text, before jsonb, after jsonb, request_id text
);
CREATE INDEX audit_entity_ix ON ops.audit_log (entity_type, entity_id, at DESC);
CREATE TABLE ops.import_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), run_at timestamptz NOT NULL DEFAULT now(), dry_run boolean NOT NULL,
  source_file text NOT NULL, source_sha256 char(64) NOT NULL, summary jsonb NOT NULL, issues jsonb NOT NULL DEFAULT '[]'
);
CREATE FUNCTION ops.forbid_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'ops.audit_log is append-only'; END $$;
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON ops.audit_log FOR EACH ROW EXECUTE FUNCTION ops.forbid_mutation();

-- ───── publishing (public snapshots) ─────
CREATE TABLE pub.publish_batch (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seq bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  status pub.batch_status NOT NULL DEFAULT 'validating', initiated_by uuid, reason text,
  validation_report jsonb, created_at timestamptz NOT NULL DEFAULT now(), committed_at timestamptz,
  rollback_of uuid REFERENCES pub.publish_batch(id)
);
CREATE TABLE pub.snapshot (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES pub.publish_batch(id),
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL, revision_id uuid NOT NULL REFERENCES cms.revision(id),
  path text,
  payload jsonb NOT NULL,
  content_hash char(64) NOT NULL, indexable boolean NOT NULL DEFAULT true, lastmod timestamptz,
  is_current boolean NOT NULL DEFAULT true, published_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX snapshot_current_entity_uq ON pub.snapshot (entity_type, entity_id) WHERE is_current;
CREATE UNIQUE INDEX snapshot_current_path_uq   ON pub.snapshot (path) WHERE is_current AND path IS NOT NULL;
CREATE INDEX snapshot_sitemap_ix ON pub.snapshot (path) WHERE is_current AND indexable AND path IS NOT NULL;

-- ───── least-privilege roles (cluster-level: created if missing, NEVER dropped by `down`) ─────
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'enosis_public_ro') THEN CREATE ROLE enosis_public_ro NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'enosis_intake')    THEN CREATE ROLE enosis_intake NOLOGIN; END IF;
END $$;
GRANT USAGE ON SCHEMA pub TO enosis_public_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA pub TO enosis_public_ro;
-- intake: INSERT-only on the three tables the public intake route writes (invariant: web cannot read PII back)
GRANT USAGE ON SCHEMA ops TO enosis_intake;
GRANT INSERT ON ops.form_submission, ops.outbox_event, ops.consent_record TO enosis_intake;
