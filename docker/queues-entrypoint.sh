#!/bin/sh
# @feature Platform Infrastructure (platform-infrastructure)
set -eu

# The stock image starts an open dashboard when no credentials are set, so fail closed here.
fail() {
  echo "queues: $1" >&2
  exit 1
}
[ -n "${REDIS_URL:-}" ] || fail 'REDIS_URL is not set'
[ -n "${BULL_BOARD_USER:-}" ] || fail 'BULL_BOARD_USER is not set'
[ -n "${BULL_BOARD_PASSWORD:-}" ] || fail 'BULL_BOARD_PASSWORD is not set'
[ "${#BULL_BOARD_PASSWORD}" -ge 32 ] || fail 'BULL_BOARD_PASSWORD must be at least 32 characters'

# Through the environment, not --redis, so the Redis password stays out of the process list.
export BULL_BOARD_REDIS_URL="$REDIS_URL"
# A flag outranks BULL_BOARD_* variables: no setting can turn writes on.
exec bull-board --read-only "$@"
