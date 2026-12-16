# @city-notes/core

The shared domain package of city-notes. Everything the web app and the worker have in common lives here: the database schema and migrations, the environment schemas, photo storage, the queues, the Analysis stages and model adapters, place assignment and address lookup, the Taxonomy, public read queries, Owner review, the feedback board rules, Owner authentication, rate limiting and health checks. It has no HTTP layer and no process of its own.

How it fits with the rest: [docs/architecture.md](../../docs/architecture.md). Local setup: [docs/development.md](../../docs/development.md).

## Layout

```
src/
  index.ts            resolveCity and the City type
  city.ts             the schema of cities.config.ts (repository root) and resolveCity
  env.ts              commonEnvSchema, webEnvSchema, workerEnvSchema, parseEnv
  db/
    schema.ts         Drizzle tables, enums and the public_city_note view
    auth-schema.ts    Better Auth's tables (generated)
    index.ts          createDb (pg Pool + Drizzle)
    migrate.ts        runMigrations under a Postgres advisory lock
    prepare.ts        make a database ready for one city: check, migrate, languages, places
    migrate-cli.ts    entry point bundled to dist/migrate.js
  analysis/           provider-agnostic model contracts (types.ts), Jev, Anthropic (Haiku, Sonnet),
                      fallback, prompts, recorded fixtures for the contract tests
  pipeline/           the Analysis stages ingest, triage, judge, settle; flow.ts (worker, sweep),
                      retry.ts (Owner retry), image.ts (variants, phash, quality flags)
  browse/             filters and public read queries (wall, map feed, detail, search)
  queues.ts           queue names (analysis, geocode), stages, deterministic job ids, retry schedule
  storage.ts          S3 client and object keys (originals, WebP variants, analysis JPEG)
  upload.ts           accepting an Owner upload
  owner-dashboard.ts  figures of the Owner home
  owner-review.ts     review queue, Overrides, publish, hide
  blur-photo.ts       Blur: pixelate Owner-marked areas into every copy of a photo (ADR 0033)
  replace-photo.ts    Change photo
  location.ts         place assignment (recomputePlace), Owner pin correction
  places.ts           names shared by the seed and place assignment
  geocoder.ts         the Nominatim reverse-geocoding adapter
  geocoding.ts        the geocode job, its worker and the address sweep
  languages/          what a language pack needs in code: a transliteration to Latin script
  slug.ts             URL slugs
  feedback.ts         Suggestions, Votes, moderation, Turnstile verifier, IP hashing
  auth/               owner-auth.ts (Better Auth configuration), owner-account.ts and owner-cli.ts
                      (the operator command, bundled to dist/owner.js)
  ratelimit.ts        Redis sliding-window rate limiter and the rules of the feedback board and Reports
  reports.ts          Reports: submit (Turnstile, limit, hide decision), Owner Restore / Keep hidden, counts
  revalidate.ts       worker → web cache invalidation client and tag parser
  taxonomy.ts         Taxonomy v1, problem families, Attributes v1
  versions.ts         prompt and Taxonomy versions (in every Triage/Judgement and job id)
  geo.ts              whether a point is in the city's area
  places-seed.ts      upsert the city's place files (up to four levels), then place every City Note
  health.ts           Redis PING + Postgres SELECT 1
  eval/               the Evaluation Set: labels, answer cache, spending limit, run, scoring, report
  testing/            Testcontainers helpers for the integration tests; env-file.ts (the root env file
                      for tools on the host); compose.test.ts (compose.yaml matches the env schemas)
drizzle/              generated SQL migrations and drizzle-kit metadata
scripts/              run-sample.ts, record-fixtures.ts, eval-run.ts (call real models, cost money);
                      eval-export.ts (free); `pnpm eval:export` and `pnpm eval:run` from the repo root
```

## Exports

There is no build step for consumers: `package.json` exports the TypeScript sources, and the apps import them by path.

| Import | Resolves to |
|---|---|
| `@city-notes/core` | `src/index.ts` |
| `@city-notes/core/db` | `src/db/index.ts` |
| `@city-notes/core/db/<name>` | `src/db/<name>.ts` (e.g. `@city-notes/core/db/schema`) |
| `@city-notes/core/<path>` | `src/<path>.ts` (e.g. `@city-notes/core/pipeline/flow`, `@city-notes/core/browse/queries`) |

- **`apps/web`** imports most modules: browse, feedback, storage, queues, upload, owner review, location, auth, rate limiting, revalidation, health, env. Next.js compiles them (`transpilePackages` in `apps/web/next.config.ts`).
- **`apps/worker`** imports the env, db, storage, queues, the Analysis adapters, the pipeline flow, revalidation and health. Its `tsup` build bundles them into `apps/worker/dist/main.js`.

## Database

The schema is in `src/db/schema.ts` and the generated `src/db/auth-schema.ts` (Postgres + PostGIS, ADR 0002). Migrations are generated into `drizzle/` and applied by the bundled migrator.

| Task | Command |
|---|---|
| Generate a migration after editing `schema.ts` | `pnpm --filter @city-notes/core db:generate` |
| Write a custom migration (views, triggers, extensions) | `pnpm --filter @city-notes/core exec drizzle-kit generate --custom --name <name>` |
| Apply migrations and prepare the city (local stack) | `docker compose up migrate` (every start does this too) |
| Build the bundled migrator for the production images | `pnpm --filter @city-notes/core build` |

Review each generated SQL file before committing it, then apply it locally. The local `migrate` service runs `src/db/migrate-cli.ts` from source with `tsx`.

## City data

The City Entries are in [`cities.config.ts`](../../cities.config.ts) and each city's files in `cities/<id>/`; the neutral place format is described in [docs/development.md](../../docs/development.md#add-a-city-or-a-language). Each city's directory records the sources and licences of its boundaries.

## Build output

`pnpm --filter @city-notes/core build` runs `tsup` and writes two self-contained files. `dist/owner.js` is the [Owner account command](../../docs/operations.md#owner-account) (`DATABASE_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD`; `--if-changed` leaves working credentials alone), shipped in the `web` image. `dist/migrate.js` is the migrator with every dependency inlined, so it runs with plain `node` and no `node_modules`. The `web` and `worker` production images (targets of the root [`Dockerfile`](../../Dockerfile)) copy it, together with `drizzle/` and `cities/`, and run it in their entrypoints before the app starts. The migrator reads:

| Variable | Default | |
|---|---|---|
| `DATABASE_URL` | required | |
| `CITY` | required | The City Entry to prepare the database for |
| `MIGRATIONS_DIR` | `./drizzle` (relative to the working directory) | The images set `/app/migrate/drizzle` |
| `CITIES_DIR` | the repository's `cities/` | The images set `/app/cities` |
| `SKIP_PLACE_SEED` | unset | `1` skips the place upsert |

## Tests

Tests sit next to the code and run from the repo root (the Vitest config is there). They are kept few on purpose: see [the test budget](../../docs/development.md#checks).

- `*.test.ts`: unit tests, `pnpm test`.
- `*.int.test.ts`: integration tests against throwaway Postgres, Redis and S3 containers (`src/testing/`), `pnpm test:integration`; needs Docker.

Check this package alone with `pnpm --filter @city-notes/core typecheck` and `pnpm --filter @city-notes/core lint`.
