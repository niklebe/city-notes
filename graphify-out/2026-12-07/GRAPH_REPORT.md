# Graph Report - city-notes-ridiculous  (2026-12-02)

## Corpus Check
- 335 files · ~159,299 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 32 file(s) not represented in the graph (top: .css 12, (none) 9, .geojson 9)

## Summary
- 2438 nodes · 5178 edges · 162 communities (149 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 90 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `7244c46e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- createDb
- eslint.config.mjs
- src/env.ts
- Requirements
- Web TypeScript Config
- core/package.json
- Shared TypeScript Base
- Worker Package Manifest
- OpenSpec Config
- city-map.tsx
- Basemap Decision
- Worker TS Config
- Core TS Config
- Prettier Config
- Graphify Nudge Hook
- Web Entrypoint
- Worker Entrypoint
- Workspace Packages
- Requirements
- environment
- lib/feedback.ts
- owner-account.ts
- locales.ts
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- ADR 0002 PostGIS Postgres as single system of record
- context.ts
- CaptureScreen
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- captured-at.ts
- next
- Operations
- scripts
- lib/city.ts
- review.spec.ts
- ADDED Requirements
- Development
- architecture.md
- i18n/owner.ts
- run-sample.ts
- schema.ts
- jev.ts
- main.ts
- src/city.ts
- next
- Requirement: Owner addresses carry the locale
- upload.ts
- image-route.ts
- public-data.ts
- geocoder.ts
- capture-screen.test.tsx
- queues.ts
- Requirements
- places-cities.int.test.ts
- ADR 0006 Closed versioned Taxonomy and Attributes
- @testing-library/react
- queries.ts
- @ra/worker
- redis
- rehearse-restore.sh script
- feedback.int.test.ts
- backup.sh
- ADDED Requirements
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- flow.ts
- src/storage.ts
- places-seed.ts
- queues-entrypoint.sh
- MODIFIED Requirements
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- Requirements
- Requirement: Internal cache refresh is authenticated
- healthcheck
- review/[id]/page.tsx
- owner-auth.int.test.ts
- x-common-env
- migrate
- @ra/web
- s3
- owner-review.ts
- Rediculous Athens
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- messages
- Requirement: Secrets via environment
- postgres
- Requirement: Sign-in is rate-limited
- createDb
- feedback.spec.ts
- src/feedback.ts
- health.int.test.ts
- capture-screen.tsx
- Decisions
- web/package.json
- MODIFIED Requirements
- map.spec.ts
- types.ts
- adapters.test.ts
- owner.int.test.ts
- taxonomy.ts
- messages
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- platform-infrastructure Specification
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- devDependencies
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- compose.yaml
- anthropic.ts
- package.json
- Proposal
- convert-places.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Tasks
- @ra/core
- scripts
- prompts.ts
- revalidate/route.ts
- MODIFIED Requirements
- capture/location.ts
- gen-utopia.mjs
- database
- MODIFIED Requirements
- publicSeeder
- Tasks
- downscale.ts
- Proposal
- i18n/index.ts
- record-fixtures.ts
- postgres.ts
- Requirement: Local database is ready before the apps start
- env-file.ts
- fallback.ts
- fetch-places.sh
- instrumentation.ts
- tsup
- jsdom@31.0.1
- @serwist/turbopack
- typescript@^5

## God Nodes (most connected - your core abstractions)
1. `messages()` - 43 edges
2. `database()` - 39 edges
3. `ownerMessages()` - 35 edges
4. `next` - 34 edges
5. `Glossary` - 31 edges
6. `serverEnv()` - 27 edges
7. `Requirements` - 27 edges
8. `Locale` - 25 edges
9. `isLocale()` - 25 edges
10. `react` - 25 edges

## Surprising Connections (you probably didn't know these)
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `2. City configuration` --references--> `resolveCity()`  [INFERRED]
  openspec/changes/ridiculous/tasks.md → packages/core/src/city.ts
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts
- `D6a. Place assignment without a named city` --references--> `recomputePlace()`  [INFERRED]
  openspec/changes/ridiculous/design.md → packages/core/src/location.ts
- `A language` --references--> `intlLocale()`  [INFERRED]
  docs/development.md → apps/web/lib/i18n/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (162 total, 13 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (47): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+39 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.17
Nodes (9): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket (+1 more)

### Community 2 - "Glossary"
Cohesion: 0.10
Nodes (34): Rediculous Athens, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0009 Moderated anonymous feedback board, Feedback board (+26 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (18): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: One-command local stack, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+10 more)

### Community 4 - "web/package.json"
Cohesion: 0.08
Nodes (25): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, maplibre-gl@6.20.0 (+17 more)

### Community 5 - "createDb"
Cohesion: 0.31
Nodes (8): globalSetup(), forgetAttempts(), forgetAttempts(), g, OwnerAccountError, setOwnerAccount(), main(), createDb()

### Community 6 - "eslint.config.mjs"
Cohesion: 0.17
Nodes (7): eslintConfig, eslint-config-prettier@^10.1.9, @eslint/js@^9, typescript-eslint@^8.74.0, eslint-config-prettier, @eslint/js, typescript-eslint

### Community 7 - "src/env.ts"
Cohesion: 0.12
Nodes (14): CommonEnv, EnvError, parseEnv(), common, url, WebEnv, webEnvSchema, WorkerEnv (+6 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (47): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+39 more)

### Community 9 - "Web TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "core/package.json"
Cohesion: 0.06
Nodes (39): dependencies, @anthropic-ai/sdk@1.16.0, @aws-sdk/client-s3@3.1183.0, better-auth@1.7.29, bullmq@6.7.10, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1 (+31 more)

### Community 11 - "Shared TypeScript Base"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noEmit, noImplicitOverride (+6 more)

### Community 12 - "Worker Package Manifest"
Cohesion: 0.08
Nodes (32): dependencies, @anthropic-ai/sdk@1.16.0, @aws-sdk/client-s3@3.1183.0, bullmq@6.7.10, @city-notes/core@workspace:*, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1 (+24 more)

### Community 13 - "OpenSpec Config"
Cohesion: 0.20
Nodes (9): guidance, context, operations, apply, rules, design, proposal, tasks (+1 more)

### Community 14 - "city-map.tsx"
Cohesion: 0.12
Nodes (24): boundsOf(), Card, CityMap(), CityMapProps, MapLogo(), MiniMap(), Props, subscribe() (+16 more)

### Community 15 - "Basemap Decision"
Cohesion: 0.48
Nodes (6): Configurable style URL, ADR 0008 maptoolkit.org basemap behind configurable style URL, Cached GeoJSON feed with MapLibre clustering coloured by Origin, MapLibre GL JS via react-map-gl/maplibre, maptoolkit.org light/dark styles, OpenFreeMap fallback basemap

### Community 16 - "Worker TS Config"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 17 - "Core TS Config"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 18 - "Prettier Config"
Cohesion: 0.50
Nodes (3): printWidth, singleQuote, trailingComma

### Community 23 - "Requirements"
Cohesion: 0.06
Nodes (36): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Bilingual interface, Requirement: City Note detail page, Requirement: Filters, Requirement: Interactive map, Requirement: Light and dark basemap (+28 more)

### Community 24 - "environment"
Cohesion: 0.07
Nodes (34): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, CITY, DATABASE_URL, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT (+26 more)

### Community 25 - "lib/feedback.ts"
Cohesion: 0.23
Nodes (15): POST(), STATUS, GET(), POST(), privateNoStore(), clientIp(), ADR-0001, feedbackDeps() (+7 more)

### Community 26 - "owner-account.ts"
Cohesion: 0.16
Nodes (14): input, alive(), auth(), core, first, run, signIn(), OwnerAccountResult (+6 more)

### Community 27 - "locales.ts"
Cohesion: 0.35
Nodes (11): isLocale(), LOCALE_COOKIE, negotiateLocale(), offlineLocale(), preferredLanguages(), SITE, switchLocalePath(), config (+3 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, drizzle-orm@0.45.4, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, @playwright/test@1.65.2, sharp@^0.35.6, @testing-library/jest-dom@^8.0.0 (+12 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.27
Nodes (10): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+2 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.21
Nodes (15): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate() (+7 more)

### Community 32 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.36
Nodes (7): Redis with AOF and noeviction, ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, Daily L2 cap Redis counter, Redis sliding-window rate limit (3 submissions, 60 votes per IP/hour)

### Community 33 - "context.ts"
Cohesion: 0.21
Nodes (13): ModelError, PipelineDeps, StageContext, judge(), l2CapKey(), nextUtcDay(), reserveL2Call(), L1_SKIP_MODEL (+5 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.29
Nodes (14): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+6 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.38
Nodes (6): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Status

### Community 36 - "captured-at.ts"
Cohesion: 0.28
Nodes (11): checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs(), readCapturedAt(), readExifWall(), FILE_DATE (+3 more)

### Community 37 - "next"
Cohesion: 0.14
Nodes (30): GET(), Browse(), Home(), BrowseView(), BrowseViewProps, CityMap, FilterDialog(), useMediaQuery() (+22 more)

### Community 38 - "Operations"
Cohesion: 0.13
Nodes (15): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. Verify (_check on go-live_), Authentication dependencies, Deploy, Disaster recovery, Operations (+7 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "lib/city.ts"
Cohesion: 0.18
Nodes (10): Offline(), dynamic, dynamicParams, generateStaticParams, GET, revalidate, OfflineNotice(), subscribe() (+2 more)

### Community 41 - "review.spec.ts"
Cohesion: 0.09
Nodes (21): city, env, city, { db, pool }, env, geocodeQueue, queue, redis (+13 more)

### Community 42 - "ADDED Requirements"
Cohesion: 0.09
Nodes (21): ADDED Requirements, Requirement: Pinned Photo interaction, Requirement: Pinned Photos keep the map smooth, Requirement: Pinned Photos on clusters, Requirement: Pinned Photos on the map, Requirement: The map stays uncrowded, Requirement: Tilt looks hand-pinned and stays put, Scenario: A lone marker becomes a photo (+13 more)

### Community 43 - "Development"
Cohesion: 0.10
Nodes (20): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A second stack, Add a city or a language, Checks (+12 more)

### Community 44 - "architecture.md"
Cohesion: 0.12
Nodes (12): Landing page copy, Place data and licences, The `athens` city, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth, Local development is one Compose stack with one env file; production stays per app on Coolify, Authentication is delegated to maintained components (+4 more)

### Community 45 - "i18n/owner.ts"
Cohesion: 0.24
Nodes (8): generateMetadata(), Props, SignInPage(), authClient, Failure, message(), SignInForm(), subscribe()

### Community 46 - "run-sample.ts"
Cohesion: 0.11
Nodes (15): anthropic, BASE, city, { db, pool }, deps, dotenv, env, files (+7 more)

### Community 47 - "schema.ts"
Cohesion: 0.07
Nodes (36): ADR-0004, AreaName, categoryName, cityNoteStatus, deployment, district, GeocodeResult, judgementConfidence (+28 more)

### Community 48 - "jev.ts"
Cohesion: 0.13
Nodes (13): Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp(), call(), JEV_MAX_SIDE, JEV_MIN_SIDE (+5 more)

### Community 49 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+4 more)

### Community 50 - "src/city.ts"
Cohesion: 0.11
Nodes (25): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, D1. `cities.config.ts` at the repository root, BoundingBox, City, CityConfig, cityEntrySchema, cityIds() (+17 more)

### Community 51 - "next"
Cohesion: 0.13
Nodes (14): metadata, OfflineLayout(), viewport, generateMetadata(), OwnerLayout(), ADR-0017, viewport, Bar() (+6 more)

### Community 52 - "Requirement: Owner addresses carry the locale"
Cohesion: 0.12
Nodes (15): MODIFIED Requirements, RENAMED Requirements, Requirement: Owner addresses carry the locale, Requirement: Owner screens are available in every Site Language, Requirement: Owner screens show content in the locale, Scenario: A failed action in Greek, Scenario: Address in English, Scenario: Address in Greek (+7 more)

### Community 53 - "upload.ts"
Cohesion: 0.12
Nodes (14): Db, fake(), OriginalExt, athens(), deps(), lookups, queued, MAX_REMARK_CHARS (+6 more)

### Community 54 - "image-route.ts"
Cohesion: 0.22
Nodes (10): GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), g, storage() (+2 more)

### Community 55 - "public-data.ts"
Cohesion: 0.13
Nodes (23): GET(), GET(), publicShortLived(), cachedMapFeed(), cachedPublicNote(), cachedWallCount(), LIST_TAG, noteTag() (+15 more)

### Community 56 - "geocoder.ts"
Cohesion: 0.13
Nodes (17): Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, GeocoderError, GeocoderRateLimitError, HOUSE_NUMBER_MAX_M (+9 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.18
Nodes (12): chooseLocated(), choosePhoto(), field(), GeoResult, jpeg(), prefill(), renderScreen(), saveButton() (+4 more)

### Community 58 - "queues.ts"
Cohesion: 0.07
Nodes (41): body, PATCH(), POST(), ownerGuard(), analysisQueue(), g, geocodeQueue(), ADR-0003 (+33 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (30): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Official Quarters and Neighbourhoods in the City of Athens (+22 more)

### Community 60 - "places-cities.int.test.ts"
Cohesion: 0.11
Nodes (10): script, valid, database(), placeAt(), INSIDE, looked, nowhere, OUTSIDE (+2 more)

### Community 61 - "ADR 0006 Closed versioned Taxonomy and Attributes"
Cohesion: 0.39
Nodes (7): Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core, Taxonomy v1 (20 Categories + other, unclassifiable), Category, Origin, Taxonomy

### Community 64 - "queries.ts"
Cohesion: 0.10
Nodes (23): byParent(), PlaceFilter(), D5. The migrator seeds city, languages and places, PARAM, PLACE_LEVELS, PlaceLevel, detailColumns, MAP_MAX_POINTS (+15 more)

### Community 65 - "@ra/worker"
Cohesion: 0.33
Nodes (6): Address lookups, @city-notes/worker, Commands, Configuration, Dependencies, Health check

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "feedback.int.test.ts"
Cohesion: 0.16
Nodes (13): approved(), deps(), freshIp(), vote(), votesOf(), listModeration(), TurnstileVerifier, createRateLimiter() (+5 more)

### Community 70 - "ADDED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.14
Nodes (26): Detail(), generateMetadata(), NotePage(), Props, PreviewCard(), MiniMapLazy, categoryLabel(), imgSrcSet() (+18 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.08
Nodes (25): OWNER_PAGE_PATH, serwist, WorkerGlobalScope, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule, cacheRules(), nextHeaders() (+17 more)

### Community 75 - "flow.ts"
Cohesion: 0.13
Nodes (24): Analysis stages, The path of a City Note, sweepAddresses(), setStatus(), StageResult, createAnalysisWorker(), HANDLERS, LIVE_STATES (+16 more)

### Community 76 - "src/storage.ts"
Cohesion: 0.11
Nodes (30): seedNote(), retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages (+22 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.19
Nodes (13): 3. Languages and data model, DEFAULT_CITIES_DIR, featureSchema, LEVELS, load(), merged(), PlaceCounts, placeFileSchema (+5 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "MODIFIED Requirements"
Cohesion: 0.08
Nodes (24): MODIFIED Requirements, RENAMED Requirements, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Places are not guessed, Requirement: Quarter and Neighbourhood names from the address lookup, Requirement: Quarters and Neighbourhoods from boundaries (+16 more)

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.14
Nodes (16): attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll(), Script (+8 more)

### Community 82 - "context"
Cohesion: 0.29
Nodes (10): context, target, build, build, build, build, x-dev, build (+2 more)

### Community 83 - "s3-buckets"
Cohesion: 0.20
Nodes (10): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, S3_BUCKET_PHOTOS, depends_on, entrypoint, environment, image (+2 more)

### Community 84 - "Requirements"
Cohesion: 0.09
Nodes (22): owner-interface-language Specification, Purpose, Requirement: Language switch on Owner screens, Requirement: Offline page follows the language, Requirement: Owner addresses carry the locale, Requirement: Owner pages stay private in every locale, Requirement: Owner screens are available in Greek and English, Requirement: Owner screens show content in the locale (+14 more)

### Community 85 - "Requirement: Internal cache refresh is authenticated"
Cohesion: 0.67
Nodes (3): Requirement: Internal cache refresh is authenticated, Scenario: Request without the secret, Scenario: Worker refreshes the cache

### Community 86 - "healthcheck"
Cohesion: 0.40
Nodes (10): interval, retries, start_interval, start_period, test, timeout, healthcheck, healthcheck (+2 more)

### Community 87 - "review/[id]/page.tsx"
Cohesion: 0.13
Nodes (33): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), generateMetadata(), OwnerHome(), OwnerPage() (+25 more)

### Community 88 - "owner-auth.int.test.ts"
Cohesion: 0.15
Nodes (15): handleAuth(), ownerAuth(), createOwnerAuth(), DISABLED_AUTH_PATHS, call(), createOwner(), served(), sessionFor() (+7 more)

### Community 89 - "x-common-env"
Cohesion: 0.18
Nodes (11): x-common-env, CITY, DATABASE_URL, REDIS_URL, REVALIDATE_SECRET, S3_ACCESS_KEY_ID, S3_BUCKET_PHOTOS, S3_ENDPOINT (+3 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "@ra/web"
Cohesion: 0.33
Nodes (6): @city-notes/web, Commands, Configuration, Dependencies, Layout, Routes

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.12
Nodes (32): back(), field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), requireOwner() (+24 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "messages"
Cohesion: 0.20
Nodes (13): generateMetadata(), PublicLayout(), viewport, Choices(), LocaleSwitch(), nativeName(), Props, Switch() (+5 more)

### Community 98 - "Requirement: Secrets via environment"
Cohesion: 0.67
Nodes (3): Requirement: Secrets via environment, Scenario: Deployed web app does not hold the password, Scenario: No secret in the client bundle

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "createDb"
Cohesion: 0.26
Nodes (5): storage, OWNER, OWNER_STATE, envExample, rateLimit

### Community 102 - "feedback.spec.ts"
Cohesion: 0.25
Nodes (8): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, suggestion, suggestionVote, @playwright/test

### Community 103 - "src/feedback.ts"
Cohesion: 0.11
Nodes (23): State, Turnstile, Window, ADR-0009, roadmapStatus, BODY_MAX, clean(), DISPLAY_NAME_MAX (+15 more)

### Community 104 - "health.int.test.ts"
Cohesion: 0.21
Nodes (9): GET(), g, readyRedis(), redis(), probe(), startHealthServer(), checkHealth(), HealthReport (+1 more)

### Community 105 - "capture-screen.tsx"
Cohesion: 0.17
Nodes (13): LocState, NO_COORDINATES, Photo, PinMap, CapturedAtDraft, CapturedAtField(), PinMap(), PinMapProps (+5 more)

### Community 106 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1: A capped set of HTML markers over the existing layers, D2: Selection is a pure function run when the map is idle, D3: Cluster photos use a `best` cluster property, D4: Hide the dot with feature state, once the photo has loaded, D5: Sizes come from the Utopia scale and the map's width, D6: Events and accessibility, Decisions (+4 more)

### Community 107 - "web/package.json"
Cohesion: 0.13
Nodes (14): esbuild@^0.28.2, serwist@9.6.0, @testing-library/user-event@^14.6.13, @types/node@^20, vitest@^5.1.2, @types/node, vitest, name (+6 more)

### Community 108 - "MODIFIED Requirements"
Cohesion: 0.11
Nodes (18): MODIFIED Requirements, Requirement: Captured at for chosen photos, Requirement: Installable PWA, Requirement: Optional Remark, Requirement: Out-of-area warning for manual coordinates, Requirement: Upload validation, Scenario: Athens app title, Scenario: Elsewhere in Attica (+10 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 110 - "types.ts"
Cohesion: 0.17
Nodes (12): ADR-0005, CAPTION_MAX_CHARS, inEveryLanguage(), JOKE_MAX_CHARS, JudgeInput, JudgementOutput, judgementOutputSchema(), JudgementResult (+4 more)

### Community 111 - "adapters.test.ts"
Cohesion: 0.23
Nodes (9): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, FIX, jev(), createHaikuTriage(), createJevTriage(), prepareJevImage(), buildL1FallbackPrompt() (+1 more)

### Community 112 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 113 - "taxonomy.ts"
Cohesion: 0.12
Nodes (23): Check(), Props, radix-ui@1.8.1, ADR-0006, ADR-0010, ATTRIBUTE_IDS, ATTRIBUTE_LABELS, ATTRIBUTES (+15 more)

### Community 114 - "messages"
Cohesion: 0.11
Nodes (23): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+15 more)

### Community 115 - "Requirement: Single local environment file"
Cohesion: 0.50
Nodes (4): Requirement: Single local environment file, Scenario: Changing the Owner secret, Scenario: Environment file missing, Scenario: Invalid setting

### Community 116 - "Requirement: Source changes reach the running stack"
Cohesion: 0.50
Nodes (4): Requirement: Source changes reach the running stack, Scenario: Changing dependencies, Scenario: Editing shared code, Scenario: Starting after editing while stopped

### Community 118 - "Requirement: Cache policy"
Cohesion: 0.67
Nodes (3): Requirement: Cache policy, Scenario: Image variant is cached forever, Scenario: Owner pages bypass the cache

### Community 119 - "Requirement: Cloudflare in front of all public traffic"
Cohesion: 0.67
Nodes (3): Requirement: Cloudflare in front of all public traffic, Scenario: Direct origin access is refused, Scenario: Rate limiting sees the real client

### Community 120 - "Requirement: Database migrations before release"
Cohesion: 0.67
Nodes (3): Requirement: Database migrations before release, Scenario: Concurrent starts do not double-migrate, Scenario: Failed migration aborts the deploy

### Community 121 - "Requirement: Local database is ready before the apps start"
Cohesion: 0.67
Nodes (3): Requirement: Local database is ready before the apps start, Scenario: Empty database, Scenario: Migration fails

### Community 122 - "Requirement: Local services receive only their own settings"
Cohesion: 0.67
Nodes (3): Requirement: Local services receive only their own settings, Scenario: Web app has no model keys, Scenario: Worker has no Owner credentials

### Community 123 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2, tsx@^4.23.15, @types/node@^22, typescript@^5, @types/node (+4 more)

### Community 124 - "Requirement: Owner authentication"
Cohesion: 0.33
Nodes (6): Requirement: Owner authentication, Scenario: Forged cookie, Scenario: Nobody can register, Scenario: Owner signs in, Scenario: Viewer cannot mutate, Scenario: Wrong credentials

### Community 125 - "Requirement: Queue dashboard"
Cohesion: 0.67
Nodes (3): Requirement: Queue dashboard, Scenario: Dashboard outage does not affect the site, Scenario: Owner inspects a failed job

### Community 126 - "Requirement: Queue dashboard authentication"
Cohesion: 0.67
Nodes (3): Requirement: Queue dashboard authentication, Scenario: Owner cookie is not enough, Scenario: Request without credentials

### Community 127 - "Requirement: Queue dashboard is read-only"
Cohesion: 0.67
Nodes (3): Requirement: Queue dashboard is read-only, Scenario: Bulk pause changes nothing, Scenario: Write attempt is rejected

### Community 128 - "Requirement: Queue dashboard refuses to run unprotected"
Cohesion: 0.67
Nodes (3): Requirement: Queue dashboard refuses to run unprotected, Scenario: Credentials not configured, Scenario: Weak password

### Community 129 - "Requirement: Single-server service topology"
Cohesion: 0.67
Nodes (3): Requirement: Single-server service topology, Scenario: Only the web app is exposed, Scenario: Redis restart keeps queued jobs

### Community 130 - "compose.yaml"
Cohesion: 0.11
Nodes (17): volumes, pgdata, redisdata, s3data, x-watch-cities, action, path, target (+9 more)

### Community 131 - "anthropic.ts"
Cohesion: 0.17
Nodes (7): classifyAnthropicError(), Effort, PRICES, SELF_REPORTED, JudgeModel, triageOutputSchemaForLlm, AttributeId

### Community 132 - "package.json"
Cohesion: 0.18
Nodes (10): eslint@^9, vitest@^5.1.2, engines, node, eslint, vitest, name, packageManager (+2 more)

### Community 133 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 134 - "convert-places.ts"
Cohesion: 0.07
Nodes (40): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+32 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.48
Nodes (7): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter

### Community 136 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Placement logic, 2. Pinned Photos on the map, 3. Decisions and docs, 4. Integration checks, Tasks

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 138 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, format, format:check, lint, test, test:all (+3 more)

### Community 139 - "prompts.ts"
Cohesion: 0.29
Nodes (9): createSonnetJudge(), askedFor(), buildL2SystemPrompt(), captionRules(), l2PromptVersion(), l2UserText(), taxonomyText, versioned() (+1 more)

### Community 140 - "revalidate/route.ts"
Cohesion: 0.18
Nodes (11): app, POST(), call(), revalidateTag, hono@4.13.23, bodySchema, createRevalidateClient(), parseRevalidateTags() (+3 more)

### Community 141 - "MODIFIED Requirements"
Cohesion: 0.13
Nodes (14): MODIFIED Requirements, RENAMED Requirements, Requirement: Interactive map, Requirement: Site language interface, Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: Attribution shown, Scenario: Clusters split on zoom (+6 more)

### Community 142 - "capture/location.ts"
Cohesion: 0.28
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 143 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 144 - "database"
Cohesion: 0.25
Nodes (15): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), Moderation(), Props (+7 more)

### Community 145 - "MODIFIED Requirements"
Cohesion: 0.18
Nodes (10): MODIFIED Requirements, Requirement: Caption and Joke, Requirement: L0 deterministic checks, Requirement: L2 detailed judgement, Scenario: A language is missing, Scenario: Bilingual output, Scenario: Elsewhere in Attica is not flagged, Scenario: Invalid output (+2 more)

### Community 146 - "publicSeeder"
Cohesion: 0.29
Nodes (3): publicSeeder(), seed(), seeder

### Community 147 - "Tasks"
Cohesion: 0.22
Nodes (8): 1. Project name and identifiers, 2. City configuration, 4. Analysis, 5. Web app, 6. Docs and spelling, 7. Integration, Tasks, Workflow follow-up

### Community 148 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 149 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 150 - "i18n/index.ts"
Cohesion: 0.24
Nodes (13): siteCopy(), SiteCopy, built, CATALOGUES, Locale, el(), en(), Messages (+5 more)

### Community 151 - "record-fixtures.ts"
Cohesion: 0.29
Nodes (5): city, env, outDir, root, createAnthropicClient()

### Community 152 - "postgres.ts"
Cohesion: 0.16
Nodes (15): CityError, appliedCount(), main(), CLI, TSX, MIGRATION_LOCK_KEY, MigrationSteps, runMigrations() (+7 more)

### Community 153 - "Requirement: Local database is ready before the apps start"
Cohesion: 0.33
Nodes (5): MODIFIED Requirements, Requirement: Local database is ready before the apps start, Scenario: Empty database, Scenario: Migration fails, Spec Delta

### Community 154 - "env-file.ts"
Cohesion: 0.70
Nodes (3): PUBLISHED, readHostEnv(), toHostEnv()

### Community 155 - "fallback.ts"
Cohesion: 0.33
Nodes (5): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageResult

### Community 156 - "fetch-places.sh"
Cohesion: 0.53
Nodes (4): attica(), fetch(), fetch-places.sh script, write()

### Community 158 - "tsup"
Cohesion: 0.40
Nodes (3): core, tsup@^9.0.0, tsup

## Knowledge Gaps
- **24 isolated node(s):** `ADR-0017`, `ADR-0010`, `ADR-0007`, `ADR-0001`, `ADR-0007` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1008 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `ADR-0017`, `ADR-0010`, `ADR-0007` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Why does `worker` connect `web` to `redis`, `services`, `context`, `healthcheck`, `environment`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.1006006006006006 - nodes in this community are weakly interconnected._
- **Why does `@testcontainers/postgresql` connect `postgres.ts` to `devDependencies`, `package.json`, `places-cities.int.test.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._