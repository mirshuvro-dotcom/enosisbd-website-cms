ALTER TABLE cms.media
  DROP CONSTRAINT IF EXISTS media_sha256_ck,
  DROP CONSTRAINT IF EXISTS media_alt_or_decorative_ck,
  DROP CONSTRAINT IF EXISTS media_filename_safe_ck;
