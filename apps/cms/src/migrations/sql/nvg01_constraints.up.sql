-- NVG-01: DB constraints on the Payload-generated menu tables (ADR-008 §3). Mirrors db/reference-schema.sql `cms.nav_item`.
-- The internal target lives in nav_item_rels (Payload polymorphic relationship), so "internal needs a target" and the
-- sibling-duplicate rule are enforced by the app (NavItem beforeValidate + content-rules); the shape CHECKs below are the rest.
ALTER TABLE cms.nav_item
  ADD CONSTRAINT nav_label_len_ck CHECK (length(label) BETWEEN 1 AND 40),
  ADD CONSTRAINT nav_position_ck CHECK (position >= 0 AND position = trunc(position)),
  ADD CONSTRAINT nav_not_own_parent_ck CHECK (parent_id IS DISTINCT FROM id),
  ADD CONSTRAINT nav_target_shape_ck CHECK (
        (target_type IN ('group','internal') AND external_url IS NULL)
     OR (target_type = 'external' AND external_url ~ '^(https://|mailto:|tel:)')),
  ADD CONSTRAINT nav_auto_source_group_ck CHECK (auto_source IS NULL OR target_type = 'group'),
  ADD CONSTRAINT nav_window_ck CHECK (visible_until IS NULL OR visible_from IS NULL OR visible_until > visible_from),
  DROP CONSTRAINT nav_item_parent_id_nav_item_id_fk,
  ADD CONSTRAINT nav_item_parent_id_nav_item_id_fk FOREIGN KEY (parent_id) REFERENCES cms.nav_item(id) ON DELETE CASCADE;
CREATE INDEX nav_menu_ix ON cms.nav_item (location, parent_id, position);

-- A page that a menu links to cannot be deleted from under it (restrict, like every other typed link).
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['service_category','service','industry','case_study','article','page'] LOOP
    EXECUTE format('ALTER TABLE cms.nav_item_rels DROP CONSTRAINT %I', 'nav_item_rels_'||t||'_fk');
    EXECUTE format('ALTER TABLE cms.nav_item_rels ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES cms.%I(id) ON DELETE RESTRICT', 'nav_item_rels_'||t||'_fk', t||'_id', t);
  END LOOP;
END $$;
