#!/usr/bin/env bash
# @feature Platform Infrastructure (platform-infrastructure)
# Disaster-recovery rehearsal: back up the source database to the backups bucket, restore that
# object into a fresh scratch database on the same server, and compare exact row counts of every
# table. Exits non-zero on any difference. Defaults target the local compose stack on its default
# published ports. Runs on the host network: do not feed it the root .env, whose compose network
# names (postgres, s3) do not resolve here.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
: "${DATABASE_URL:=postgres://city_notes:city_notes@localhost:5432/city_notes}"
: "${S3_ENDPOINT:=http://localhost:9000}" "${S3_ACCESS_KEY_ID:=city-notes-s3}" "${S3_SECRET_ACCESS_KEY:=city-notes-s3-secret}"
: "${SCRATCH_DB:=city_notes_restore_check}"
export DATABASE_URL S3_ENDPOINT S3_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY
PG_IMAGE=postgis/postgis:17-3.5
psql() { docker run --rm -i --name "city-notes-db-psql-$$-$RANDOM" --network host "$PG_IMAGE" psql -X -v ON_ERROR_STOP=1 -q "$@"; }

key=$(BACKUP_PREFIX=rehearsal "$here/backup.sh")
echo "backup: $key"

base="${DATABASE_URL%/*}"
psql "$DATABASE_URL" -c "drop database if exists $SCRATCH_DB" -c "create database $SCRATCH_DB"
TARGET_URL="$base/$SCRATCH_DB" "$here/restore.sh" "$key"

counts() {
  psql "$1" -At <<'SQL'
select string_agg(format('select %L as t, count(*) as n from %I.%I', table_name, table_schema, table_name), ' union all ' order by table_name) as sql
from information_schema.tables
where table_schema in ('public', 'drizzle') and table_type = 'BASE TABLE'
  and table_name not in ('spatial_ref_sys') \gset
:sql order by t
SQL
}
src=$(counts "$DATABASE_URL")
dst=$(counts "$base/$SCRATCH_DB")
printf '%-28s %10s %10s\n' table source restored
join -t'|' -a1 -a2 -e MISSING -o 0,1.2,2.2 <(echo "$src" | sort) <(echo "$dst" | sort) |
  awk -F'|' '{ printf "%-28s %10s %10s%s\n", $1, $2, $3, ($2==$3 ? "" : "   <-- differs") }'
if [ "$src" = "$dst" ]; then echo "OK: row counts match"; else echo "FAIL: row counts differ"; exit 1; fi
psql "$DATABASE_URL" -c "drop database $SCRATCH_DB"
