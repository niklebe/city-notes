# @feature Platform Infrastructure (platform-infrastructure)
# @feature City Configuration (city-configuration)
# One Dockerfile for production and local development. Production targets, built by Coolify:
# `web` (Next.js standalone), `queues` (read-only queue dashboard) and `worker` (BullMQ, no public
# port; the default, so it stays last). `dev` is the source and all dependencies, which compose.yaml
# runs locally for the migrator, web and worker.
#   docker build --target web --build-arg CITY=athens -t city-notes-web .
#   docker build --target queues -t city-notes-queues .
#   docker build --target worker -t city-notes-worker .
#   docker compose up --watch       # local stack: builds `dev` and `queues`

FROM node:22-bookworm-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /repo

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY packages/core/package.json packages/core/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Local development only. The commands live in compose.yaml; `--watch` syncs source into it.
FROM deps AS dev
COPY . .

FROM deps AS build
# Versions the service worker's precached offline page; pass --build-arg BUILD_REVISION=$(git rev-parse HEAD).
ARG BUILD_REVISION
ENV BUILD_REVISION=$BUILD_REVISION
# The City Entry the web app is built for; the running containers need the same CITY.
ARG CITY
ENV CITY=$CITY
COPY . .
RUN pnpm --filter @city-notes/core build \
 && pnpm --filter @city-notes/web build \
 && pnpm --filter @city-notes/worker build \
 && pnpm --filter @city-notes/worker deploy --prod /out/worker

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app app

FROM runtime AS web
ENV MIGRATIONS_DIR=/app/migrate/drizzle CITIES_DIR=/app/cities
COPY --from=build --chown=app:app /repo/apps/web/.next/standalone ./
COPY --from=build --chown=app:app /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=app:app /repo/apps/web/public ./apps/web/public
COPY --from=build --chown=app:app /repo/packages/core/dist/migrate.js ./migrate/migrate.js
# The operator's Owner account command: node /app/migrate/owner.js (docs/operations.md).
COPY --from=build --chown=app:app /repo/packages/core/dist/owner.js ./migrate/owner.js
COPY --from=build --chown=app:app /repo/packages/core/drizzle ./migrate/drizzle
COPY --from=build --chown=app:app /repo/cities ./cities
COPY --chown=app:app docker/web-entrypoint.sh /usr/local/bin/entrypoint
USER app
ENV PORT=3000 HOSTNAME=0.0.0.0
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
ENTRYPOINT ["entrypoint"]

# The official Bull Board image behind an entrypoint that requires credentials (ADR 0012).
# On every upgrade of this image or of the worker's BullMQ, check the dashboard still reads the queue.
FROM ghcr.io/felixmosh/bull-board:9.14.0@sha256:f96c1ba1df2f46370b9332924faaa079df5e3406fd211a1697f629975037dd38 AS queues
COPY --chmod=755 docker/queues-entrypoint.sh /usr/local/bin/queues-entrypoint
ENTRYPOINT ["queues-entrypoint"]

FROM runtime AS worker
ENV MIGRATIONS_DIR=/app/migrate/drizzle CITIES_DIR=/app/cities
COPY --from=build --chown=app:app /out/worker ./
COPY --from=build --chown=app:app /repo/packages/core/dist/migrate.js ./migrate/migrate.js
COPY --from=build --chown=app:app /repo/packages/core/drizzle ./migrate/drizzle
COPY --from=build --chown=app:app /repo/cities ./cities
COPY --chown=app:app docker/worker-entrypoint.sh /usr/local/bin/entrypoint
USER app
ENV HEALTH_PORT=8081
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.HEALTH_PORT+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
ENTRYPOINT ["entrypoint"]
