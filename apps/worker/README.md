# @ra/worker

The Analysis worker of Rediculous Athens. It takes stage jobs from the BullMQ `analysis` queue in Redis and runs each City Note through `ingest → triage → judge → settle`, writing every result to Postgres. It has no public port; a small HTTP server answers health checks only.

The worker itself is thin: [`src/main.ts`](src/main.ts) validates the environment, builds the database pool, storage, model adapters and revalidation client from [`@ra/core`](../../packages/core/README.md), starts the BullMQ worker, schedules the sweep and starts the health server. The stages are in `packages/core`. How the stages fit the whole path of a City Note: [docs/architecture.md](../../docs/architecture.md#the-path-of-a-city-note).

## Analysis stages

| Stage | Layer | Code in `packages/core/src/` |
|---|---|---|
| `ingest` | L0 checks: WebP variants, analysis JPEG, phash, quality flags, Neighbourhood, near-duplicates | `pipeline/ingest.ts`, `pipeline/image.ts` |
| `triage` | L1 Jev Triage, Haiku fallback | `pipeline/triage.ts`, `analysis/jev.ts`, `analysis/fallback.ts`, `analysis/anthropic.ts` |
| `judge` | L2 Sonnet Judgement under the daily cap | `pipeline/judge.ts`, `analysis/anthropic.ts`, `analysis/prompts.ts` |
| `settle` | L3 agreement: publish or send to review, then revalidate | `pipeline/settle.ts` |
| `sweep` | Every 5 minutes: requeue City Notes stuck without a live job | `pipeline/flow.ts` |

The job runner, retry schedule and sweep are in `pipeline/flow.ts`; queue names and job ids in `queues.ts`.

## Health check

`GET http://<host>:8081/health` (port from `HEALTH_PORT`) answers 200 with `{"ok":true,"redis":true,"postgres":true}` when Redis answers PING and Postgres answers `SELECT 1`, otherwise 503. Every other path is 404. The Docker image's `HEALTHCHECK` calls it; Coolify uses that to decide whether the container is healthy. Code: [`src/health.ts`](src/health.ts) and `packages/core/src/health.ts`.

## Configuration

Validated at startup against `workerEnvSchema` in [`packages/core/src/env.ts`](../../packages/core/src/env.ts); the process exits listing every missing or malformed variable. Values for local development are in [`.env.example`](../../.env.example); what each production value is and how to rotate it: [docs/operations.md](../../docs/operations.md#secrets).

| Variable | Required | Default |
|---|---|---|
| `DATABASE_URL`, `REDIS_URL` | yes | |
| `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_PHOTOS` | yes | |
| `S3_FORCE_PATH_STYLE` | no | `false` (set `true` for the local S3 gateway) |
| `REVALIDATE_SECRET` | yes, ≥ 32 characters, same value as web | |
| `WEB_INTERNAL_URL` | yes: where the worker reaches web's `/api/internal/revalidate` | |
| `ANTHROPIC_API_KEY` | yes (L2 and the L1 fallback) | |
| `JEV_API_KEY` | yes (L1) | |
| `JEV_BASE_URL` | no | `https://thejevai.com/v1/systemone` |
| `L1_MODEL` | no | `typesafe/jev-1.14` |
| `L1_FALLBACK_MODEL` | no | `claude-haiku-5-5` |
| `L2_MODEL` | no | `claude-sonnet-5-5` |
| `L1_HIGH_CONFIDENCE`, `L1_LOW_CONFIDENCE` | no | `0.85`, `0.6` |
| `L2_DAILY_CAP` | no: Sonnet calls per UTC day | `200` |
| `WORKER_CONCURRENCY` | no: jobs processed in parallel | `2` |
| `HEALTH_PORT` | no | `8081` |
| `NODE_ENV` | no | `development` |

The worker loads no env file. Locally, compose passes the variables to the `worker` service from the root `.env` ([docs/development.md](../../docs/development.md#3-environment)).

## Commands

Run from the repo root. To run the worker, start the whole stack: `docker compose up --watch`. Its `worker` service validates the environment, then runs `tsx watch src/main.ts`, which restarts on changes; its log is `docker compose logs -f worker`.

| Command | What it does |
|---|---|
| `pnpm --filter @ra/worker dev` | `tsx watch src/main.ts` (what the compose service runs; it needs the variables in its environment) |
| `pnpm --filter @ra/worker build` | `tsup`: bundles `src/` and the workspace `@ra/core` into `dist/main.js`; npm dependencies stay external |
| `pnpm --filter @ra/worker start` | `node dist/main.js` |
| `pnpm --filter @ra/worker typecheck` / `lint` | `tsc` / ESLint |

On SIGTERM or SIGINT it stops the health server, lets active jobs finish, then closes the queue, the pool and Redis.

The worker does not migrate the database; locally the stack's `migrate` service does it before the worker starts ([docs/development.md](../../docs/development.md#database-migrations)). In production the image's entrypoint runs the migrator before starting `dist/main.js`.

## Dependencies

- **Postgres** (City Notes, Triage and Judgement rows, places), **Redis** (the queue, the daily L2 counter) and the **photos bucket** (reads originals, writes variants and the analysis JPEG).
- **Jev** through the thejevai.com gateway, and the **Claude API** for Haiku and Sonnet.
- **web**, for cache revalidation after `settle`. If web cannot be reached, the City Note's new status is already saved; the job logs a failure, its retry finds the City Note settled and stops, and the cached pages catch up when they expire a few minutes later.

The production image is the `worker` target of the root [`Dockerfile`](../../Dockerfile), which Coolify builds, with `pnpm deploy --prod` so it carries only production dependencies; the same file's `dev` target is what the local stack runs.
