DROP INDEX IF EXISTS cms.site_settings_singleton_uq;
ALTER TABLE cms.site_settings
  DROP CONSTRAINT site_settings_logos_light_id_media_id_fk,
  DROP CONSTRAINT site_settings_logos_dark_id_media_id_fk,
  DROP CONSTRAINT site_settings_logos_mark_id_media_id_fk,
  DROP CONSTRAINT site_settings_default_og_image_id_media_id_fk,
  ADD CONSTRAINT site_settings_logos_light_id_media_id_fk FOREIGN KEY (logos_light_id) REFERENCES cms.media(id) ON DELETE SET NULL,
  ADD CONSTRAINT site_settings_logos_dark_id_media_id_fk FOREIGN KEY (logos_dark_id) REFERENCES cms.media(id) ON DELETE SET NULL,
  ADD CONSTRAINT site_settings_logos_mark_id_media_id_fk FOREIGN KEY (logos_mark_id) REFERENCES cms.media(id) ON DELETE SET NULL,
  ADD CONSTRAINT site_settings_default_og_image_id_media_id_fk FOREIGN KEY (default_og_image_id) REFERENCES cms.media(id) ON DELETE SET NULL;
