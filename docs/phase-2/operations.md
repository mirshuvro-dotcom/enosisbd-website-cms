# Public site operations

OPS-02 covers deployment, rollback, incident response, recovery and uptime. Production provider, backup retention and recovery objectives require the decisions in D-06.

## Deploy and verify

1. Record the release commit, migration set, application versions and last recoverable backup reference. Confirm that migrations have been rehearsed on a restored database.
2. Apply the forward migrations with `pnpm --filter @enosis/cms db up`. Start the CMS, web and worker with their environment-specific configuration. Give the public read path access to published snapshots only.
3. Verify a known published page, the Content API resolve response for that path and its `X-Content-Batch` value. Verify the admin sign-in separately. Validate redirects and sitemap against the approved route manifest once that surface is deployed.
4. Monitor HTTP 5xx, publish failures, outbox age and dead-letter alerts. Record the release decision with the check results.

## Rollback

- For an editorial batch, open **Publish history**, review the rollback impact, supply a reason and confirm. Rollback writes a new batch. A competing later publish or a changed canonical route can block the rollback.
- For an application release, redeploy the last compatible build. Check migration compatibility before changing the running application. Use a forward schema repair when an applied migration cannot safely coexist with the old build.
- Verify affected routes and batch sequence after either operation. When recovery needs a database restore, use an isolated restore and rehearse the cutover before directing traffic to it.

## Incident and cache delivery

- A public backend failure should produce a verified stale response or HTTP 503 with `Retry-After`. Check CMS connectivity, the public access path and the latest committed batch before investigating content or routes.
- Check the publishing worker and the configured receiver. Correlate the batch sequence, outbox state, attempts and next attempt time. Repair receiver reachability or signature configuration before retrying.
- The worker retries pending events on its normal tick. For a dead-lettered invalidation, confirm the cause is resolved and use the existing `requeueDead` application operation under an operator's approval. Check delivery, alert clearance and the resulting public hash. CRM recovery requires its own approved runbook.
- Use a known published URL for uptime probes. Treat a 404 on a configured live path and a 5xx as separate failure signals. Record temporary maintenance, probe targets, on-call contact and escalation thresholds in the deployment record.

## Backup and restore

1. For production, use encrypted backups plus continuous transaction-log archiving, managed in the hosting environment. Record the backup time, recovery target, key owner and access scope. Recovering the database also requires the matching media and secret recovery procedures.
2. Restore only into an empty, isolated database. Provision the cluster roles and compatible extensions first. For a local logical-backup drill, use `pg_dump --format=custom --no-owner` and `pg_restore --exit-on-error --single-transaction --no-owner`. Pass connection details through the environment or the database credential helper.
3. Compare row counts and stable content checksums. Verify the public role can read `pub` and has no access to `cms` or `ops`. Validate published reads and check the admin before any cutover.
4. Record backup timestamp, target recovery time, data-loss window, elapsed recovery time and observed checks. T10-b needs a production-like restore, measured recovery point and elapsed time within the approved objectives.

On 10 December 2026 an isolated PostgreSQL 17.6 logical restore completed in 9.85 seconds, or 12.57 seconds for dump, restore and verification. The archive was 2,464,527 bytes. Row counts and checksums matched for 36 service drafts, eight categories, nine offers, 20 industries, 74 audit rows and zero published snapshots. The public role passed the schema grant check. Production point-in-time recovery and the recovery point objective still need hosting evidence.
