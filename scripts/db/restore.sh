#!/usr/bin/env bash
# @feature Platform Infrastructure (platform-infrastructure)
# Restore a custom-format dump from the backups bucket into a database. Works for Coolify's
# scheduled backups and for scripts/db/backup.sh dumps. The target must be empty or disposable:
# objects in the dump are dropped and recreated (--clean --if-exists).
#
# Runs on the host network, so use host addresses, not the compose network names of the root .env.
#
#   TARGET_URL=postgres://city_notes:city_notes@localhost:5432/city_notes_restore S3_ENDPOINT=... S3_ACCESS_KEY_ID=... \
#   S3_SECRET_ACCESS_KEY=... BACKUP_BUCKET=city-notes-backups scripts/db/restore.sh <object-key>
set -euo pipefail
key="${1:?usage: restore.sh <object-key in the backups bucket>}"
: "${TARGET_URL:?}" "${S3_ENDPOINT:?}" "${S3_ACCESS_KEY_ID:?}" "${S3_SECRET_ACCESS_KEY:?}"
: "${S3_REGION:=fsn1}" "${BACKUP_BUCKET:=city-notes-backups}"
PG_IMAGE=postgis/postgis:17-3.5
AWS_IMAGE=amazon/aws-cli:2.38.0

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

docker run --rm --name "city-notes-db-download-$$" --network host -v "$work:/in" \
  -e AWS_ACCESS_KEY_ID="$S3_ACCESS_KEY_ID" -e AWS_SECRET_ACCESS_KEY="$S3_SECRET_ACCESS_KEY" \
  -e AWS_DEFAULT_REGION="$S3_REGION" "$AWS_IMAGE" \
  --endpoint-url "$S3_ENDPOINT" s3 cp "s3://$BACKUP_BUCKET/$key" /in/backup.dmp >&2

# Extensions first (the dump references PostGIS types), then the data.
docker run --rm --name "city-notes-db-extensions-$$" --network host "$PG_IMAGE" psql "$TARGET_URL" -v ON_ERROR_STOP=1 -q \
  -c 'create extension if not exists postgis; create extension if not exists pg_trgm; create extension if not exists unaccent;'
docker run --rm --name "city-notes-db-restore-$$" --network host -v "$work:/in" "$PG_IMAGE" \
  pg_restore --clean --if-exists --no-owner --exit-on-error --dbname="$TARGET_URL" /in/backup.dmp
echo "restored $key into ${TARGET_URL##*@}" >&2
