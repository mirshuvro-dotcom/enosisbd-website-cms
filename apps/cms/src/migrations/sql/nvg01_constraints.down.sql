DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['service_category','service','industry','case_study','article','page'] LOOP
    EXECUTE format('ALTER TABLE cms.nav_item_rels DROP CONSTRAINT %I', 'nav_item_rels_'||t||'_fk');
    EXECUTE format('ALTER TABLE cms.nav_item_rels ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES cms.%I(id) ON DELETE CASCADE', 'nav_item_rels_'||t||'_fk', t||'_id', t);
  END LOOP;
END $$;
DROP INDEX cms.nav_menu_ix;
ALTER TABLE cms.nav_item
  DROP CONSTRAINT nav_item_parent_id_nav_item_id_fk,
  ADD CONSTRAINT nav_item_parent_id_nav_item_id_fk FOREIGN KEY (parent_id) REFERENCES cms.nav_item(id) ON DELETE SET NULL,
  DROP CONSTRAINT nav_window_ck, DROP CONSTRAINT nav_auto_source_group_ck, DROP CONSTRAINT nav_target_shape_ck,
  DROP CONSTRAINT nav_not_own_parent_ck, DROP CONSTRAINT nav_position_ck, DROP CONSTRAINT nav_label_len_ck;
