# @city-notes/core

The shared domain package of Rediculous Athens. Everything the web app and the worker have in common lives here: the database schema and migrations, the environment schemas, photo storage, the queues, the Analysis stages and model adapters, place assignment and address lookup, the Taxonomy, public read queries, Owner review, the feedback board rules, Owner authentication, rate limiting and health checks. It has no HTTP layer and no process of its own.

How it fits with the rest: [docs/architecture.md](../../docs/architecture.md). Local setup: [docs/development.md](../../docs/development.md).

## Layout

```
src/
  index.ts            PRODUCT_NAME
  env.ts              commonEnvSchema, webEnvSchema, workerEnvSchema, parseEnv
  db/
    schema.ts         Drizzle tables, enums and the public_city_note view
    auth-schema.ts    Better Auth's tables (generated)
    index.ts          createDb (pg Pool + Drizzle)
    migrate.ts        runMigrations under a Postgres advisory lock
    migrate-cli.ts    entry point bundled to dist/migrate.js
  analysis/           provider-agnostic model contracts (types.ts), Jev, Anthropic (Haiku, Sonnet),
                      fallback, prompts, recorded fixtures for the contract tests
  pipeline/           the Analysis stages ingest, triage, judge, settle; flow.ts (worker, sweep),
                      retry.ts (Owner retry), image.ts (variants, phash, quality flags)
  browse/             filters and public read queries (wall, map feed, detail, search)
  queues.ts           queue names (analysis, geocode), stages, deterministic job ids, retry schedule
  storage.ts          S3 client and object keys (originals, WebP variants, analysis JPEG)
  upload.ts           accepting an Owner upload
  owner-review.ts     review queue, Overrides, publish, hide
  location.ts         place assignment (recomputePlace), Owner pin correction
  places.ts           names shared by the seed and place assignment
  geocoder.ts         the Nominatim reverse-geocoding adapter
  geocoding.ts        the geocode job, its worker and the address sweep
  transliterate.ts    Greek to Latin script (ELOT 743) and slugs
  feedback.ts         Suggestions, Votes, moderation, Turnstile verifier, IP hashing
  auth/               owner-auth.ts (Better Auth configuration), owner-account.ts and owner-cli.ts
                      (the operator command, bundled to dist/owner.js)
  ratelimit.ts        Redis sliding-window rate limiter and the feedback board's rules
  revalidate.ts       worker → web cache invalidation client and tag parser
  taxonomy.ts         Taxonomy v1, problem families, Attributes v1
  versions.ts         prompt and Taxonomy versions (in every Triage/Judgement and job id)
  geo.ts              the Attica bounding area
  places-seed.ts      upsert the four place levels, then place every City Note again
  health.ts           Redis PING + Postgres SELECT 1
  testing/            Testcontainers helpers for the integration tests; env-file.ts (the root env file
                      for tools on the host); compose.test.ts (compose, .env.example and schemas agree)
drizzle/              generated SQL migrations and drizzle-kit metadata
seed/athens/          boundary GeoJSON of the four place levels (see Place data and licences)
scripts/              run-sample.ts, record-fixtures.ts (call real models, cost money); fetch-places.sh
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
| Apply migrations and seed places (local stack) | `docker compose up migrate` (every start does this too) |
| Build the bundled migrator for the production images | `pnpm --filter @city-notes/core build` |

Review each generated SQL file before committing it, then apply it locally. The local `migrate` service runs `src/db/migrate-cli.ts` from source with `tsx`.

## Place data and licences

The files in `seed/athens/` are committed (EPSG:4326). `scripts/fetch-places.sh` reproduces the last three with `curl`, `unzip`, `ogr2ogr` and `python3`.

| File | Contents | Source | Licence and required credit |
|---|---|---|---|
| `dimotikes_koinotites.geojson` | the 7 Districts of the City of Athens | gis.cityofathens.gr | CC BY 3.0 GR, "Δήμος Αθηναίων" |
| `geitonies.geojson` | 144 Neighbourhood polygons of the City | gis.cityofathens.gr | CC BY 3.0 GR, "Δήμος Αθηναίων" |
| `synoikies.geojson` | 53 Quarter polygons of the City | gis.cityofathens.gr | CC BY 3.0 GR, "Δήμος Αθηναίων" |
| `elstat_dimoi.geojson` | the 66 Municipalities of Attica | ELSTAT, `DHMOI_2021.zip` | ELSTAT reuse policy, "Πηγή: ΕΛΣΤΑΤ" |
| `elstat_koinotites.geojson` | the 152 community polygons of Attica | ELSTAT, `DHM_KOIN_2021.zip` | ELSTAT reuse policy, "Πηγή: ΕΛΣΤΑΤ" |

ELSTAT's [reuse policy](https://www.statistics.gr/pneumatika-diakaiomata-kai-epanachresimopoiese-stoicheion) (read on 2026-12-02) encourages free reuse of what it publishes, commercial or not, without payment or written permission ("μπορούν να επαναχρησιμοποιηθούν χωρίς καμία πληρωμή ή γραπτή άδεια"), on two conditions: the source is cited ("Αναφέρεται η πηγή τους"), and any modification is clearly stated to the user together with the fact that ELSTAT bears no responsibility for the result. It excludes material marked as third-party copyright and ELSTAT's logo. Our files are modified (Attica only, reprojected, 5 decimals, columns dropped); each says so in its header, and public pages credit ELSTAT and state the modification. ELSTAT also notes that these are census boundaries, not proof of administrative borders.

## Build output

`pnpm --filter @city-notes/core build` runs `tsup` and writes two self-contained files. `dist/owner.js` is the [Owner account command](../../docs/operations.md#owner-account) (`DATABASE_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD`; `--if-changed` leaves working credentials alone), shipped in the `web` image. `dist/migrate.js` is the migrator with every dependency inlined, so it runs with plain `node` and no `node_modules`. The `web` and `worker` production images (targets of the root [`Dockerfile`](../../Dockerfile)) copy it, together with `drizzle/` and `seed/`, and run it in their entrypoints before the app starts. The migrator reads:

| Variable | Default | |
|---|---|---|
| `DATABASE_URL` | required | |
| `MIGRATIONS_DIR` | `./drizzle` (relative to the working directory) | The images set `/app/migrate/drizzle` |
| `SEED_DIR` | `./seed/athens` | The images set `/app/migrate/seed/athens` |
| `SKIP_PLACE_SEED` | unset | `1` skips the place upsert |

## Tests

Tests sit next to the code and run from the repo root (the Vitest config is there):

- `*.test.ts`: unit tests, `pnpm test`.
- `*.int.test.ts`: integration tests against throwaway Postgres, Redis and S3 containers (`src/testing/`), `pnpm test:integration`; needs Docker.

Check this package alone with `pnpm --filter @city-notes/core typecheck` and `pnpm --filter @city-notes/core lint`.
