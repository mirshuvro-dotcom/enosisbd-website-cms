DROP TRIGGER route_no_delete ON cms.route;
DROP FUNCTION cms.route_no_delete();
DROP TRIGGER route_guard ON cms.route;
DROP FUNCTION cms.route_guard();
ALTER TABLE cms.route DROP CONSTRAINT route_path_len_ck, DROP CONSTRAINT route_retired_status_ck;
