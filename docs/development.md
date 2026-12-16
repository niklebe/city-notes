# Development

How to run city-notes on your machine, check your work and follow the project's workflow. For what the parts are and how they connect, see [architecture.md](architecture.md). For deploying, see the [README](../README.md#deployment) and [operations.md](operations.md).

## Prerequisites

- **Docker** with the Compose plugin (developed with Compose 5.1). This is all that running the app needs.
- **Node.js 22** or newer (`node -v`) and **pnpm 9.15** (the version pinned in `package.json`; `corepack enable` installs it), for lint, type checks, tests and generators on your machine.

## 1. Start

```sh
git clone <repo-url> city-notes && cd city-notes
cp .env.example .env
docker compose up --watch
```

That is the whole system. `pnpm dev` runs the same command. The first start builds the images and takes a few minutes; later starts reuse the cached dependencies. `.env.example` works unchanged; see [Environment](#3-environment) for when to edit it.

Check that everything answers:

| Check | Expect |
|---|---|
| `curl -s localhost:3000/api/health` | `{"ok":true,...}` with status 200 |
| `curl -s localhost:8081/health` | the same report from the worker |
| http://localhost:3000/ | redirects to a Site Language (`/el` or `/en` for `athens`): the public wall and map (empty until City Notes are published) |
| http://localhost:3000/feedback | the feedback board |
| http://127.0.0.1:3010 | the queue dashboard, user `dev`, password `dev-only-queue-dashboard-password` |

## 2. The local stack

[`compose.yaml`](../compose.yaml) defines it ([ADR 0013](adr/0013-compose-dev-stack-with-one-env-file.md)):

| Service | What it is | Published on | In production |
|---|---|---|---|
| `postgres` | `postgis/postgis:17-3.5` | 127.0.0.1:5432 | The Coolify Postgres + PostGIS resource |
| `redis` | `redis:7.4-alpine` with AOF and `noeviction` | 127.0.0.1:6379 | The Coolify Redis resource |
| `s3` | `versity/versitygw` serving a local directory | 127.0.0.1:9000 | Hetzner Object Storage |
| `s3-buckets` | `amazon/aws-cli`, runs once: creates `city-notes-photos` and `city-notes-backups` | | Created by hand |
| `migrate` | Runs once on every start: migrations, then the city's Site Languages, Category names and place polygons | | The image entrypoints |
| `web` | `next dev` from the `dev` target of the [`Dockerfile`](../Dockerfile) | port 3000 | The `web` image |
| `worker` | `tsx watch` from the same target | 127.0.0.1:8081 (health) | The `worker` image |
| `queues` | The read-only queue dashboard, the same image production runs | 127.0.0.1:3010 | The `queues` image |

`web` and `worker` start only after `migrate` and `s3-buckets` have succeeded. Data lives in the named volumes `pgdata`, `redisdata` and `s3data`.

### Everyday commands

| Command | What it does |
|---|---|
| `docker compose up --watch` | Start (or bring up to date) everything and follow the logs; edits reach the containers |
| `docker compose up -d` | Start in the background, running the code as it is now |
| `docker compose watch --no-up` | Add watching to a stack started with `up -d` |
| `docker compose logs -f web worker` | Follow the logs of some services |
| `docker compose restart worker` | Restart one service (this does not re-read `.env`) |
| `docker compose ps -a` | State and health of every service |
| `docker compose down` | Stop and remove the containers; data is kept |
| `docker compose down -v` | The same, and wipe the database, queue and photos |

### How edits reach the containers

With `--watch`, files under `apps/web`, `apps/worker` and `packages/core` are copied into the running containers: `next dev` hot-reloads and `tsx watch` restarts the worker. A change to `pnpm-lock.yaml` or one of the `package.json` files rebuilds the affected images. Every `up` rebuilds from the working tree, so edits made while the stack was down are included. Changes to `.env`, `compose.yaml` or the `Dockerfile` need the start command again.

The containers do not write into your checkout, and they do not use your `node_modules`.

### Database migrations

`migrate` runs on every start and applies what is pending:

```
migrate: applied 5 migration(s)
migrate: athens (el, en)
migrate: places seeded (66 municipalities, 124 districts, 53 quarters, 143 neighbourhoods)
```

Watching does not run it again. After adding a migration (see [Generated files](#generated-files)), start the stack again, or apply it to the running stack with:

```sh
docker compose up migrate
```

If a migration fails, `web` and `worker` do not start; the error is in the output and in `docker compose logs migrate`.

### Queue dashboard

http://127.0.0.1:3010 is a read-only [Bull Board](vendor/bull-board/) on the local Redis ([ADR 0012](adr/0012-read-only-queue-dashboard-behind-basic-auth.md)). The `analysis` queue lists its jobs by state, each with its stage (the job name), City Note id (`noteId` in the job data), attempts and failure reason. The `geocode` queue holds the address lookups still to run; finished and failed ones are removed, and Postgres says which City Notes still lack one. Nothing can be changed from here; retry a City Note from `/owner/review`.

### A second stack

Compose names every artifact after the project (`name: city-notes` in `compose.yaml`): containers `city-notes-<service>-1`, network `city-notes_default`, volumes `city-notes_pgdata`, `city-notes_redisdata`, `city-notes_s3data`. Another session or branch can run its own stack with its own data: give it a project name and free ports.

```sh
export DEV_WEB_PORT=3100 DEV_POSTGRES_PORT=5532 DEV_REDIS_PORT=6479 \
  DEV_S3_PORT=9100 DEV_WORKER_PORT=8181 DEV_QUEUES_PORT=3110
docker compose -p city-notes-second up --watch
# later: docker compose -p city-notes-second down -v
```

The same exports point the end-to-end tests and `run-sample.ts` at it. A worktree has its own `.env` to create, and still needs `-p`: `compose.yaml` fixes the project name, whatever the directory is called.

## 3. Environment

The repo-root `.env` is the only env file. `CITY` picks the City Entry to serve and is required; a database belongs to the first city it was prepared for, so to try another one use [a second stack](#a-second-stack) or start fresh. Every variable is listed, with a comment, in [`.env.example`](../.env.example). `compose.yaml` passes each service only the variables it uses, as Coolify does per app in production. Each process validates its own set at startup (`webEnvSchema` and `workerEnvSchema` in [`packages/core/src/env.ts`](../packages/core/src/env.ts)) and exits listing every missing or malformed variable. After editing `.env`, run the start command again.

Adding a variable means three places: the schema, the service in `compose.yaml`, and `.env.example`. [`compose.test.ts`](../packages/core/src/testing/compose.test.ts) fails when the web app or worker is not passed a variable of its schema. Add it to the [secrets table](operations.md#secrets) too.

Service addresses in `.env` are compose network names (`postgres`, `redis`, `s3`, `web`). The end-to-end tests and `run-sample.ts` run on your machine and translate them to `127.0.0.1` and the `DEV_*_PORT` ports ([`env-file.ts`](../packages/core/src/testing/env-file.ts)).

**Address lookups.** With the example file the worker asks the public Nominatim server for the address of every City Note you upload, under its [usage policy](https://operations.osmfoundation.org/policies/nominatim/): your test coordinates are sent there. To keep your machine from calling it, set `GEOCODER_URL` in `.env` to a Nominatim of your own, or to a closed port such as `http://127.0.0.1:9`; lookups then fail and are retried later, and nothing else changes. No automated test calls the service: unit tests use recorded answers (`packages/core/src/__fixtures__/nominatim/`), integration tests a fake, and the end-to-end seeds mark their City Notes as looked up.

**Which values can stay as they are.** Everything works locally as written. Replace these when you need what they unlock:

| Variable | Locally | Needs a real account when |
|---|---|---|
| `ANTHROPIC_API_KEY` | `dev-placeholder`: the worker starts, every call is refused. | You want Analysis to run: L2 Judgement and the L1 fallback call the Claude API. |
| `JEV_API_KEY` | `dev-placeholder`, the same. | You want L1 Triage from Jev (the thejevai.com gateway). |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare's always-pass test keys; keep them. | Production only. |
| `NEXT_PUBLIC_MAP_STYLE_LIGHT`, `NEXT_PUBLIC_MAP_STYLE_DARK` | The public maptoolkit.org styles; keep them. | Never (they are public). |
| `PLACE_SEARCH_URL` | komoot's public Photon: the Owner's capture and review pin maps send what is typed in the search box (and the map view) to it from your browser. | Never. Set it empty to turn the search off, or to your own Photon. |
| `BETTER_AUTH_SECRET`, `OWNER_PASSWORD`, `REVALIDATE_SECRET`, `IP_HASH_SALT`, `BULL_BOARD_PASSWORD` | Throwaway values long enough to pass validation. | Production: generate real ones. |
| `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_PURGE_TOKEN` | Empty: Hide, Blur and Change photo work and log once that edge copies were not purged. | Production, behind Cloudflare ([DEPLOYMENT.md](../DEPLOYMENT.md#3-cloudflare)). |

With placeholder model keys the worker runs and takes jobs, but every model call is refused: L1 Triage is recorded as "not checked", and the `judge` stage (L2) retries on its normal schedule for about 30 minutes, then the City Note ends as `failed` in the Owner review queue. Everything else (capture, upload, the wall, the map, the feedback board, the review screens) works without them.

## 4. Sign in as the Owner

Open http://localhost:3000/owner/sign-in and enter `OWNER_EMAIL` and `OWNER_PASSWORD` from `.env` (`owner@example.com` and `dev-only-owner-password` with the example file). The `migrate` service creates the account on every start and updates it when either value changes, which signs out every browser. You land on the capture screen. Owner pages are in the Site Language of their address (`/el/owner/…`, `/en/owner/…` for `athens`); an address without one, like those here, redirects by the language switch's last choice or the browser. From there:

- `/owner`: the dashboard.
- `/owner/capture`: take or pick a photo; it goes to the on-device outbox, then `POST /api/upload`, then the worker.
- `/owner/review`: City Notes that need review, failed, or have low confidence.
- `/owner/feedback`: moderate Suggestions.

Sign-in works only from the origin in `SITE_URL` (so not from `127.0.0.1` or a LAN address unless you change it). Each client gets 5 attempts in 15 minutes, successful ones included; the count is in Postgres, so restarting the stack does not clear it.

## Checks

Run these on your machine, after `pnpm install`. CI runs no tests; it only builds images.

| Command | What it does | Needs |
|---|---|---|
| `pnpm lint` | ESLint in every package | nothing |
| `pnpm typecheck` | `tsc` in every package (`next typegen` first for web); builds for `athens` unless `CITY` is set | nothing |
| `pnpm format:check` | Prettier check (`pnpm format` to fix). Markdown, `docs/` and `openspec/` are ignored | nothing |
| `pnpm test` | The test budget check, then Vitest unit tests (`*.test.ts[x]`) | nothing |
| `pnpm test:budget` | Counts the tests of all three groups and fails over a cap | nothing |
| `pnpm test:integration` | Vitest integration tests (`*.int.test.ts`) against throwaway Postgres, Redis and S3 containers started by Testcontainers | Docker running (not the compose stack) |
| `pnpm test:all` | Both projects | Docker |
| `pnpm test:e2e` | `next build`, then Playwright (Pixel 7 profile) against `next start` on port 3400 with the values from `.env.example` | The compose stack running; Playwright's Chromium (`pnpm --filter @city-notes/web exec playwright install chromium`) |

**Test budget.** The suite never exceeds 100 tests: unit 44, integration 44, e2e 12, counting every `it.each` row. A test is added only for data loss, exposed private data or an auth bypass, unbounded paid API calls, or a broken main journey; the full rules are under "Testing" in [`CLAUDE.md`](../CLAUDE.md).

**What to run when.** While working, only the affected files (`pnpm run test <file>`). Before a commit, `pnpm lint`, `pnpm typecheck` and `pnpm run test`, plus the integration or e2e files the change touches. Before `git push origin staging:main`, everything. Use 2 workers at most: `--maxWorkers=2` (Vitest; with `pnpm run test`, not `pnpm test`) and `--workers=2` (Playwright).

The e2e server runs on your machine and uses the stack's Postgres, S3 and Redis. It uses Redis database 1, so the stack's `worker` does not take the jobs the tests drive. The tests write City Notes and Suggestions into the local database, where the worker's sweep may later pick up City Notes they leave unfinished.

## Design review capture

The `/design-propose` skill (`.claude/skills/design-propose/`) runs this for you; run it by hand to get the evidence without a design. It renders every public and Owner screen at 320, 390, 768 and 1440 px, light and dark, in each Site Language, over seeded content, and writes to `design-review/<date>/` (git-ignored): one screenshot and one measurement file per shot, and `measurements.json` with a summary (sideways scrolling, tap targets under 24 px, axe-core violations, console errors and failed requests, repeated page loads). It asserts nothing and is not part of the test budget.

It needs a stack of its own, services only: the web server runs on your machine as in e2e (port 3400), so no worker runs and nothing calls a model or the address lookup. No `.env` is needed.

```sh
export DEV_POSTGRES_PORT=5632 DEV_REDIS_PORT=6579 DEV_S3_PORT=9200 \
  DEV_WEB_PORT=3410 DEV_WORKER_PORT=8281 DEV_QUEUES_PORT=3210
docker compose --env-file .env.example -p city-notes-review up -d --wait postgres redis s3 s3-buckets
pnpm review:capture                       # next build, then every screen (about 15 to 20 minutes)
REVIEW_SCREENS=wall,details pnpm review:capture   # only those screens
docker compose -p city-notes-review down -v       # removes its containers, network and volumes
```

- The capture refuses to start without the `DEV_*_PORT` exports, so it never seeds or reads the dev database.
- To skip the build when only the capture changed: `pnpm --filter @city-notes/web exec playwright test -c playwright.review.config.ts` (with `CITY=athens` and the exports).
- `REVIEW_SCREENS` takes the screen ids in [`apps/web/review/b-screens.capture.ts`](../apps/web/review/b-screens.capture.ts) and [`a-empty.capture.ts`](../apps/web/review/a-empty.capture.ts). `REVIEW_OUT=<dir>` writes somewhere else.
- `REVIEW_WIDTHS=390,1440`, `REVIEW_THEMES=light` and `REVIEW_LANGS=en` narrow the shots (each left out means all), so one screen at one width takes under a minute.
- **`REVIEW_DESIGN=1`** also writes every shot as editable layers for FigCraft: `design/<screen>.json` (REST API file JSON, a frame per shot, the CSS tokens as variables) and `design/images/`, from [`apps/web/review/design-export.ts`](../apps/web/review/design-export.ts). Open it in FigCraft, or `file.import` it into a mockup (`design/<change>.figcraft`, git-ignored). Layer names carry the CSS module and class they come from (`.plate@components/ui/sign`), read from the build in `apps/web/.next`.
- **`REVIEW_PHOTOS=<dir>`** uses your own JPEG, PNG or WebP photos instead of synthetic ones, so the wall can be judged as a photo wall. They are re-encoded without EXIF (no GPS, no camera data) into the review stack's bucket only, and are gone after `down -v`. The screenshots in `design-review/` show them, and a review run by Claude sends those screenshots to the model.
- The map is drawn with the real maptoolkit.org basemap, so the capture needs the network.
- Nothing is cleaned up on the host except the seeded rows; delete old `design-review/<date>/` folders yourself.

## Generated files

Committed files produced by a script. Change the input, then regenerate; don't edit the output by hand. After `gen:tokens`, run `pnpm format`: the generator does not write Prettier's style (it prints `77.50rem`, Prettier writes `77.5rem`), so `pnpm format:check` fails until you do.

| Output | Regenerate with | Input |
|---|---|---|
| `apps/web/app/styles/utopia.css` (fluid type and space tokens, ADR 0010) | `pnpm --filter @city-notes/web gen:tokens` | `CONFIG` in `apps/web/scripts/gen-utopia.mjs` |
| `apps/web/public/icons/*.png` (PWA icons) | `pnpm --filter @city-notes/web gen:icons` | The SVG in `apps/web/scripts/gen-icons.mjs` |
| `packages/core/drizzle/*.sql` and `meta/` (migrations) | `pnpm --filter @city-notes/core db:generate` | `packages/core/src/db/schema.ts` |
| `cities/athens/source/*.geojson` (boundary downloads) | `cities/athens/fetch-places.sh` (needs `curl`, `unzip`, `ogr2ogr`, `python3`) | The City of Athens GeoServer and ELSTAT's 2021 boundary files |
| `cities/athens/places/*.geojson` (the place files the seed reads) | `pnpm --filter @city-notes/core exec tsx ../../cities/athens/convert-places.ts` (needs Docker) | `cities/athens/source/` |

For migrations: edit `schema.ts`, run `db:generate`, review the new SQL, then [apply it](#database-migrations). Changes drizzle-kit cannot express (views, triggers, extensions) go into a custom migration (`pnpm --filter @city-notes/core exec drizzle-kit generate --custom --name <name>`); see `docs/vendor/drizzle/`.

## Scripts that cost money

These run on your machine and call the real models with the keys in the repo-root `.env`. Each run spends Jev credits and Anthropic tokens; see the cost figures in [operations.md](operations.md#pipeline-cost-and-disagreement).

| Script | What it does |
|---|---|
| `pnpm --filter @city-notes/core exec tsx scripts/run-sample.ts <photo-dir> [--json out.json]` | Runs every photo in the folder through `ingest → triage → judge → settle` against the compose stack (needs it running). Each photo becomes a City Note in the local database, visible in the review queue. Migrates the database first. |
| `pnpm --filter @city-notes/core exec tsx scripts/record-fixtures.ts <photo-dir>` | Records real Jev, Haiku and Sonnet responses into `packages/core/src/analysis/__fixtures__/` for the adapter contract tests. Needs no database. |
| `pnpm eval:export` | Builds an [Evaluation Set](#evaluating-the-analysis) from the City Notes in a database. Free: it only reads. |
| `pnpm eval:run` | Runs the Evaluation Set through L1 and L2 and writes a report. Costs money, within `--max-usd` (default 1). |

### Evaluating the Analysis

An Evaluation Set measures how well the Analysis picks the Category and the Attributes, so a change to a prompt, a model or the Taxonomy can be judged before it ships. It lives in `eval-sets/<city>/` (git-ignored: it holds the City Notes' photos) and is never part of `pnpm test` or CI.

1. **Export.** `pnpm eval:export` reads the published, not Hidden City Notes of the database in the root `.env` (the local stack) and writes their analysis photos to `photos/` and one entry each to `labels.yaml`. To read another database or bucket, pass `--database-url` and the `--s3-endpoint`, `--s3-bucket`, `--s3-access-key-id`, `--s3-secret-access-key` and `--s3-region` flags ([production data](operations.md#evaluating-the-analysis-on-production-data)). `--dir` moves the folder, `--city` picks the City.
2. **Check Cases.** An entry's `category` and `attributes` are what the Analysis is expected to say. They start as the Owner's Overrides where there are any, and as the stored Analysis otherwise. A Case is `checked: true` when the Owner overrode something. Edit `category` and `attributes` by hand where the Analysis was wrong and set `checked: true`; only checked Cases give accuracy, the others only show drift from the stored Analysis. An Attribute left out of `attributes` is not scored. A later export adds new City Notes and leaves every existing entry as it is.
3. **Add photos by hand.** Put any photo in `photos/` and add an entry with `source: hand`, `photo: photos/<name>.jpg`, `id`, `category` (and optionally `attributes` and `remark`). Hand-added Cases count as checked. The run prepares them as the worker does and keeps the result next to the original.
4. **Run.** `pnpm eval:run` prints the calls it needs and an estimate, refuses to start when the estimate is over `--max-usd`, and stops calling once the cost spent reaches it (the Cases it did not run are listed). A run costs about $0.01 to $0.02 per Case with Jev and Sonnet. It writes `runs/<timestamp>/report.md` and `results.json`. `--l1 haiku`, `--l1-model` and `--l2-model` try other models.
5. **Compare.** Every answer is kept in `answers/`, keyed by photo, model, prompt version and Taxonomy version, so a second run with nothing changed costs nothing, and after a prompt change only the layer whose prompt changed is called again. `pnpm eval:run --compare <run folder name>` adds the change in each figure and lists every Case that was fixed, broken or changed.

## Database scripts

In [`scripts/db/`](../scripts/db/); they need only Docker (they run `pg_dump`, `psql` and the AWS CLI in containers on the host network). They take host addresses such as `localhost:5432`: do not feed them the root `.env`, whose compose network names do not resolve there.

| Script | Use |
|---|---|
| `scripts/db/backup.sh` | Dump Postgres in Coolify's backup format (`pg_dump --format=custom`) and upload it to the backups bucket. Prints the object key. |
| `scripts/db/restore.sh <object-key>` | Restore such a dump into `TARGET_URL` (an empty or disposable database). |
| `scripts/db/rehearse-restore.sh` | Back up, restore into a scratch database and compare row counts. Defaults target the compose stack on its default ports, so it runs with no arguments. |

Each script's header lists the variables it needs. The production backup and restore procedure is in [operations.md](operations.md#disaster-recovery).

To open a SQL shell on the local database: `docker compose exec postgres psql -U city_notes city_notes`.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `required variable DATABASE_URL is missing a value: copy .env.example to .env` | There is no `.env`: create it. |
| `Invalid environment:` and a list of variables, and `web` or `worker` exits | Those variables are missing or malformed in `.env`. An empty value (`FOO=`) counts as missing. Fix them and start again. |
| A change in `.env` seems ignored | A variable exported in your shell overrides the file (`env \| grep <NAME>`), or the service was only restarted: run the start command again. |
| `ENOTFOUND` or `ECONNREFUSED` for the database, Redis or S3 in a container | An `.env` from before `compose.yaml`, with `localhost` addresses: see [Coming from an older checkout](#coming-from-an-older-checkout). |
| Edits do not show | The stack was started without `--watch`. |
| `web` and `worker` never start | `migrate` or `s3-buckets` failed: `docker compose logs migrate s3-buckets`. |
| `/api/health` returns 503 | Postgres or Redis is not reachable: `docker compose ps -a`. |
| `relation "city_note" does not exist` (or any missing table or column) | A migration is not applied yet: `docker compose up migrate`. |
| `port is already allocated` | Something else uses the port (another Postgres, or a second stack). Change the `DEV_*_PORT` in `.env`; with `DEV_WEB_PORT`, change `SITE_URL` too. |
| Postgres rejects the password after changing `POSTGRES_*` | Postgres applies them only to an empty volume: `docker compose down -v` (wipes local data). |
| A page keeps reloading in `next dev` (`HMR hash mismatch`) | A restored Turbopack dev cache, a Next 16.4 bug. The cache is off in [`next.config.ts`](../apps/web/next.config.ts), so the first page after a restart compiles from scratch. With a checkout that still has it on, delete `apps/web/.next`. |
| The map is grey | The basemap style URL is unreachable (offline, or blocked). The City Note layers still draw. |
| Uploads stay in `uploaded` and never reach `analysing` | The worker is not running: `docker compose logs worker`. The sweep requeues stuck City Notes every 5 minutes once it runs. |
| City Notes end as `failed` (review reason `retries_exhausted:auth` or similar) | Expected with placeholder model keys. With real keys, the worker log shows the failing stage and error. Retry from the review screen. |
| Sign-in says "too many attempts" | Five attempts in 15 minutes. Wait, or clear the counters: `docker compose exec postgres psql -U city_notes -d city_notes -c 'delete from rate_limit;'`. |
| Sign-in says "Sign-in failed" with the right password | The page's origin is not `SITE_URL`. Open the site at that address, or change `SITE_URL` and restart. |
| One or two e2e tests time out in a full run, and pass when run again | Known flaky under load (seen 2026-12-02 in `outbox`, `capture`, `feedback` and `public` specs, before the suite was cut). Re-run, or run the spec alone: `pnpm --filter @city-notes/web exec playwright test e2e/outbox.spec.ts`. |
| `pnpm test:integration` hangs at start | Docker is not running, or Testcontainers cannot reach the Docker socket. |

## Add a city or a language

One deployment serves one City Entry of [`cities.config.ts`](../cities.config.ts) ([ADR 0018](adr/0018-one-city-per-deployment-from-a-committed-configuration.md)). [`city.ts`](../packages/core/src/city.ts) holds the schema; a build or start with a missing or wrong value fails naming it.

### A city

1. **Add an entry** under `cities`, keyed by a short id (it becomes `CITY`). Copy the `athens` entry and change every value:

   | Field | What it is |
   |---|---|
   | `siteName`, `shortName` | The site's name in each Site Language (the installed app uses the default language's), and the installed app's short name |
   | `languages`, `defaultLanguage` | The Site Languages, in the order the switch lists them, and the one missing text falls back to |
   | `localLanguage` | The language of street signs: addresses are looked up and stored in it. Any language defined under `languages` |
   | `timeZone` | An IANA zone: Captured at, dates and date filters |
   | `area.bbox` | A rough box around the city: flags uploads from elsewhere and warns about typed coordinates |
   | `map` | The opening `center` and `zoom`, and `pinStart`, where a new pin starts (`[lon, lat]`) |
   | `text` | `tagline`, `cityName`, `outOfArea`, `outOfAreaWarning`, `timeZoneNote` and, with boundaries, `placesCredit`: each written whole in every Site Language |
   | `analysis` | `areaName` (in English, as the prompts name the city) |
   | `places` | `{ dir: 'cities/<id>/places' }`, or leave it out for a city without boundaries |

2. **Add boundaries (optional).** Put up to four GeoJSON files in `cities/<id>/places/`, each optional: `municipalities`, `districts`, `quarters`, `neighbourhoods` (`.geojson`). Each is a `FeatureCollection` with a `source`, a `version` and an optional licence `notice`; each feature has a Polygon or MultiPolygon and these properties:

   | Property | |
   |---|---|
   | `slug` | Lower-case Latin letters, digits and hyphens; unique in its level. Features sharing one are merged |
   | `names` | By language code, for example `{ "en": "Riverside" }` |
   | `municipality`, `district`, `quarter` | The slugs of its parents. A place in a city with Municipalities must name its `municipality` |
   | `official` | Quarters only: officially defined |
   | `source`, `version` | Where it differs from the file's |

   Keep downloads and any conversion script beside them, as [`cities/athens/`](../cities/athens/README.md) does. Without Municipality boundaries, out-of-area follows `area.bbox`. Where a Municipality has no Quarter or Neighbourhood polygons, those two levels take the names the address lookup returns.

3. **Run it** on its own database: in a [second stack](#a-second-stack) (or after `docker compose down -v`), set `CITY=<id>` in `.env` and `docker compose up --watch`. The `migrate` log names the city, its languages and the places seeded.

4. `pnpm test` checks that every shipped entry is valid and has complete language packs.

For production, set `CITY` on both Coolify apps; the `web` image is built for it, so use that city's `city-notes-web-<city>` image ([DEPLOYMENT.md](../DEPLOYMENT.md#2-coolify)).

### A language

A city that uses supported languages (`el`, `en`) is only configuration. A new one needs a language pack under its two-letter code:

1. A definition under `languages` in `cities.config.ts`: `nativeName`, `englishName`, `intlLocale`, `searchConfig` (a Postgres text search configuration; `simple` without a stemmer) and `writingRules` for the Analysis.
2. Interface catalogues `apps/web/lib/i18n/messages/<code>.ts` and `owner.<code>.ts`, listed in `lib/i18n/index.ts` and `owner.ts`. Their types keep them the same shape as the English ones.
3. Category, Origin and Attribute names in `packages/core/src/taxonomy.ts`.
4. For a language in another script, optionally a transliteration to Latin in `packages/core/src/languages/`, used where the map data has no Latin name.

Then list it in a City Entry and give every `text` value in it. City Notes analysed before show their Caption in the default Site Language until they are analysed again. Right-to-left layout is not supported.

## Coming from an older checkout

Volumes keep their names, so local data survives each step except a fresh start.

**From before the project was renamed to city-notes** (cookies, buckets, the local database and the phone outbox started with `ra`):

1. First upload every capture still waiting in an installed app or browser: the outbox has a new name, so captures left in the old one are not sent.
2. Start fresh (recommended): copy your real keys and any own secrets out of `.env`, run `docker compose down -v` (this wipes the local database, queue and photos), recreate the file with `cp .env.example .env`, put the keys back, run `pnpm install`, then `docker compose up --watch`.
3. Or keep the local data: leave the old database, user, S3 key and bucket values in `.env`, add `CITY=athens`, run `pnpm install`, then `docker compose up --watch`. The migrator adopts the database as the `athens` city's.

Either way every browser has to sign in again, and remembered language choices and voter cookies are forgotten.

**From before `compose.yaml`** (the stack was `compose.dev.yml` and the apps ran on the host with `apps/web/.env.local`):

1. Stop any host dev servers and the old containers: `docker compose down` in the checkout.
2. Copy your real keys and any own secrets out of the old `.env`, recreate it with `cp .env.example .env`, and put them back (`OWNER_PASSWORD` must be at least 16 characters).
3. Delete `apps/web/.env.local`.
4. `docker compose up --watch`.

**From before Better Auth:** in `.env`, remove `OWNER_SECRET`, `OWNER_SECRET_VERSION` and `SESSION_KEY`, add `BETTER_AUTH_SECRET`, `OWNER_EMAIL` and `OWNER_PASSWORD` as in `.env.example`, run `pnpm install`, then `docker compose up --watch`. Browsers signed in earlier have to sign in again.

## Workflow

The full rules are in [`CLAUDE.md`](../CLAUDE.md); this is the short version.

- **OpenSpec.** Every new or changed behaviour starts as a change under `openspec/changes/`: shape it (`openspec-explore`, `openspec-propose`), build it (`openspec-apply-change`), check it (`openspec-verify-change`), then archive it (`openspec-archive-change`), which folds its delta specs into `openspec/specs/`. A decision that outlives one change gets an ADR in `docs/adr/`; a new domain term goes in [`GLOSSARY.md`](../GLOSSARY.md).
- **graphify.** `graphify-out/` holds a knowledge graph of the repo. Start a codebase question with `graphify query "<question>"`, then read files only where it points. After changing code, run `graphify update .` and commit the updated graph.
- **`@feature` tags.** Every code file carries one comment line per feature it serves, for example `// @feature City Note Capture (city-note-capture)`: a Title Case feature name and the OpenSpec capability folder. Find all code for a feature with `grep -rn "@feature City Note Capture" .`. Reuse existing names (grep first). JSON and generated files are exempt.
- **Git.** Commit directly to `staging` (the default branch), never to `main`, no pull requests unless asked. Every `openspec-apply-change` runs in its own worktree (`git worktree add ../city-notes-<change> -b <change> staging`), merged back into `staging` locally and removed afterwards. Pushes to `staging` build the images (`.github/workflows/publish-image.yml`). Promotion to production is `git push origin staging:main`, a fast-forward, done only when the Owner asks; CI then tags that commit's images `main` and redeploys ([ADR 0022](adr/0022-images-built-in-ci-promoted-from-staging.md)). Other sessions may be using the local stack: verify with [a second stack](#a-second-stack) instead of stopping theirs.
- **Vendored docs.** Library and service docs written for LLMs live in `docs/vendor/<tool>/` (index in `CLAUDE.md`); read them before relying on memory.
- **Terms.** Use the [glossary](../GLOSSARY.md) terms (City Note, Remark, Triage, Judgement, Override, ...). Product code names no city and no language: they come from `cities.config.ts`, `cities/` and the language packs ([ADR 0018](adr/0018-one-city-per-deployment-from-a-committed-configuration.md)).
