#!/usr/bin/env bash
# Applies db/reference-schema.sql to a throwaway PG16 cluster and runs the assertions. Needs postgres binaries.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; PGBIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1)
D=$(mktemp -d); chmod 777 "$D"; cp "$ROOT"/db/reference-schema*.sql "$D"/; chmod 644 "$D"/*.sql
run() { su postgres -c "$*"; }
run "$PGBIN/initdb -D $D/data -A trust >/dev/null"
run "$PGBIN/pg_ctl -D $D/data -o '-p 54329 -k $D' -l $D/log -w start >/dev/null"
trap 'run "$PGBIN/pg_ctl -D $D/data -m immediate stop >/dev/null" || true; rm -rf "$D"' EXIT
run "$PGBIN/createdb -h $D -p 54329 t"
run "$PGBIN/psql -h $D -p 54329 -d t -v ON_ERROR_STOP=1 -q -f $D/reference-schema.sql"
run "$PGBIN/psql -h $D -p 54329 -d t -q -f $D/reference-schema.tests.sql 2>&1" | grep -E "PASS|FAIL|ERROR|ALL SCHEMA"
