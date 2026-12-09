-- RTE-03: redirects are proposed by the SEO reviewer and activated by the publisher (doc 06 §1). Only activated redirects live
-- in cms.redirect (which has approved_by NOT NULL); proposals wait here. The activator must be a different person.
CREATE TABLE cms.redirect_draft (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_path text NOT NULL CHECK (from_path ~ '^/'),
  to_path text,
  status_code smallint NOT NULL CHECK (status_code IN (301,302,308,410)),
  reason text NOT NULL CHECK (length(btrim(reason)) > 0),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','activated','rejected')),
  created_by uuid NOT NULL REFERENCES cms.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_by uuid REFERENCES cms.users(id),
  decided_at timestamptz,
  CONSTRAINT redirect_draft_target_ck CHECK ((status_code = 410 AND to_path IS NULL) OR (status_code <> 410 AND to_path IS NOT NULL AND to_path <> from_path)),
  CONSTRAINT redirect_draft_decision_ck CHECK ((state = 'pending') = (decided_by IS NULL AND decided_at IS NULL)),
  CONSTRAINT redirect_draft_four_eyes_ck CHECK (decided_by IS NULL OR decided_by <> created_by)
);
CREATE UNIQUE INDEX redirect_draft_pending_uq ON cms.redirect_draft (from_path) WHERE state = 'pending';
CREATE INDEX redirect_draft_state_ix ON cms.redirect_draft (state, created_at);
