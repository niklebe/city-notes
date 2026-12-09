# @city-notes/worker

The Analysis worker of city-notes. It takes stage jobs from the BullMQ `analysis` queue in Redis and runs each City Note through `ingest → triage → judge → settle`, writing every result to Postgres. From a second queue, `geocode`, it looks up each City Note's street address. It has no public port; a small HTTP server answers health checks only.

The worker itself is thin: [`src/main.ts`](src/main.ts) validates the environment, builds the database pool, storage, model adapters, geocoder and revalidation client from [`@city-notes/core`](../../packages/core/README.md), starts the two BullMQ workers, schedules the sweep and starts the health server. The stages are in `packages/core`. How the stages fit the whole path of a City Note: [docs/architecture.md](../../docs/architecture.md#the-path-of-a-city-note).

## Analysis stages

| Stage | Layer | Code in `packages/core/src/` |
|---|---|---|
| `ingest` | L0 checks: WebP variants, analysis JPEG, phash, quality flags, places, near-duplicates | `pipeline/ingest.ts`, `pipeline/image.ts` |
| `triage` | L1 Jev Triage, Haiku fallback | `pipeline/triage.ts`, `analysis/jev.ts`, `analysis/fallback.ts`, `analysis/anthropic.ts` |
| `judge` | L2 Sonnet Judgement under the daily cap | `pipeline/judge.ts`, `analysis/anthropic.ts`, `analysis/prompts.ts` |
| `settle` | L3 agreement: publish or send to review, then revalidate | `pipeline/settle.ts` |
| `sweep` | Every 5 minutes: requeue City Notes stuck without a live job, and queue missing address lookups | `pipeline/flow.ts`, `geocoding.ts` |

The job runner, retry schedule and sweep are in `pipeline/flow.ts`; queue names and job ids in `queues.ts`.

## Address lookups

The `geocode` queue is separate from Analysis and never changes a City Note's Status ([ADR 0016](../../docs/adr/0016-street-addresses-from-public-nominatim.md)). The upload and pin-move routes queue a lookup; the job (`geocoding.ts`) asks the geocoder (`geocoder.ts`) in the city's local language, and in English when needed, stores the street, house number and postcode unless the pin has moved meanwhile, places the City Note again and drops the cached pages. It runs one job at a time, at most one per 2.5 s across workers, tries three times with exponential backoff from 60 s, and rests for 15 minutes on HTTP 429. Anything still missing is queued again by the sweep: at most 20 a run, none tried in the last 6 hours.

## Health check

`GET http://<host>:8081/health` (port from `HEALTH_PORT`) answers 200 with `{"ok":true,"redis":true,"postgres":true}` when Redis answers PING and Postgres answers `SELECT 1`, otherwise 503. Every other path is 404. The Docker image's `HEALTHCHECK` calls it; Coolify uses that to decide whether the container is healthy. Code: [`src/health.ts`](src/health.ts) and `packages/core/src/health.ts`.

## Configuration

Validated at startup against `workerEnvSchema` in [`packages/core/src/env.ts`](../../packages/core/src/env.ts); the process exits listing every missing or malformed variable. Values for local development are in [`.env.example`](../../.env.example); what each production value is and how to rotate it: [docs/operations.md](../../docs/operations.md#secrets).

| Variable | Required | Default |
|---|---|---|
| `CITY` | yes: the City Entry to serve | |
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
| `GEOCODER_URL` | no: the Nominatim server for street addresses | `https://nominatim.openstreetmap.org` |
| `GEOCODER_USER_AGENT` | no: how the worker identifies itself there | `city-notes/1.0` |
| `HEALTH_PORT` | no | `8081` |
| `NODE_ENV` | no | `development` |

The worker loads no env file. Locally, compose passes the variables to the `worker` service from the root `.env` ([docs/development.md](../../docs/development.md#3-environment)).

## Commands

Run from the repo root. To run the worker, start the whole stack: `docker compose up --watch`. Its `worker` service validates the environment, then runs `tsx watch src/main.ts`, which restarts on changes; its log is `docker compose logs -f worker`.

| Command | What it does |
|---|---|
| `pnpm --filter @city-notes/worker dev` | `tsx watch src/main.ts` (what the compose service runs; it needs the variables in its environment) |
| `pnpm --filter @city-notes/worker build` | `tsup`: bundles `src/` and the workspace `@city-notes/core` into `dist/main.js`; npm dependencies stay external |
| `pnpm --filter @city-notes/worker start` | `node dist/main.js` |
| `pnpm --filter @city-notes/worker typecheck` / `lint` | `tsc` / ESLint |

On SIGTERM or SIGINT it stops the health server, lets active jobs finish, then closes the queues, the pool and Redis.

The worker does not migrate the database; locally the stack's `migrate` service does it before the worker starts ([docs/development.md](../../docs/development.md#database-migrations)). In production the image's entrypoint runs the migrator before starting `dist/main.js`.

## Dependencies

- **Postgres** (City Notes, Triage and Judgement rows, places), **Redis** (the two queues, the daily L2 counter) and the **photos bucket** (reads originals, writes variants and the analysis JPEG).
- **Jev** through the thejevai.com gateway, and the **Claude API** for Haiku and Sonnet.
- **Nominatim** (`GEOCODER_URL`) for street addresses; Analysis does not depend on it.
- **web**, for cache revalidation after `settle`. If web cannot be reached, the City Note's new status is already saved; the job logs a failure, its retry finds the City Note settled and stops, and the cached pages catch up when they expire a few minutes later.

The production image is the `worker` target of the root [`Dockerfile`](../../Dockerfile), which GitHub Actions builds and publishes to GHCR (ADR 0022), with `pnpm deploy --prod` so it carries only production dependencies; the same file's `dev` target is what the local stack runs.
