-- Enosis Website CMS — LOGICAL REFERENCE SCHEMA (Phase 0)
-- PostgreSQL 16. This is the contract that Payload collection configs (Phase 1) must reproduce;
-- Payload/Drizzle generates the physical migrations. Where Payload offers a native equivalent
-- (versions, uploads) the mapping is listed in docs/phase-0/04-data-model.md §6 — do not duplicate.
-- Validated by: scripts/phase0/validate_ddl.sh (applies this file to a throwaway cluster + runs db/reference-schema.tests.sql).
--
-- Conventions: uuid PKs, timestamptz in UTC, snake_case, enums for closed sets, jsonb only for
-- validated section payloads / rich text (Lexical JSON). "Required for publication" is enforced by the
-- publish validator (shared TypeScript package), NOT by NOT NULL, so drafts can be incomplete (CMP-02).

CREATE EXTENSION IF NOT EXISTS citext;

CREATE SCHEMA IF NOT EXISTS cms;   -- editorial source of truth (drafts + revisions)
CREATE SCHEMA IF NOT EXISTS pub;   -- immutable published snapshots; the ONLY thing the public site reads
CREATE SCHEMA IF NOT EXISTS ops;   -- outbox, leads, consent, audit, import logs (contains PII → restricted)

-- ───────────────────────── enums ─────────────────────────
CREATE TYPE cms.content_status AS ENUM ('draft','in_review','changes_requested','approved','scheduled','published','archived');
CREATE TYPE cms.entity_type    AS ENUM ('service_category','service','service_offer','industry','case_study','article','author','page','technology','client','testimonial','resource','form','navigation','site_settings','shared_block');
CREATE TYPE cms.role_key       AS ENUM ('superadmin','administrator','editor','subject_reviewer','seo_reviewer','publisher','analyst');
CREATE TYPE cms.service_variant AS ENUM ('standard','technical','conversion');   -- the three service templates (docs/phase-0/05 §4)
CREATE TYPE cms.index_policy   AS ENUM ('index','noindex');
CREATE TYPE cms.route_state    AS ENUM ('reserved','live','withdrawn','retired');
CREATE TYPE cms.evidence_state AS ENUM ('unverified','in_validation','approved','rejected');
CREATE TYPE cms.industry_tier  AS ENUM ('core','conditional','validate');
CREATE TYPE cms.permission_state AS ENUM ('not_requested','requested','named_approved','anonymized_approved','denied');
CREATE TYPE cms.nav_location   AS ENUM ('header','footer','utility');
CREATE TYPE cms.nav_target     AS ENUM ('group','internal','external');
CREATE TYPE cms.approval_kind  AS ENUM ('content','seo','legal');
CREATE TYPE cms.approval_decision AS ENUM ('approved','rejected');

-- ───────────────────────── identity ─────────────────────────
CREATE TABLE cms.app_user (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email citext NOT NULL UNIQUE,
  display_name text NOT NULL,
  roles cms.role_key[] NOT NULL DEFAULT '{}',          -- least privilege; no shared accounts (ADM-04)
  mfa_enrolled boolean NOT NULL DEFAULT false,
  disabled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ───────────────────────── media ─────────────────────────
CREATE TABLE cms.media_asset (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_key text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  width int, height int,
  sha256 char(64) NOT NULL,
  usage_rights text NOT NULL,
  owner_id uuid REFERENCES cms.app_user(id),
  alt_default text,                    -- fallback only; contextual alt lives on the usage (section/hero)
  caption text, transcript text,
  is_decorative boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ───────────────────────── SEO ─────────────────────────
CREATE TABLE cms.seo_record (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meta_title text,
  meta_description text,
  index_policy cms.index_policy NOT NULL DEFAULT 'index',
  primary_keyword text,
  secondary_keywords text[] NOT NULL DEFAULT '{}',
  keyword_aliases text[] NOT NULL DEFAULT '{}',
  og_title text, og_description text, og_image_id uuid REFERENCES cms.media_asset(id),
  canonical_override text,              -- SEO reviewer only (enforced in access control + audited)
  schema_type text CHECK (schema_type IN ('WebPage','Service','Article','BlogPosting','AboutPage','ContactPage','CollectionPage')),
  robots_directives text[] NOT NULL DEFAULT '{}',
  review_date date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (canonical_override IS NULL OR canonical_override ~ '^https://')
);

-- ───────────────────────── page-base template ─────────────────────────
-- Abstract column set (Requirements §5 "Page base"). Copied with LIKE into every routable entity,
-- then dropped at the end of this file so no stray table remains.
CREATE TABLE cms._page_base (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  locale text NOT NULL DEFAULT 'en',
  status cms.content_status NOT NULL DEFAULT 'draft',
  internal_name text NOT NULL,
  title text NOT NULL,
  h1 text,
  summary text,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80),
  template_key text NOT NULL,
  seo_id uuid,
  hero_media_id uuid,
  hero_alt text,
  primary_cta jsonb,
  owner_id uuid,
  reviewer_id uuid,
  version_no int NOT NULL DEFAULT 1,                 -- optimistic concurrency token (ADM-02)
  current_revision_id uuid,                          -- latest draft revision
  published_revision_id uuid,                        -- revision behind the live snapshot
  scheduled_publish_at timestamptz,
  scheduled_unpublish_at timestamptz,
  source_id text,                                    -- import key, e.g. SVC-07, IND-03 (idempotent re-runs)
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid, updated_by uuid,
  archived_at timestamptz
);

-- ───────────────────────── taxonomy / entities ─────────────────────────
CREATE TABLE cms.service_category (LIKE cms._page_base INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE cms.service_category ADD PRIMARY KEY (id),
  ADD COLUMN display_order int NOT NULL DEFAULT 0,
  ADD COLUMN has_landing_page boolean NOT NULL DEFAULT false,   -- only when approved search intent exists
  ADD COLUMN business_objective text;

CREATE TABLE cms.service (LIKE cms._page_base INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE cms.service ADD PRIMARY KEY (id),
  ADD COLUMN category_id uuid NOT NULL REFERENCES cms.service_category(id) ON DELETE RESTRICT,
  ADD COLUMN variant cms.service_variant NOT NULL DEFAULT 'standard',
  ADD COLUMN display_order int NOT NULL DEFAULT 0,
  ADD COLUMN primary_keyword text,
  ADD COLUMN us_monthly_sv int,                  -- reference only, never rendered
  ADD COLUMN launch_tier text CHECK (launch_tier IN ('p0','p1','p2')),
  ADD COLUMN proof_required boolean NOT NULL DEFAULT false;     -- block publish without approved proof (CMP-03)

-- Bundled offers: commercially available on the parent page, NO route, NO sitemap entry (Overlap Review).
CREATE TABLE cms.service_offer (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_service_id uuid NOT NULL REFERENCES cms.service(id) ON DELETE CASCADE,
  name text NOT NULL,
  summary text,
  engagement_note text,                          -- e.g. fixed-scope / time-boxed; no unapproved durations or prices
  display_order int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  source_id text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parent_service_id, name)
);

CREATE TABLE cms.industry (LIKE cms._page_base INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE cms.industry ADD PRIMARY KEY (id),
  ADD COLUMN tier cms.industry_tier NOT NULL,
  ADD COLUMN target_buyer text,
  ADD COLUMN evidence_state cms.evidence_state NOT NULL DEFAULT 'unverified',  -- publish gate for validate/conditional tiers
  ADD COLUMN claim_guardrails text,              -- shown to editors/reviewers, never public
  ADD COLUMN primary_keyword text,
  ADD COLUMN display_order int NOT NULL DEFAULT 0;

CREATE TABLE cms.author (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  role_title text, bio jsonb, photo_id uuid REFERENCES cms.media_asset(id),
  credentials jsonb NOT NULL DEFAULT '[]',        -- each item carries verified_by/verified_at; unverified never rendered
  profile_links jsonb NOT NULL DEFAULT '[]', expertise_topics text[] NOT NULL DEFAULT '{}',
  status cms.content_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cms.client (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL, legal_name text, logo_id uuid REFERENCES cms.media_asset(id),
  permission_state cms.permission_state NOT NULL DEFAULT 'not_requested',
  permission_evidence text,                        -- where/when permission is recorded
  permission_expires_at date,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cms.technology (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE, slug text NOT NULL UNIQUE, icon_media_id uuid REFERENCES cms.media_asset(id),
  has_page boolean NOT NULL DEFAULT false CHECK (has_page = false)   -- no standalone tag pages (Requirements §10)
);

CREATE TABLE cms.case_study (LIKE cms._page_base INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE cms.case_study ADD PRIMARY KEY (id),
  ADD COLUMN client_id uuid REFERENCES cms.client(id),
  ADD COLUMN is_anonymized boolean NOT NULL DEFAULT false,
  ADD COLUMN permission_state cms.permission_state NOT NULL DEFAULT 'not_requested',
  ADD COLUMN duration_months int CHECK (duration_months > 0),
  ADD COLUMN team_size int CHECK (team_size > 0),
  ADD COLUMN source_url text;

CREATE TABLE cms.case_result (               -- verified results only; shown with unit + period
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_study_id uuid NOT NULL REFERENCES cms.case_study(id) ON DELETE CASCADE,
  statement text NOT NULL, metric_value text, metric_unit text, metric_period text,
  source text NOT NULL, approval_state cms.evidence_state NOT NULL DEFAULT 'unverified',
  expires_at date, position int NOT NULL DEFAULT 0
);

CREATE TABLE cms.article (LIKE cms._page_base INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE cms.article ADD PRIMARY KEY (id),
  ADD COLUMN author_id uuid REFERENCES cms.author(id),
  ADD COLUMN reviewer_author_id uuid REFERENCES cms.author(id),
  ADD COLUMN category text,
  ADD COLUMN tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN published_at timestamptz,
  ADD COLUMN content_updated_at timestamptz,     -- "meaningful update" date; drives sitemap lastmod
  ADD COLUMN cover_media_id uuid REFERENCES cms.media_asset(id),
  ADD COLUMN references_list jsonb NOT NULL DEFAULT '[]';

CREATE TABLE cms.page (LIKE cms._page_base INCLUDING DEFAULTS INCLUDING CONSTRAINTS);   -- home, hubs, company, contact, legal, campaign
ALTER TABLE cms.page ADD PRIMARY KEY (id),
  ADD COLUMN page_kind text NOT NULL CHECK (page_kind IN ('home','hub','company','contact','legal','campaign','system')),
  ADD COLUMN is_singleton boolean NOT NULL DEFAULT false;

CREATE TABLE cms.testimonial (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote text NOT NULL, attribution text NOT NULL,
  case_study_id uuid REFERENCES cms.case_study(id), client_id uuid REFERENCES cms.client(id),
  approval_state cms.evidence_state NOT NULL DEFAULT 'unverified', source text NOT NULL, expires_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (case_study_id IS NOT NULL OR client_id IS NOT NULL)   -- testimonials only ↔ approved cases/clients
);

-- ───────────────────────── relationships (typed join tables → real FKs) ─────────────────────────
CREATE TABLE cms.service_industry (service_id uuid REFERENCES cms.service(id) ON DELETE CASCADE, industry_id uuid REFERENCES cms.industry(id) ON DELETE CASCADE,
  context_note text, editorial_priority int NOT NULL DEFAULT 0, pinned boolean NOT NULL DEFAULT false, PRIMARY KEY (service_id, industry_id));
CREATE TABLE cms.case_service   (case_study_id uuid REFERENCES cms.case_study(id) ON DELETE CASCADE, service_id uuid REFERENCES cms.service(id) ON DELETE RESTRICT, pinned boolean NOT NULL DEFAULT false, PRIMARY KEY (case_study_id, service_id));
CREATE TABLE cms.case_industry  (case_study_id uuid REFERENCES cms.case_study(id) ON DELETE CASCADE, industry_id uuid REFERENCES cms.industry(id) ON DELETE RESTRICT, pinned boolean NOT NULL DEFAULT false, PRIMARY KEY (case_study_id, industry_id));
CREATE TABLE cms.case_technology(case_study_id uuid REFERENCES cms.case_study(id) ON DELETE CASCADE, technology_id uuid REFERENCES cms.technology(id) ON DELETE RESTRICT, PRIMARY KEY (case_study_id, technology_id));
CREATE TABLE cms.service_technology(service_id uuid REFERENCES cms.service(id) ON DELETE CASCADE, technology_id uuid REFERENCES cms.technology(id) ON DELETE RESTRICT, PRIMARY KEY (service_id, technology_id));
CREATE TABLE cms.article_service (article_id uuid REFERENCES cms.article(id) ON DELETE CASCADE, service_id uuid REFERENCES cms.service(id) ON DELETE RESTRICT, PRIMARY KEY (article_id, service_id));
CREATE TABLE cms.article_industry(article_id uuid REFERENCES cms.article(id) ON DELETE CASCADE, industry_id uuid REFERENCES cms.industry(id) ON DELETE RESTRICT, PRIMARY KEY (article_id, industry_id));
CREATE TABLE cms.article_case   (article_id uuid REFERENCES cms.article(id) ON DELETE CASCADE, case_study_id uuid REFERENCES cms.case_study(id) ON DELETE RESTRICT, PRIMARY KEY (article_id, case_study_id));

-- ───────────────────────── sections (Requirements §4) ─────────────────────────
CREATE TABLE cms.shared_block (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE, type text NOT NULL, schema_version int NOT NULL CHECK (schema_version > 0),
  variant text, payload jsonb NOT NULL, status cms.content_status NOT NULL DEFAULT 'draft',
  version_no int NOT NULL DEFAULT 1, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE cms.section_instance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_type cms.entity_type NOT NULL, owner_id uuid NOT NULL,
  type text NOT NULL,                              -- key in the component registry (packages/sections)
  schema_version int NOT NULL CHECK (schema_version > 0),
  position int NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  anchor text CHECK (anchor ~ '^[a-z][a-z0-9-]{0,40}$'),
  variant text,                                     -- enum from registry; never free-form CSS
  payload jsonb NOT NULL DEFAULT '{}',
  visible_from timestamptz, visible_until timestamptz,
  shared_block_id uuid REFERENCES cms.shared_block(id) ON DELETE RESTRICT,
  overrides jsonb NOT NULL DEFAULT '{}',            -- declared fields only (validated by registry)
  CHECK (visible_until IS NULL OR visible_from IS NULL OR visible_until > visible_from),
  UNIQUE (owner_type, owner_id, position) DEFERRABLE INITIALLY DEFERRED
);
CREATE UNIQUE INDEX section_anchor_uq ON cms.section_instance (owner_type, owner_id, anchor) WHERE anchor IS NOT NULL;
CREATE INDEX section_owner_ix ON cms.section_instance (owner_type, owner_id) WHERE enabled;

-- ───────────────────────── revisions & approvals (Requirements §8) ─────────────────────────
CREATE TABLE cms.revision (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL,
  revision_no int NOT NULL,
  content jsonb NOT NULL,                           -- full normalized document incl. sections + SEO
  content_hash char(64) NOT NULL,                   -- sha256 of canonical JSON; approvals bind to this
  reviewed_fields_hash char(64) NOT NULL,           -- hash of fields that invalidate approval when changed
  created_by uuid REFERENCES cms.app_user(id), created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entity_type, entity_id, revision_no)
);
CREATE TABLE cms.approval (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  revision_id uuid NOT NULL REFERENCES cms.revision(id) ON DELETE CASCADE,
  kind cms.approval_kind NOT NULL, decision cms.approval_decision NOT NULL,
  reviewer_id uuid NOT NULL REFERENCES cms.app_user(id), comment text,
  content_hash char(64) NOT NULL,                   -- must equal revision.content_hash to count
  decided_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (revision_id, kind, reviewer_id)
);

-- WFL-01 (hand-written migration wfl01_revisions in the app): append-only ledger, hash binding, 4-eyes
ALTER TABLE cms.revision
  ADD CONSTRAINT revision_content_hash_ck CHECK (content_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT revision_reviewed_hash_ck CHECK (reviewed_fields_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT revision_no_positive_ck CHECK (revision_no > 0);
ALTER TABLE cms.approval
  ADD CONSTRAINT approval_content_hash_ck CHECK (content_hash ~ '^[0-9a-f]{64}$');

CREATE FUNCTION cms.ledger_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only (% refused)', TG_TABLE_NAME, TG_OP USING ERRCODE = 'check_violation';
END $$;
CREATE TRIGGER revision_immutable BEFORE UPDATE OR DELETE ON cms.revision FOR EACH ROW EXECUTE FUNCTION cms.ledger_immutable();
CREATE TRIGGER approval_immutable BEFORE UPDATE OR DELETE ON cms.approval FOR EACH ROW EXECUTE FUNCTION cms.ledger_immutable();

-- Revision numbers are contiguous per entity (a gap or a rewrite of history is refused).
CREATE FUNCTION cms.revision_sequence() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE last int;
BEGIN
  SELECT coalesce(max(revision_no), 0) INTO last FROM cms.revision WHERE entity_type = NEW.entity_type AND entity_id = NEW.entity_id;
  IF NEW.revision_no <> last + 1 THEN
    RAISE EXCEPTION 'revision_no must be % (got %)', last + 1, NEW.revision_no USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER revision_sequence BEFORE INSERT ON cms.revision FOR EACH ROW EXECUTE FUNCTION cms.revision_sequence();

-- An approval is bound to the exact content it was made on, and never by the revision's own author (4-eyes),
-- except an explicit override (migration roles_override): override=true with a reason of >= 10 characters.
ALTER TABLE cms.approval
  ADD COLUMN override boolean NOT NULL DEFAULT false,
  ADD COLUMN override_reason text,
  ADD CONSTRAINT approval_override_reason_ck CHECK (NOT override OR length(btrim(coalesce(override_reason, ''))) >= 10);
CREATE FUNCTION cms.approval_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r cms.revision%ROWTYPE;
BEGIN
  SELECT * INTO r FROM cms.revision WHERE id = NEW.revision_id;
  IF NEW.content_hash <> r.content_hash THEN
    RAISE EXCEPTION 'approval content_hash does not match the revision' USING ERRCODE = 'check_violation';
  END IF;
  IF r.created_by IS NOT NULL AND NEW.reviewer_id = r.created_by AND NOT NEW.override THEN
    RAISE EXCEPTION 'the author of a revision cannot review it' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER approval_guard BEFORE INSERT ON cms.approval FOR EACH ROW EXECUTE FUNCTION cms.approval_guard();

-- ───────────────────────── routing & redirects (Requirements §9) ─────────────────────────
CREATE TABLE cms.route (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL UNIQUE CHECK (path ~ '^/([a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)*)?$'),  -- lowercase, no trailing slash
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL,
  state cms.route_state NOT NULL DEFAULT 'reserved',
  retired_status smallint CHECK (retired_status IN (404,410)),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX route_entity_live_uq ON cms.route (entity_type, entity_id) WHERE state IN ('reserved','live');  -- one active path per entity
-- RTE-01 (hand-written migration rte01_route_rules in the app): state machine + retired status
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

CREATE TABLE cms.redirect (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_path text NOT NULL UNIQUE CHECK (from_path ~ '^/'),
  to_path text, status_code smallint NOT NULL CHECK (status_code IN (301,302,308,410)),
  reason text NOT NULL, approved_by uuid NOT NULL REFERENCES cms.app_user(id),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status_code = 410 AND to_path IS NULL) OR (status_code <> 410 AND to_path IS NOT NULL AND to_path <> from_path))
);

-- RTE-03: redirects are proposed by the SEO reviewer and activated by the publisher (doc 06 §1). Only activated redirects live
-- in cms.redirect (which has approved_by NOT NULL); proposals wait here. The activator must be a different person.
CREATE TABLE cms.redirect_draft (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_path text NOT NULL CHECK (from_path ~ '^/'),
  to_path text,
  status_code smallint NOT NULL CHECK (status_code IN (301,302,308,410)),
  reason text NOT NULL CHECK (length(btrim(reason)) > 0),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','activated','rejected')),
  created_by uuid NOT NULL REFERENCES cms.app_user(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_by uuid REFERENCES cms.app_user(id),
  decided_at timestamptz,
  CONSTRAINT redirect_draft_target_ck CHECK ((status_code = 410 AND to_path IS NULL) OR (status_code <> 410 AND to_path IS NOT NULL AND to_path <> from_path)),
  CONSTRAINT redirect_draft_decision_ck CHECK ((state = 'pending') = (decided_by IS NULL AND decided_at IS NULL)),
  CONSTRAINT redirect_draft_four_eyes_ck CHECK (decided_by IS NULL OR decided_by <> created_by)
);
CREATE UNIQUE INDEX redirect_draft_pending_uq ON cms.redirect_draft (from_path) WHERE state = 'pending';
CREATE INDEX redirect_draft_state_ix ON cms.redirect_draft (state, created_at);

-- ───────────────────────── navigation & settings (Requirements §3) ─────────────────────────
CREATE TABLE cms.nav_item (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location cms.nav_location NOT NULL,
  parent_id uuid REFERENCES cms.nav_item(id) ON DELETE CASCADE,
  label text NOT NULL CHECK (length(label) BETWEEN 1 AND 40),
  target_type cms.nav_target NOT NULL,
  target_entity_type cms.entity_type, target_entity_id uuid,     -- internal: resolved to canonical route at publish
  external_url text,
  position int NOT NULL, enabled boolean NOT NULL DEFAULT true,
  visible_from timestamptz, visible_until timestamptz,
  auto_source text CHECK (auto_source IN ('service_categories','industries')),   -- NAV-04 generated lists
  CHECK ((target_type = 'group'    AND target_entity_id IS NULL AND external_url IS NULL)
      OR (target_type = 'internal' AND target_entity_id IS NOT NULL AND target_entity_type IS NOT NULL AND external_url IS NULL)
      OR (target_type = 'external' AND external_url ~ '^(https://|mailto:|tel:)' AND target_entity_id IS NULL)),
  CHECK (parent_id IS DISTINCT FROM id)
);
CREATE UNIQUE INDEX nav_sibling_target_uq ON cms.nav_item (location, COALESCE(parent_id,'00000000-0000-0000-0000-000000000000'::uuid), target_entity_type, target_entity_id) WHERE target_entity_id IS NOT NULL;
CREATE INDEX nav_menu_ix ON cms.nav_item (location, parent_id, position);

CREATE TABLE cms.site_settings (                  -- singleton
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  data jsonb NOT NULL,                             -- logo variants, contacts, socials, default OG, notices, feature flags
  version_no int NOT NULL DEFAULT 1, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid
);

-- ───────────────────────── forms / leads / consent (ops, PII) ─────────────────────────
CREATE TABLE cms.form_definition (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), key text NOT NULL UNIQUE,
  fields jsonb NOT NULL, consent_notice_version text NOT NULL, success_message text NOT NULL,
  crm_mapping_key text NOT NULL, status cms.content_status NOT NULL DEFAULT 'draft'
);
CREATE TABLE ops.form_submission (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),                 -- submission UUID (CRM-02)
  form_key text NOT NULL, received_at timestamptz NOT NULL DEFAULT now(),
  payload_encrypted bytea NOT NULL,                              -- PII encrypted at rest (app-level)
  consent_notice_version text NOT NULL, consent_given boolean NOT NULL CHECK (consent_given),
  landing_url text, referrer text, utm jsonb NOT NULL DEFAULT '{}',
  source_entity_type cms.entity_type, source_entity_id uuid, ip_hash char(64),
  retention_until date NOT NULL
);
CREATE TYPE ops.outbox_status AS ENUM ('pending','in_flight','delivered','failed','dead');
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
CREATE TABLE ops.crm_delivery (                    -- "accepted" ≠ "delivered": only a CRM-confirmed row counts (CRM-04)
  submission_id uuid PRIMARY KEY REFERENCES ops.form_submission(id), crm_record_id text NOT NULL, confirmed_at timestamptz NOT NULL
);
CREATE TABLE ops.consent_record (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), visitor_token_hash char(64) NOT NULL,
  notice_version text NOT NULL, necessary boolean NOT NULL DEFAULT true, analytics boolean NOT NULL, marketing boolean NOT NULL,
  region text, recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ops.audit_log (                       -- append-only (trigger below)
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(), actor_id uuid, actor_roles cms.role_key[], action text NOT NULL,
  entity_type cms.entity_type, entity_id uuid, reason text, before jsonb, after jsonb, request_id text
);
CREATE TABLE ops.import_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), run_at timestamptz NOT NULL DEFAULT now(), dry_run boolean NOT NULL,
  source_file text NOT NULL, source_sha256 char(64) NOT NULL, summary jsonb NOT NULL, issues jsonb NOT NULL DEFAULT '[]'
);
CREATE OR REPLACE FUNCTION ops.forbid_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'ops.audit_log is append-only'; END $$;
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON ops.audit_log FOR EACH ROW EXECUTE FUNCTION ops.forbid_mutation();
CREATE TRIGGER audit_log_no_truncate BEFORE TRUNCATE ON ops.audit_log FOR EACH STATEMENT EXECUTE FUNCTION ops.forbid_mutation();  -- AUD-01

-- ───────────────────────── publishing (public snapshots) ─────────────────────────
CREATE TYPE pub.batch_status AS ENUM ('validating','committed','failed','rolled_back');
CREATE TABLE pub.publish_batch (                    -- one atomic publish / rollback / global change
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seq bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  status pub.batch_status NOT NULL DEFAULT 'validating', initiated_by uuid, reason text,
  validation_report jsonb, created_at timestamptz NOT NULL DEFAULT now(), committed_at timestamptz,
  rollback_of uuid REFERENCES pub.publish_batch(id)
);
CREATE TABLE pub.snapshot (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES pub.publish_batch(id),
  entity_type cms.entity_type NOT NULL, entity_id uuid NOT NULL, revision_id uuid NOT NULL REFERENCES cms.revision(id),
  path text,                                        -- NULL for non-routable (navigation, settings, shared blocks)
  payload jsonb NOT NULL,                           -- fully resolved: links, related cards, sections (enabled only), JSON-LD inputs
  content_hash char(64) NOT NULL, indexable boolean NOT NULL DEFAULT true, lastmod timestamptz,
  is_current boolean NOT NULL DEFAULT true, published_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX snapshot_current_entity_uq ON pub.snapshot (entity_type, entity_id) WHERE is_current;
CREATE UNIQUE INDEX snapshot_current_path_uq   ON pub.snapshot (path) WHERE is_current AND path IS NOT NULL;
CREATE INDEX snapshot_sitemap_ix ON pub.snapshot (path) WHERE is_current AND indexable AND path IS NOT NULL;

-- ───────────────────────── common indexes ─────────────────────────
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['service_category','service','industry','case_study','article','page'] LOOP
    EXECUTE format('CREATE UNIQUE INDEX %I ON cms.%I (locale, slug)', t||'_slug_uq', t);
    EXECUTE format('CREATE UNIQUE INDEX %I ON cms.%I (source_id) WHERE source_id IS NOT NULL', t||'_source_uq', t);
    EXECUTE format('CREATE INDEX %I ON cms.%I (status, updated_at DESC)', t||'_status_ix', t);
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I FOREIGN KEY (seo_id) REFERENCES cms.seo_record(id)', t, t||'_seo_fk');
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I FOREIGN KEY (hero_media_id) REFERENCES cms.media_asset(id)', t, t||'_hero_fk');
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I FOREIGN KEY (owner_id) REFERENCES cms.app_user(id)', t, t||'_owner_fk');
    EXECUTE format('ALTER TABLE cms.%I ADD CONSTRAINT %I FOREIGN KEY (reviewer_id) REFERENCES cms.app_user(id)', t, t||'_reviewer_fk');
  END LOOP;
END $$;
CREATE INDEX service_category_ix ON cms.service (category_id, display_order);
CREATE INDEX industry_tier_ix ON cms.industry (tier, display_order);
CREATE INDEX article_pub_ix ON cms.article (published_at DESC) WHERE status = 'published';
CREATE INDEX revision_entity_ix ON cms.revision (entity_type, entity_id, revision_no DESC);
CREATE INDEX audit_entity_ix ON ops.audit_log (entity_type, entity_id, at DESC);
CREATE INDEX audit_actor_ix  ON ops.audit_log (actor_id, at DESC);   -- AUD-01
CREATE INDEX audit_action_ix ON ops.audit_log (action, at DESC);     -- AUD-01

DROP TABLE cms._page_base;

-- ───────────────────────── PUB-02: publish batches, immutability, scheduling ─────────────────────────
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
  requested_by uuid NOT NULL REFERENCES cms.app_user(id),
  created_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz,
  CHECK ((state = 'pending') = (finished_at IS NULL))
);
CREATE INDEX scheduled_publish_due_ix ON cms.scheduled_publish (run_at) WHERE state = 'pending';
CREATE UNIQUE INDEX scheduled_publish_one_pending_uq ON cms.scheduled_publish (entity_type, entity_id) WHERE state = 'pending';

-- Read-only role used by the public web app / content API (least privilege; never touches cms.* or ops.*)
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='enosis_public_ro') THEN CREATE ROLE enosis_public_ro NOLOGIN; END IF; END $$;
GRANT USAGE ON SCHEMA pub TO enosis_public_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA pub TO enosis_public_ro;

-- API-01: the public API resolves redirects/retired paths without touching cms.* (views run with the owner's rights).
CREATE VIEW pub.redirect_map AS SELECT from_path, to_path, status_code FROM cms.redirect;
CREATE VIEW pub.retired_path AS SELECT path, retired_status FROM cms.route WHERE state = 'retired';
GRANT SELECT ON pub.redirect_map, pub.retired_path TO enosis_public_ro;
