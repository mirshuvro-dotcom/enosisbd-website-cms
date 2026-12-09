-- MED-01: media library. Server-side invariants as DB CHECKs (defence in depth behind the collection hooks).
ALTER TABLE cms.media
  ADD CONSTRAINT media_sha256_ck CHECK (sha256 IS NULL OR sha256 ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT media_alt_or_decorative_ck CHECK (decorative IS TRUE OR (alt IS NOT NULL AND btrim(alt) <> '')),
  ADD CONSTRAINT media_filename_safe_ck CHECK (filename IS NULL OR filename ~ '^[a-z0-9][a-z0-9._-]*$');
