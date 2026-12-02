# Design

## Context

See proposal.md for motivation. Today `compose.dev.yml` runs Postgres, Redis, a Versity S3 gateway, a one-shot bucket creator and (profile `queues`) the dashboard. `web` and `worker` run on the host. Next.js reads env files only from `apps/web/`, the worker loads none, and migrations are run by hand from a bundled `packages/core/dist/migrate.js`. Both processes validate their variables with zod schemas in `packages/core/src/env.ts`; empty strings count as missing. The root `Dockerfile` has the stages `base → deps → build → runtime → web | queues | worker`, the last being the default.

Compose behaviour relied on here is from `docs/vendor/docker-compose/`. The installed version is Compose 5.1.4.

## Goals / Non-Goals

**Goals:** one command; one env file; a stack that is always running the current code; production unchanged.

**Non-Goals:** deploying production with compose; running lint or tests inside containers; HTTPS or phone-on-LAN development; changing any application variable's name or meaning.

## Decisions

### D1. `compose.yaml` at the root, apps in containers
Replaces `compose.dev.yml`, so no `-f` is needed. Services: `postgres`, `redis`, `s3`, `s3-buckets`, `migrate`, `web`, `worker`, `queues`. Order: `migrate` waits for healthy Postgres; `web` and `worker` wait for `migrate` and `s3-buckets` with `service_completed_successfully` and for healthy Redis. `migrate` runs `src/db/migrate-cli.ts` with `tsx` in `packages/core`, so no build step is needed. `queues` loses its profile: one command should bring up everything. This supersedes D5 of `add-queue-dashboard`.

Volume names stay, and the project name still comes from the directory, so existing dev data is kept.

### D2. A `dev` target in the root Dockerfile; Compose watch for source
`FROM deps AS dev`, then `COPY . .`, placed before `web` so the default target stays `worker`. `migrate`, `web` and `worker` build it with `pull_policy: build`, so every start picks up edits made while the stack was down (cached layers make this quick). `develop.watch` syncs `apps/<app>` and `packages/core` into the containers, and rebuilds on `pnpm-lock.yaml` and the `package.json` files. Commands are the existing `dev` scripts (`next dev`, `tsx watch`), with `init: true` for clean shutdown. Because `tsx watch` outlives a worker that crashes at startup, the `worker` command validates `workerEnvSchema` first, so an invalid setting makes the service exit (`next dev` already does). It then execs the `tsx` binary directly: under `pnpm run`, a stop killed the worker before its graceful shutdown.

Alternatives:
- Bind-mount the repository: needs volumes over every `node_modules` and `.next`, Docker creates root-owned mount points in a fresh clone that break host `pnpm install`, and containers write into the working tree.
- A second `Dockerfile.dev`: duplicates the `deps` stage.
- Only infrastructure in compose, apps on the host via a process runner: still two env mechanisms, and not what was asked.

Plain `docker compose up` also works, running the code as of start. The root `pnpm dev` script becomes `docker compose up --watch`.

### D3. Root `.env` holds what the services see; compose lists variables per service
`.env` contains compose network addresses (`postgres:5432`, `redis:6379`, `s3:9000`, `web:3000`). Compose interpolates it into an explicit `environment:` block per service, with a YAML anchor for the shared ones. Unset optional variables arrive as empty strings, which `parseEnv` already treats as missing, so schema defaults apply. One reference uses `${DATABASE_URL:?copy .env.example to .env}` so a missing file fails with a useful message.

The file is grouped: shared, web, worker, queue dashboard, and local stack only (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, and `DEV_*_PORT` for the published ports). The `postgres` and `s3` containers take their credentials from it; comments say which values must agree. `ANTHROPIC_API_KEY` and `JEV_API_KEY` get `dev-placeholder` so an unchanged copy starts. `BULL_BOARD_USER` and a 32+ character `BULL_BOARD_PASSWORD` get throwaway values.

Alternatives:
- `env_file: .env` on every service: shorter, but gives the Owner secret to the worker and model keys to the web app, and local behaviour would differ from Coolify's per-app variables.
- Compose building the URLs itself with `.env` holding only credentials: splits configuration between two files.

The cost is that a new variable must be added in three places. A unit test in `packages/core` parses `compose.yaml` and `.env.example` and fails when `web` or `worker` lacks a key of its schema (`NODE_ENV` excepted), receives a key of only the other's, or the example lacks a variable compose references.

### D4. Host tools translate addresses
e2e tests (`.env.example`) and `run-sample.ts` (`.env`) run on the host. A helper in `packages/core/src/testing/` reads a root env file with Node's `util.parseEnv` and rewrites the four service hosts to `127.0.0.1` and the matching `DEV_*_PORT`. As in compose, a `DEV_*_PORT` in the shell wins, so the tools can reach a second stack. The e2e tests use Redis database 1, because the stack now includes a `worker` that would otherwise take the jobs they drive. Any other host is left alone. The `scripts/db/` scripts keep their own `localhost` defaults and need no change; their header and the guide say not to feed them the root `.env` values.

### D5. Published ports
Web on `DEV_WEB_PORT` (3000). Postgres, Redis, S3, worker health and the dashboard bind to `127.0.0.1` only (today the first three listen on all interfaces). Because ports are variables, a second stack for another session is `DEV_WEB_PORT=… docker compose -p <name> up`.

### D6. Keep the production Dockerfile and Coolify's per-app deploy
Alternatives rejected: deploying `compose.yaml` through Coolify's Compose build pack (dev and production differ in storage, database and backups, and it would give up Coolify's managed Postgres backups); a Dockerfile per app (repeats the workspace install); Nixpacks or similar (no control over the migrator step and health checks). The decision, with D2 and D3, becomes ADR 0013. It does not contradict ADR 0001.

### D7. `.dockerignore` excludes `**/.env` and `**/.env.*`
The current patterns match only the root. A test build on 2026-12-02 found `apps/web/.env.local` in the `build` stage; it was not in the final `web` image. With a `dev` target that copies the whole context, it would be.

### D8. The `web` build needs no runtime variables
`next build` prerendered the feedback page's Suggestion form, which calls `serverEnv()`. The form now awaits `connection()`, so it renders per request inside its existing `Suspense` boundary and the rest of the page is still prerendered. Added during apply: D7 removes the env file that had been hiding the failure.

Alternative rejected: placeholder variables in the `build` stage, which would bake a wrong site key into the prerendered page and let new build-time reads go unnoticed.

## Risks / Trade-offs

- [Without `--watch`, edits do not reach containers] → the documented command includes it.
- [A new migration is not applied by watch] → documented: restart the stack; `migrate` runs on every start.
- [A variable exported in the developer's shell overrides `.env` in compose] → documented in `.env.example` and troubleshooting.
- [`#` and `$` have meaning in `.env`] → noted at the top of the example; single-quote such values.
- [Running in containers is slower to start than on the host] → dependencies are cached in the `deps` layer.
- [An old `.env` with `localhost` addresses fails inside containers] → see Migration Plan.

## Migration Plan

1. Stop the old stack and host dev servers: `docker compose -f compose.dev.yml --profile queues down` (before pulling the change, or with `docker compose down` after; volumes are kept).
2. Save real keys from the old `.env`, recreate it from `.env.example`, put the keys and any own secrets back (`OWNER_SECRET` must be at least 16 characters).
3. Delete `apps/web/.env.local`.
4. `docker compose up --watch`.

The Owner's `.env` and `.env.local` are untracked and hold real keys: the apply run must not overwrite or delete them without the Owner's say-so. Rollback is reverting the commits; no data or schema changes.
