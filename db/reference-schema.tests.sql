-- Executable assertions for the reference schema. Each block must raise or return as stated.
\set ON_ERROR_STOP on
CREATE OR REPLACE FUNCTION pg_temp.expect_fail(sql text, label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN BEGIN EXECUTE sql; EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'PASS (rejected): %', label; RETURN; END;
  RAISE EXCEPTION 'FAIL (accepted): %', label; END $$;

INSERT INTO cms.app_user(id,email,display_name,roles) VALUES ('00000000-0000-0000-0000-0000000000a1','pub@example.test','Pub','{publisher}');
INSERT INTO cms.service_category(id,internal_name,title,slug,template_key) VALUES ('00000000-0000-0000-0000-0000000000c1','qs','Quick-Start Services','quick-start-services','service-category');
INSERT INTO cms.service(id,internal_name,title,slug,template_key,category_id,variant) VALUES ('00000000-0000-0000-0000-0000000000d1','ai-ra','AI Readiness Assessment','ai-readiness-assessment','service-conversion','00000000-0000-0000-0000-0000000000c1','conversion');
INSERT INTO cms.service_offer(parent_service_id,name) VALUES ('00000000-0000-0000-0000-0000000000d1','AI Integration Assessment');
SELECT pg_temp.expect_fail($$INSERT INTO cms.service_offer(parent_service_id,name) VALUES ('00000000-0000-0000-0000-0000000000d1','AI Integration Assessment')$$, 'duplicate offer under same parent');
SELECT pg_temp.expect_fail($$INSERT INTO cms.service(internal_name,title,slug,template_key,category_id) VALUES ('x','x','ai-readiness-assessment','t','00000000-0000-0000-0000-0000000000c1')$$, 'duplicate (locale,slug)');
SELECT pg_temp.expect_fail($$INSERT INTO cms.service(internal_name,title,slug,template_key,category_id) VALUES ('x','x','Bad Slug','t','00000000-0000-0000-0000-0000000000c1')$$, 'non-normalized slug');
SELECT pg_temp.expect_fail($$DELETE FROM cms.service_category WHERE id='00000000-0000-0000-0000-0000000000c1'$$, 'delete referenced category (RESTRICT)');
-- routes
INSERT INTO cms.route(path,entity_type,entity_id,state) VALUES ('/services/ai-readiness-assessment','service','00000000-0000-0000-0000-0000000000d1','live');
SELECT pg_temp.expect_fail($$INSERT INTO cms.route(path,entity_type,entity_id) VALUES ('/services/ai-readiness-assessment','service',gen_random_uuid())$$, 'path collision');
SELECT pg_temp.expect_fail($$INSERT INTO cms.route(path,entity_type,entity_id) VALUES ('/Services/Upper','service',gen_random_uuid())$$, 'uppercase path');
SELECT pg_temp.expect_fail($$INSERT INTO cms.route(path,entity_type,entity_id) VALUES ('/services/trailing/','service',gen_random_uuid())$$, 'trailing slash');
SELECT pg_temp.expect_fail($$INSERT INTO cms.route(path,entity_type,entity_id) VALUES ('/services/second','service','00000000-0000-0000-0000-0000000000d1')$$, 'two active routes for one entity');
SELECT pg_temp.expect_fail($$UPDATE cms.route SET state='retired' WHERE path='/services/ai-readiness-assessment'$$, 'retired route without a 404/410 status');
UPDATE cms.route SET state='withdrawn' WHERE path='/services/ai-readiness-assessment';
SELECT pg_temp.expect_fail($$UPDATE cms.route SET path='/services/renamed' WHERE path='/services/ai-readiness-assessment'$$, 'route path is immutable');
UPDATE cms.route SET state='retired', retired_status=410 WHERE path='/services/ai-readiness-assessment';
SELECT pg_temp.expect_fail($$UPDATE cms.route SET state='live', retired_status=NULL WHERE path='/services/ai-readiness-assessment'$$, 'retired route cannot come back');
SELECT pg_temp.expect_fail($$DELETE FROM cms.route WHERE path='/services/ai-readiness-assessment'$$, 'retired path cannot be deleted/reused');
-- redirects
INSERT INTO cms.redirect(from_path,to_path,status_code,reason,approved_by) VALUES ('/old','/services/ai-readiness-assessment',301,'slug change','00000000-0000-0000-0000-0000000000a1');
INSERT INTO cms.redirect(from_path,status_code,reason,approved_by) VALUES ('/gone',410,'retired','00000000-0000-0000-0000-0000000000a1');
SELECT pg_temp.expect_fail($$INSERT INTO cms.redirect(from_path,to_path,status_code,reason,approved_by) VALUES ('/self','/self',301,'x','00000000-0000-0000-0000-0000000000a1')$$, 'self redirect');
SELECT pg_temp.expect_fail($$INSERT INTO cms.redirect(from_path,to_path,status_code,reason,approved_by) VALUES ('/g2','/x',410,'x','00000000-0000-0000-0000-0000000000a1')$$, '410 with target');
-- navigation
INSERT INTO cms.nav_item(id,location,label,target_type,position) VALUES ('00000000-0000-0000-0000-0000000000e1','header','Insights','group',5);
SELECT pg_temp.expect_fail($$INSERT INTO cms.nav_item(location,label,target_type,external_url,position) VALUES ('header','Bad','external','javascript:alert(1)',1)$$, 'unsafe external URL');
SELECT pg_temp.expect_fail($$UPDATE cms.nav_item SET parent_id=id WHERE id='00000000-0000-0000-0000-0000000000e1'$$, 'self-parent cycle');
INSERT INTO cms.nav_item(location,parent_id,label,target_type,target_entity_type,target_entity_id,position) VALUES ('header','00000000-0000-0000-0000-0000000000e1','Svc','internal','service','00000000-0000-0000-0000-0000000000d1',1);
SELECT pg_temp.expect_fail($$INSERT INTO cms.nav_item(location,parent_id,label,target_type,target_entity_type,target_entity_id,position) VALUES ('header','00000000-0000-0000-0000-0000000000e1','Dup','internal','service','00000000-0000-0000-0000-0000000000d1',2)$$, 'duplicate sibling target');
-- sections: swap positions inside one txn (deferrable) and anchor uniqueness
INSERT INTO cms.section_instance(owner_type,owner_id,type,schema_version,position,anchor) VALUES ('service','00000000-0000-0000-0000-0000000000d1','hero',1,1,'top'),('service','00000000-0000-0000-0000-0000000000d1','faq',1,2,'faq');
BEGIN; UPDATE cms.section_instance SET position = 3-position WHERE owner_id='00000000-0000-0000-0000-0000000000d1'; COMMIT;
SELECT pg_temp.expect_fail($$INSERT INTO cms.section_instance(owner_type,owner_id,type,schema_version,position,anchor) VALUES ('service','00000000-0000-0000-0000-0000000000d1','cta',1,9,'faq')$$, 'duplicate anchor on page');
-- tag pages forbidden
SELECT pg_temp.expect_fail($$INSERT INTO cms.technology(name,slug,has_page) VALUES ('React','react',true)$$, 'standalone technology page');
-- testimonial must tie to case/client
SELECT pg_temp.expect_fail($$INSERT INTO cms.testimonial(quote,attribution,source) VALUES ('q','a','s')$$, 'orphan testimonial');
-- audit append-only
INSERT INTO ops.audit_log(action) VALUES ('test');
SELECT pg_temp.expect_fail($$UPDATE ops.audit_log SET action='x'$$, 'audit update');
SELECT pg_temp.expect_fail($$DELETE FROM ops.audit_log$$, 'audit delete');
SELECT pg_temp.expect_fail($$TRUNCATE ops.audit_log$$, 'audit truncate');
-- outbox idempotency
INSERT INTO ops.outbox_event(topic,idempotency_key,payload) VALUES ('crm.lead','sub-1','{}');
SELECT pg_temp.expect_fail($$INSERT INTO ops.outbox_event(topic,idempotency_key,payload) VALUES ('crm.lead','sub-1','{}')$$, 'duplicate idempotency key');
-- snapshots: one current per path / entity
INSERT INTO cms.revision(entity_type,entity_id,revision_no,content,content_hash,reviewed_fields_hash) VALUES ('service','00000000-0000-0000-0000-0000000000d1',1,'{}',repeat('a',64),repeat('b',64));
SELECT pg_temp.expect_fail($$UPDATE cms.revision SET content='{"x":1}'$$, 'revision rewrite (append-only)');
SELECT pg_temp.expect_fail($$INSERT INTO cms.revision(entity_type,entity_id,revision_no,content,content_hash,reviewed_fields_hash) VALUES ('service','00000000-0000-0000-0000-0000000000d1',3,'{}',repeat('a',64),repeat('b',64))$$, 'revision number gap');
SELECT pg_temp.expect_fail($$INSERT INTO cms.approval(revision_id,kind,decision,reviewer_id,content_hash) SELECT id,'content','approved','00000000-0000-0000-0000-0000000000a1',repeat('c',64) FROM cms.revision LIMIT 1$$, 'approval bound to a different hash');
INSERT INTO pub.publish_batch(status, reason) VALUES ('committed', 'seed publish');
INSERT INTO pub.snapshot(batch_id,entity_type,entity_id,revision_id,path,payload,content_hash)
  SELECT b.id,'service','00000000-0000-0000-0000-0000000000d1',r.id,'/services/ai-readiness-assessment','{}',repeat('a',64) FROM pub.publish_batch b, cms.revision r LIMIT 1;
SELECT pg_temp.expect_fail($$INSERT INTO pub.snapshot(batch_id,entity_type,entity_id,revision_id,path,payload,content_hash) SELECT batch_id,'service',gen_random_uuid(),revision_id,path,'{}',repeat('a',64) FROM pub.snapshot$$, 'two current snapshots on one path');
-- public role isolation
SET ROLE enosis_public_ro;
SELECT count(*) FROM pub.snapshot;
SELECT pg_temp.expect_fail($$SELECT * FROM cms.service$$, 'public role reading drafts');
SELECT pg_temp.expect_fail($$SELECT * FROM ops.form_submission$$, 'public role reading PII');
RESET ROLE;
-- PUB-02: immutability, reason, rollback pairing
SELECT pg_temp.expect_fail($$UPDATE pub.snapshot SET payload = '{"x":1}'$$, 'snapshot payload edited');
SELECT pg_temp.expect_fail($$DELETE FROM pub.snapshot$$, 'snapshot deleted');
SELECT pg_temp.expect_fail($$UPDATE pub.publish_batch SET reason = 'changed'$$, 'committed batch edited');
SELECT pg_temp.expect_fail($$INSERT INTO pub.publish_batch(reason) VALUES (' ')$$, 'batch without reason');
SELECT pg_temp.expect_fail($$INSERT INTO pub.publish_batch(reason, kind) VALUES ('r', 'rollback')$$, 'rollback batch without target');
\echo ALL SCHEMA TESTS PASSED
