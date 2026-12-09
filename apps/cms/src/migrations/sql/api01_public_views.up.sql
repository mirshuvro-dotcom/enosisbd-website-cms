-- API-01: the public API resolves redirects and retired paths WITHOUT any access to cms.*. These views expose exactly those two
-- columns-sets; they run with the owner's rights, so the read-only role needs nothing else.
CREATE VIEW pub.redirect_map AS SELECT from_path, to_path, status_code FROM cms.redirect;
CREATE VIEW pub.retired_path AS SELECT path, retired_status FROM cms.route WHERE state = 'retired';
GRANT SELECT ON pub.redirect_map, pub.retired_path TO enosis_public_ro;
