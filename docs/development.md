# Development

How to run Rediculous Athens on your machine, check your work and follow the project's workflow. For what the parts are and how they connect, see [architecture.md](architecture.md). For deploying, see the [README](../README.md#deployment) and [operations.md](operations.md).

## Prerequisites

- **Node.js 22** or newer (`node -v`).
- **pnpm 9.15** (the version pinned in `package.json`). `corepack enable` installs it for you.
- **Docker** with the Compose plugin, for the local Postgres, Redis and S3 stand-ins and for the integration tests.

## 1. Install

```sh
git clone <repo-url> city-notes && cd city-notes
corepack enable
pnpm install
```

## 2. Start the local services

[`compose.dev.yml`](../compose.dev.yml) runs local stand-ins for the production services:

| Service | Image | Port | What it replaces |
|---|---|---|---|
| `postgres` | `postgis/postgis:17-3.5` (user, password and database all `ra`) | 5432 | The Coolify Postgres + PostGIS resource |
| `redis` | `redis:7.4-alpine` with AOF and `noeviction` | 6379 | The Coolify Redis resource |
| `s3` | `versity/versitygw` serving a local directory (key `ra-s3` / `ra-s3-secret`) | 9000 | Hetzner Object Storage |
| `s3-buckets` | `amazon/aws-cli`, runs once | | Creates the `ra-photos` and `ra-backups` buckets |

```sh
docker compose -f compose.dev.yml up -d
```

Data lives in the named volumes `pgdata`, `redisdata` and `s3data`, so it survives `docker compose down` (add `-v` to wipe it).

### Queue dashboard (optional)

The `queues` service is a read-only [Bull Board](vendor/bull-board/) on the dev Redis, built from the `queues` target of the [`Dockerfile`](../Dockerfile), the same one production runs. It is behind the compose profile `queues`, so the command above does not start it:

```sh
docker compose -f compose.dev.yml --profile queues up -d --build queues
```

Open http://127.0.0.1:3010 and sign in with user `dev`, password `dev-only-queue-dashboard-password` (throwaway values from `compose.dev.yml`). The `analysis` queue lists its jobs by state, each with its stage (the job name), City Note id (`noteId` in the job data), attempts and failure reason. Nothing can be changed from here; retry a City Note from `/owner/review`.

Stop it with `docker compose -f compose.dev.yml --profile queues rm -sf queues`.

## 3. Environment

Every variable is listed, with a comment, in [`.env.example`](../.env.example); its values already match `compose.dev.yml`. Each process validates its own set at startup (`webEnvSchema` and `workerEnvSchema` in [`packages/core/src/env.ts`](../packages/core/src/env.ts)) and exits listing every missing or malformed variable.

The two apps load their environment differently, and neither reads the repo-root `.env` by itself:

- **web** (Next.js) reads env files from its own directory, `apps/web/`.
- **worker** (`tsx watch`) loads no env file at all: its variables must be exported into the shell that starts it.

Set it up like this:

```sh
cp .env.example .env
# edit .env: give ANTHROPIC_API_KEY and JEV_API_KEY a value (see below)
cp .env apps/web/.env.local
```

The root `.env` is what you export for the worker, and what the paid scripts read. Both `.env` and `apps/web/.env.local` are git-ignored. If you change `.env` later, copy it again.

**Which values can stay as they are.** Everything in `.env.example` works locally as written, with two exceptions:

| Variable | Locally | Needs a real account when |
|---|---|---|
| `ANTHROPIC_API_KEY` | Empty in `.env.example`, which the worker rejects. Any placeholder (e.g. `dev-placeholder`) lets it start. | You want Analysis to run: L2 Judgement and the L1 fallback call the Claude API. |
| `JEV_API_KEY` | Same: any placeholder lets the worker start. | You want L1 Triage from Jev (the thejevai.com gateway). |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare's always-pass test keys; keep them. | Production only. |
| `NEXT_PUBLIC_MAP_STYLE_LIGHT`, `NEXT_PUBLIC_MAP_STYLE_DARK` | The public maptoolkit.org styles; keep them. | Never (they are public). |
| `OWNER_SECRET`, `SESSION_KEY`, `REVALIDATE_SECRET`, `IP_HASH_SALT` | The `change-me-…` values are long enough to pass validation. | Production: generate real ones. |

With placeholder model keys the worker runs and takes jobs, but every model call is refused: L1 Triage is recorded as "not checked", and the `judge` stage (L2) retries on its normal schedule for about 30 minutes, then the City Note ends as `failed` in the Owner review queue. Everything else (capture, upload, the wall, the map, the feedback board, the review screens) works without them.

## 4. Migrate and seed the database

Neither app migrates the database in development (the Docker images do it in their entrypoints). Build the bundled migrator in `packages/core` and run it:

```sh
pnpm --filter @ra/core build
DATABASE_URL=postgres://ra:ra@localhost:5432/ra pnpm --filter @ra/core exec node dist/migrate.js
```

It applies every migration in `packages/core/drizzle/` under a Postgres advisory lock, then upserts the District and Neighbourhood polygons from `packages/core/seed/athens/`. Expect:

```
migrate: applied 5 migration(s)
migrate: places seeded (7 districts, 142 neighbourhoods)
```

It is safe to run again (`migrate: up to date`, then the same upsert). Run it again whenever a change adds a migration.

## 5. Run web and worker

In one terminal, the web app on http://localhost:3000:

```sh
pnpm --filter @ra/web dev
```

In a second terminal, the worker, with `.env` exported:

```sh
set -a; . ./.env; set +a
pnpm --filter @ra/worker dev
```

It logs `Rediculous Athens worker started (concurrency 2, health :8081)`.

`pnpm dev` at the root starts both in one terminal; export `.env` first (the line above) so the worker gets its variables.

Check that everything answers:

| Check | Expect |
|---|---|
| `curl -s localhost:3000/api/health` | `{"ok":true,...}` with status 200 |
| `curl -s localhost:8081/health` | the same report from the worker |
| http://localhost:3000/ | redirects to `/el` or `/en`: the public wall and map (empty until City Notes are published) |
| http://localhost:3000/feedback | the feedback board |

## 6. Sign in as the Owner

Open http://localhost:3000/owner/sign-in and enter the value of `OWNER_SECRET` (`change-me-owner-secret` with the example file). You land on the capture screen. From there:

- `/owner/capture`: take or pick a photo; it goes to the on-device outbox, then `POST /api/upload`, then the worker.
- `/owner/review`: City Notes that need review, failed, or have low confidence.
- `/owner/feedback`: moderate Suggestions.

Five wrong secrets in 15 minutes lock sign-in for that IP until the window passes (stored in Redis; `docker compose -f compose.dev.yml restart redis` does not clear it because of AOF, but waiting does).

## Checks

Run these before committing. They are the same commands CI would run.

| Command | What it does | Needs |
|---|---|---|
| `pnpm lint` | ESLint in every package | nothing |
| `pnpm typecheck` | `tsc` in every package (`next typegen` first for web) | nothing |
| `pnpm format:check` | Prettier check (`pnpm format` to fix). Markdown, `docs/` and `openspec/` are ignored | nothing |
| `pnpm test` | Vitest unit tests (`*.test.ts[x]`) | nothing |
| `pnpm test:integration` | Vitest integration tests (`*.int.test.ts`) against throwaway Postgres, Redis and S3 containers started by Testcontainers | Docker running (not the compose stack) |
| `pnpm test:all` | Both projects | Docker |
| `pnpm test:e2e` | `next build`, then Playwright (Pixel 7 profile) against `next start` on port 3400 with the values from `.env.example` | The compose stack running; Playwright's Chromium (`pnpm --filter @ra/web exec playwright install chromium`) |

The e2e global setup migrates the compose database itself; it does not seed the place polygons, so run step 4 once first. The e2e tests write City Notes and Suggestions into the dev database.

## Generated files

Committed files produced by a script. Change the input, then regenerate; don't edit the output by hand. After `gen:tokens`, run `pnpm format`: the generator does not write Prettier's style (it prints `77.50rem`, Prettier writes `77.5rem`), so `pnpm format:check` fails until you do.

| Output | Regenerate with | Input |
|---|---|---|
| `apps/web/app/styles/utopia.css` (fluid type and space tokens, ADR 0010) | `pnpm --filter @ra/web gen:tokens` | `CONFIG` in `apps/web/scripts/gen-utopia.mjs` |
| `apps/web/public/icons/*.png` (PWA icons) | `pnpm --filter @ra/web gen:icons` | The SVG in `apps/web/scripts/gen-icons.mjs` |
| `packages/core/drizzle/*.sql` and `meta/` (migrations) | `pnpm --filter @ra/core db:generate` | `packages/core/src/db/schema.ts` |

For migrations: edit `schema.ts`, run `db:generate`, review the new SQL, then migrate (step 4). Changes drizzle-kit cannot express (views, triggers, extensions) go into a custom migration (`pnpm --filter @ra/core exec drizzle-kit generate --custom --name <name>`); see `docs/vendor/drizzle/`.

## Scripts that cost money

These call the real models with the keys in the repo-root `.env`. Each run spends Jev credits and Anthropic tokens; see the cost figures in [operations.md](operations.md#pipeline-cost-and-disagreement).

| Script | What it does |
|---|---|
| `pnpm --filter @ra/core exec tsx scripts/run-sample.ts <photo-dir> [--json out.json]` | Runs every photo in the folder through `ingest → triage → judge → settle` against the dev stack (needs it running). Each photo becomes a City Note in the dev database, visible in the review queue. Migrates the database first. |
| `pnpm --filter @ra/core exec tsx scripts/record-fixtures.ts <photo-dir>` | Records real Jev, Haiku and Sonnet responses into `packages/core/src/analysis/__fixtures__/` for the adapter contract tests. Needs no database. |

## Database scripts

In [`scripts/db/`](../scripts/db/); they need only Docker (they run `pg_dump`, `psql` and the AWS CLI in containers on the host network).

| Script | Use |
|---|---|
| `scripts/db/backup.sh` | Dump Postgres in Coolify's backup format (`pg_dump --format=custom`) and upload it to the backups bucket. Prints the object key. |
| `scripts/db/restore.sh <object-key>` | Restore such a dump into `TARGET_URL` (an empty or disposable database). |
| `scripts/db/rehearse-restore.sh` | Back up, restore into a scratch database and compare row counts. Defaults target the compose stack, so it runs with no arguments. |

Each script's header lists the variables it needs. The production backup and restore procedure is in [operations.md](operations.md#disaster-recovery).

To open a SQL shell on the dev database: `docker compose -f compose.dev.yml exec postgres psql -U ra ra`.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `Invalid environment:` and a list of variables, at startup | The process did not get its variables. Web: check `apps/web/.env.local` exists. Worker: export `.env` in the same shell (`set -a; . ./.env; set +a`). An empty value (`FOO=`) counts as missing. |
| Worker: `ANTHROPIC_API_KEY: ... ` / `JEV_API_KEY: ...` | They are empty in `.env.example`; set a placeholder or a real key. |
| `/api/health` returns 503 | Postgres or Redis is not reachable. `docker compose -f compose.dev.yml ps`; start the stack. |
| `relation "city_note" does not exist` (or any missing table) | The database is not migrated: run step 4. |
| `port is already allocated` from compose | Something else uses 5432, 6379 or 9000 (often another Postgres). Stop it, or change the host port in a local compose override. |
| The map is grey | The basemap style URL is unreachable (offline, or blocked). The City Note layers still draw. |
| Uploads stay in `uploaded` and never reach `analysing` | The worker is not running, or not connected to the same Redis. The sweep requeues stuck City Notes every 5 minutes once it runs. |
| City Notes end as `failed` (review reason `retries_exhausted:auth` or similar) | Expected with placeholder model keys. With real keys, the worker log shows the failing stage and error. Retry from the review screen. |
| Sign-in says "too many attempts" | Five wrong secrets in 15 minutes. Wait, or delete the `rl:signin:*` keys in Redis. |
| `e2e/outbox.spec.ts` fails waiting for `location-fix` in a full e2e run | Known flaky (seen 2026-12-02: failed once in the full run, then passed 3 of 3 on its own). Re-run it alone: `pnpm --filter @ra/web exec playwright test e2e/outbox.spec.ts`. |
| `pnpm test:integration` hangs at start | Docker is not running, or Testcontainers cannot reach the Docker socket. |

## Workflow

The full rules are in [`CLAUDE.md`](../CLAUDE.md); this is the short version.

- **OpenSpec.** Every new or changed behaviour starts as a change under `openspec/changes/`: shape it (`openspec-explore`, `openspec-propose`), build it (`openspec-apply-change`), check it (`openspec-verify-change`), then archive it (`openspec-archive-change`), which folds its delta specs into `openspec/specs/`. A decision that outlives one change gets an ADR in `docs/adr/`; a new domain term goes in [`GLOSSARY.md`](../GLOSSARY.md).
- **graphify.** `graphify-out/` holds a knowledge graph of the repo. Start a codebase question with `graphify query "<question>"`, then read files only where it points. After changing code, run `graphify update .` and commit the updated graph.
- **`@feature` tags.** Every code file carries one comment line per feature it serves, for example `// @feature City Note Capture (city-note-capture)`: a Title Case feature name and the OpenSpec capability folder. Find all code for a feature with `grep -rn "@feature City Note Capture" .`. Reuse existing names (grep first). JSON and generated files are exempt.
- **Git.** Commit directly to `main`, no pull requests unless asked. Every `openspec-apply-change` runs in its own worktree (`git worktree add ../city-notes-<change> -b <change> main`), merged back locally and removed afterwards. Other sessions may share the dev compose stack: verify with a separate compose project (`docker compose -p <name>`) instead of stopping theirs.
- **Vendored docs.** Library and service docs written for LLMs live in `docs/vendor/<tool>/` (index in `CLAUDE.md`); read them before relying on memory.
- **Terms.** Use the [glossary](../GLOSSARY.md) terms (City Note, Remark, Triage, Judgement, Override, ...). The product name is spelled "Rediculous Athens" on purpose.
