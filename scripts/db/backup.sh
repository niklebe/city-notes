#!/usr/bin/env bash
# @feature Platform Infrastructure (platform-infrastructure)
# Dump Postgres in the same format as Coolify's scheduled backups (pg_dump --format=custom)
# and upload it to the backups bucket. Production backups are Coolify's schedule; this script is
# for the restore rehearsal and for a manual backup before risky work. Needs only Docker.
#
# Runs on the host network, so use host addresses: the root .env holds compose network names
# (postgres, s3) that do not resolve here.
#
#   DATABASE_URL=postgres://city_notes:city_notes@localhost:5432/city_notes S3_ENDPOINT=http://localhost:9000 \
#   S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... S3_REGION=fsn1 BACKUP_BUCKET=city-notes-backups \
#   scripts/db/backup.sh            # prints the uploaded object key
set -euo pipefail
: "${DATABASE_URL:?}" "${S3_ENDPOINT:?}" "${S3_ACCESS_KEY_ID:?}" "${S3_SECRET_ACCESS_KEY:?}"
: "${S3_REGION:=fsn1}" "${BACKUP_BUCKET:=city-notes-backups}" "${BACKUP_PREFIX:=manual}"
PG_IMAGE=postgis/postgis:17-3.5
AWS_IMAGE=amazon/aws-cli:2.38.0

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
name="city-notes-$(date -u +%Y%m%dT%H%M%SZ).dmp"

docker run --rm --name "city-notes-db-dump-$$" --network host -v "$work:/out" "$PG_IMAGE" \
  pg_dump --format=custom --no-owner --file="/out/$name" "$DATABASE_URL"

docker run --rm --name "city-notes-db-upload-$$" --network host -v "$work:/out" \
  -e AWS_ACCESS_KEY_ID="$S3_ACCESS_KEY_ID" -e AWS_SECRET_ACCESS_KEY="$S3_SECRET_ACCESS_KEY" \
  -e AWS_DEFAULT_REGION="$S3_REGION" "$AWS_IMAGE" \
  --endpoint-url "$S3_ENDPOINT" s3 cp "/out/$name" "s3://$BACKUP_BUCKET/$BACKUP_PREFIX/$name" >&2

echo "$BACKUP_PREFIX/$name"
