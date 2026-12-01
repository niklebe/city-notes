#!/bin/sh
# @feature Platform Infrastructure (platform-infrastructure)
set -e
# Migrations run to completion (under an advisory lock) before the app starts; a failure
# exits non-zero so the container never turns healthy and the previous version keeps serving.
node /app/migrate/migrate.js
exec node apps/web/server.js
