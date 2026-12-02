# Graph Report - city-notes-localise-owner-screens  (2026-12-02)

## Corpus Check
- 319 files · ~144,132 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .css 12, (none) 9, .geojson 5)

## Summary
- 2300 nodes · 4699 edges · 143 communities (135 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `740349b4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- createDb
- Lint And Build Tooling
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
- database
- owner-account.ts
- locales.ts
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- ADR 0002 PostGIS Postgres as single system of record
- context.ts
- capture-screen.tsx
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- captured-at.ts
- next
- Operations
- scripts
- layout.tsx
- Architecture
- ADDED Requirements
- Development
- architecture.md
- i18n/owner.ts
- run-sample.ts
- schema.ts
- jev.ts
- main.ts
- Tasks
- next
- Requirement: Owner addresses carry the locale
- ref_vitest
- image-route.ts
- public-data.ts
- geocoder.ts
- capture-screen.test.tsx
- queues.ts
- Requirements
- postgres.ts
- ADR 0006 Closed versioned Taxonomy and Attributes
- suggestion-card.test.tsx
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
- volumes
- image.ts
- src/location.ts
- queues-entrypoint.sh
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- Requirement: Internal cache refresh is authenticated
- healthcheck
- review/[id]/page.tsx
- x-common-env
- migrate
- @ra/web
- s3
- owner-review.ts
- Rediculous Athens
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- ADDED Requirements
- Requirement: Secrets via environment
- postgres
- Requirement: Sign-in is rate-limited
- createDb
- feedback.spec.ts
- src/feedback.ts
- health.int.test.ts
- Decisions
- owner.ts
- MODIFIED Requirements
- map.spec.ts
- owner.int.test.ts
- anthropic.ts
- messages
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- platform-infrastructure Specification
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- x-watch-core
- compose.test.ts
- Proposal
- Decisions
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Tasks
- @ra/core
- Design
- revalidate/route.ts
- MODIFIED Requirements
- fetch-places.sh
- database
- MODIFIED Requirements
- Tasks
- Proposal
- Proposal
- i18n/index.ts
- migrate.ts
- Requirement: Local database is ready before the apps start
- env-file.ts

## God Nodes (most connected - your core abstractions)
1. `messages()` - 43 edges
2. `database()` - 39 edges
3. `ownerMessages()` - 34 edges
4. `next` - 34 edges
5. `Glossary` - 31 edges
6. `serverEnv()` - 27 edges
7. `Requirements` - 27 edges
8. `react` - 25 edges
9. `CaptureScreen()` - 24 edges
10. `environment` - 24 edges

## Surprising Connections (you probably didn't know these)
- `1. Localised Owner routes` --references--> `requireOwnerPage()`  [INFERRED]
  openspec/changes/localise-owner-screens/tasks.md → apps/web/lib/owner.ts
- `D6. A neutral place data format` --references--> `seedPlaces()`  [INFERRED]
  openspec/changes/ridiculous/design.md → packages/core/src/places-seed.ts
- `4. Analysis` --references--> `recomputePlace()`  [INFERRED]
  openspec/changes/ridiculous/tasks.md → packages/core/src/location.ts
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts
- `D5. Data in the locale` --references--> `pick()`  [INFERRED]
  openspec/changes/localise-owner-screens/design.md → apps/web/lib/i18n/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (143 total, 8 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (47): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+39 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.11
Nodes (32): public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, ADR 0009 Moderated anonymous feedback board, Feedback board, Cloudflare Turnstile server-side check, voter_id HTTP-only cookie, PK (suggestion_id, voter_id) (+24 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (18): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: One-command local stack, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+10 more)

### Community 4 - "web/package.json"
Cohesion: 0.08
Nodes (24): dependencies, better-auth@1.7.29, bullmq@6.7.10, exifr@^7.1.3, hono@4.13.23, idb@8.0.4, ioredis@^6.1.0, next@16.4.6 (+16 more)

### Community 5 - "createDb"
Cohesion: 0.25
Nodes (8): forgetAttempts(), publicSeeder(), seed(), forgetAttempts(), OwnerAccountError, setOwnerAccount(), main(), createDb()

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "src/env.ts"
Cohesion: 0.19
Nodes (10): CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, url, WebEnv, webEnvSchema (+2 more)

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
Nodes (32): dependencies, @anthropic-ai/sdk@1.16.0, @aws-sdk/client-s3@3.1183.0, bullmq@6.7.10, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1, @ra/core@workspace:* (+24 more)

### Community 13 - "OpenSpec Config"
Cohesion: 0.20
Nodes (9): guidance, context, operations, apply, rules, design, proposal, tasks (+1 more)

### Community 14 - "city-map.tsx"
Cohesion: 0.10
Nodes (29): PinMap(), boundsOf(), Card, CityMap(), CityMapProps, PreviewCard(), MapLogo(), MiniMap() (+21 more)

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
Cohesion: 0.08
Nodes (29): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT, JEV_API_KEY, JEV_BASE_URL (+21 more)

### Community 25 - "database"
Cohesion: 0.16
Nodes (20): GET(), POST(), GET(), register(), g, serverEnv(), feedbackDeps(), readCookie() (+12 more)

### Community 26 - "owner-account.ts"
Cohesion: 0.11
Nodes (26): input, alive(), auth(), core, first, run, signIn(), OwnerAccountResult (+18 more)

### Community 27 - "locales.ts"
Cohesion: 0.17
Nodes (16): Offline(), OfflineNotice(), subscribe(), wanted(), CACHE_PRIVATE, DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES (+8 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.08
Nodes (36): devDependencies, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, jsdom@31.0.1, @playwright/test@1.65.2, serwist@9.6.0 (+28 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.27
Nodes (10): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+2 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.25
Nodes (13): FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate(), LIMIT (+5 more)

### Community 32 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.36
Nodes (7): Redis with AOF and noeviction, ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, Daily L2 cap Redis counter, Redis sliding-window rate limit (3 submissions, 60 votes per IP/hour)

### Community 33 - "context.ts"
Cohesion: 0.13
Nodes (19): neighbourhood, PipelineDeps, StageContext, StageResult, judge(), l2CapKey(), nextUtcDay(), reserveL2Call() (+11 more)

### Community 34 - "capture-screen.tsx"
Cohesion: 0.09
Nodes (37): CaptureScreen(), LocState, NO_COORDINATES, Photo, PinMap, CapturedAtDraft, CapturedAtField(), CoordinateText (+29 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.38
Nodes (6): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Status

### Community 36 - "captured-at.ts"
Cohesion: 0.27
Nodes (11): athensOffsetMs(), athensWallToIso(), CapturedAtCheck, checkCapturedAt(), exifToAthensWall(), instantToAthensWall(), readCapturedAt(), readExifWall() (+3 more)

### Community 37 - "next"
Cohesion: 0.10
Nodes (39): BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog(), Props, byParent(), PlaceFilter() (+31 more)

### Community 38 - "Operations"
Cohesion: 0.13
Nodes (15): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. Verify (_check on go-live_), Authentication dependencies, Deploy, Disaster recovery, Operations (+7 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "layout.tsx"
Cohesion: 0.25
Nodes (7): dynamic, dynamicParams, generateStaticParams, GET, revalidate, @serwist/turbopack@9.6.0, @serwist/turbopack

### Community 41 - "Architecture"
Cohesion: 0.25
Nodes (8): Architecture, Browsing and images, Caching, Configuration and startup, Feedback board, Owner authentication, Packages, Services

### Community 42 - "ADDED Requirements"
Cohesion: 0.09
Nodes (21): ADDED Requirements, Requirement: Pinned Photo interaction, Requirement: Pinned Photos keep the map smooth, Requirement: Pinned Photos on clusters, Requirement: Pinned Photos on the map, Requirement: The map stays uncrowded, Requirement: Tilt looks hand-pinned and stays put, Scenario: A lone marker becomes a photo (+13 more)

### Community 43 - "Development"
Cohesion: 0.11
Nodes (18): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A second stack, Checks, Coming from an older checkout, Database migrations (+10 more)

### Community 44 - "architecture.md"
Cohesion: 0.14
Nodes (8): Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth, Local development is one Compose stack with one env file; production stays per app on Coolify, Authentication is delegated to maintained components, Four place levels, from official boundaries where they exist, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included

### Community 45 - "i18n/owner.ts"
Cohesion: 0.18
Nodes (12): generateMetadata(), Props, SignInPage(), authClient, Failure, message(), SignInForm(), subscribe() (+4 more)

### Community 46 - "run-sample.ts"
Cohesion: 0.12
Nodes (14): anthropic, BASE, { db, pool }, deps, dotenv, env, files, geocodeQueue (+6 more)

### Community 47 - "schema.ts"
Cohesion: 0.08
Nodes (29): env, ADR-0004, place(), Seed, square(), categoryName, cityNote, cityNoteStatus (+21 more)

### Community 48 - "jev.ts"
Cohesion: 0.06
Nodes (35): jpeg(), Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, env, outDir, root, FIX, jev() (+27 more)

### Community 49 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue, redis (+4 more)

### Community 50 - "Tasks"
Cohesion: 0.40
Nodes (4): 1. Localised Owner routes, 2. Greek and English Owner screens, 3. Docs and integration checks, Tasks

### Community 51 - "next"
Cohesion: 0.11
Nodes (17): metadata, OfflineLayout(), viewport, OwnerLayout(), ADR-0017, viewport, PublicLayout(), viewport (+9 more)

### Community 52 - "Requirement: Owner addresses carry the locale"
Cohesion: 0.12
Nodes (15): MODIFIED Requirements, RENAMED Requirements, Requirement: Owner addresses carry the locale, Requirement: Owner screens are available in every Site Language, Requirement: Owner screens show content in the locale, Scenario: A failed action in Greek, Scenario: Address in English, Scenario: Address in Greek (+7 more)

### Community 53 - "ref_vitest"
Cohesion: 0.11
Nodes (23): seedNote(), Db, ingest(), analysisJpegKey(), checkId(), createStorage(), ORIGINAL_EXTS, OriginalExt (+15 more)

### Community 54 - "image-route.ts"
Cohesion: 0.23
Nodes (9): GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), g, storage() (+1 more)

### Community 55 - "public-data.ts"
Cohesion: 0.18
Nodes (19): GET(), GET(), GET(), Browse(), Home(), publicShortLived(), cachedMapFeed(), cachedPlaceOptions() (+11 more)

### Community 56 - "geocoder.ts"
Cohesion: 0.14
Nodes (17): Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, GeocoderError, GeocoderRateLimitError, HOUSE_NUMBER_MAX_M (+9 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.17
Nodes (13): chooseLocated(), choosePhoto(), field(), GeoResult, prefill(), renderScreen(), saveButton(), saved() (+5 more)

### Community 58 - "queues.ts"
Cohesion: 0.06
Nodes (53): Analysis stages, ADR-0003, The path of a City Note, Geocoder, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, answer (+45 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (30): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Official Quarters and Neighbourhoods in the City of Athens (+22 more)

### Community 60 - "postgres.ts"
Cohesion: 0.11
Nodes (11): CONFIG, lines, space, type, violations, script, valid, core (+3 more)

### Community 61 - "ADR 0006 Closed versioned Taxonomy and Attributes"
Cohesion: 0.39
Nodes (7): Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core, Taxonomy v1 (20 Categories + other, unclassifiable), Category, Origin, Taxonomy

### Community 62 - "suggestion-card.test.tsx"
Cohesion: 0.29
Nodes (5): @testing-library/jest-dom@^8.0.0, @testing-library/react@16.3.3, BoardItem, @testing-library/jest-dom, @testing-library/react

### Community 64 - "queries.ts"
Cohesion: 0.11
Nodes (24): Context, D5. The migrator seeds city, languages and places, PlaceLevel, detailColumns, filterConditions(), getPublicCityNote(), MAP_MAX_POINTS, MapFeature (+16 more)

### Community 65 - "@ra/worker"
Cohesion: 0.33
Nodes (6): Address lookups, Commands, Configuration, Dependencies, Health check, @ra/worker

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "feedback.int.test.ts"
Cohesion: 0.17
Nodes (12): approved(), deps(), freshIp(), vote(), votesOf(), listModeration(), TurnstileVerifier, RateLimiter (+4 more)

### Community 70 - "ADDED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.16
Nodes (21): Detail(), generateMetadata(), NotePage(), Props, MiniMapLazy, categoryLabel(), imgSrcSet(), Tile() (+13 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.17
Nodes (10): serwist, WorkerGlobalScope, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_PAGE_PATH, OWNER_AND_WRITE_PATHS (+2 more)

### Community 75 - "volumes"
Cohesion: 0.50
Nodes (4): volumes, pgdata, redisdata, s3data

### Community 76 - "image.ts"
Cohesion: 0.15
Nodes (16): ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised(), perceptualHash() (+8 more)

### Community 77 - "src/location.ts"
Cohesion: 0.10
Nodes (36): AreaName, GeocodeResult, Database, moveLocation(), namedArea(), NEAR_BOUNDARY_M, NO_ADDRESS, Official (+28 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.09
Nodes (23): { db, pool }, env, geocodeQueue, queue, redis, seeded, storage, JudgeModel (+15 more)

### Community 82 - "context"
Cohesion: 0.29
Nodes (10): context, target, build, build, build, build, x-dev, build (+2 more)

### Community 83 - "s3-buckets"
Cohesion: 0.20
Nodes (10): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, S3_BUCKET_PHOTOS, depends_on, entrypoint, environment, image (+2 more)

### Community 85 - "Requirement: Internal cache refresh is authenticated"
Cohesion: 0.67
Nodes (3): Requirement: Internal cache refresh is authenticated, Scenario: Request without the secret, Scenario: Worker refreshes the cache

### Community 86 - "healthcheck"
Cohesion: 0.40
Nodes (10): interval, retries, start_interval, start_period, test, timeout, healthcheck, healthcheck (+2 more)

### Community 87 - "review/[id]/page.tsx"
Cohesion: 0.11
Nodes (36): CapturePage(), generateMetadata(), GuardedCapture(), Props, FeedbackModerationPage(), generateMetadata(), Moderation(), Props (+28 more)

### Community 89 - "x-common-env"
Cohesion: 0.20
Nodes (10): x-common-env, DATABASE_URL, REDIS_URL, REVALIDATE_SECRET, S3_ACCESS_KEY_ID, S3_BUCKET_PHOTOS, S3_ENDPOINT, S3_FORCE_PATH_STYLE (+2 more)

### Community 90 - "migrate"
Cohesion: 0.15
Nodes (13): postgres, DATABASE_URL, OWNER_EMAIL, OWNER_PASSWORD, command, depends_on, environment, init (+5 more)

### Community 91 - "@ra/web"
Cohesion: 0.33
Nodes (6): Commands, Configuration, Dependencies, Layout, @ra/web, Routes

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.13
Nodes (18): ActionResult, baseQuery(), blankToNull(), getReviewNote(), LOW_FAMILY_CONFIDENCE, NO_GENERATED, NO_TRIAGE, normalise() (+10 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): Deployment, Documentation, Quickstart, Rediculous Athens, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "ADDED Requirements"
Cohesion: 0.10
Nodes (20): ADDED Requirements, Requirement: Language switch on Owner screens, Requirement: Offline page follows the language, Requirement: Owner addresses carry the locale, Requirement: Owner pages stay private in every locale, Requirement: Owner screens are available in Greek and English, Requirement: Owner screens show content in the locale, Scenario: A failed action in Greek (+12 more)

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
Cohesion: 0.23
Nodes (6): storage, OWNER, OWNER_STATE, seeder, envExample, rateLimit

### Community 102 - "feedback.spec.ts"
Cohesion: 0.21
Nodes (8): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, suggestion, suggestionVote, @playwright/test

### Community 103 - "src/feedback.ts"
Cohesion: 0.09
Nodes (27): POST(), STATUS, State, Turnstile, Window, clientIp(), ADR-0001, ADR-0009 (+19 more)

### Community 104 - "health.int.test.ts"
Cohesion: 0.30
Nodes (5): probe(), startHealthServer(), checkHealth(), HealthReport, withTimeout()

### Community 106 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1: A capped set of HTML markers over the existing layers, D2: Selection is a pure function run when the map is idle, D3: Cluster photos use a `best` cluster property, D4: Hide the dot with feature state, once the photo has loaded, D5: Sizes come from the Utopia scale and the map's width, D6: Events and accessibility, Decisions (+4 more)

### Community 107 - "owner.ts"
Cohesion: 0.37
Nodes (10): body, PATCH(), POST(), privateNoStore(), ownerGuard(), analysisQueue(), g, geocodeQueue() (+2 more)

### Community 108 - "MODIFIED Requirements"
Cohesion: 0.11
Nodes (17): MODIFIED Requirements, Requirement: Captured at for chosen photos, Requirement: Installable PWA, Requirement: Optional Remark, Requirement: Out-of-area warning for manual coordinates, Requirement: Upload validation, Scenario: Athens app title, Scenario: Future date (+9 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 112 - "owner.int.test.ts"
Cohesion: 0.13
Nodes (13): handleAuth(), ownerAuth(), actions, Module, OWNER, ownerPages, ownerRoutes, pages (+5 more)

### Community 113 - "anthropic.ts"
Cohesion: 0.08
Nodes (36): ADR-0005, ADR-0006, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT (+28 more)

### Community 114 - "messages"
Cohesion: 0.09
Nodes (35): generateMetadata(), Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one() (+27 more)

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

### Community 130 - "x-watch-core"
Cohesion: 0.40
Nodes (5): x-watch-core, action, ignore, path, target

### Community 132 - "compose.test.ts"
Cohesion: 0.25
Nodes (5): apps, compose, composeText, example, root

### Community 133 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 134 - "Decisions"
Cohesion: 0.14
Nodes (13): D1. `cities.config.ts` at the repository root, D2. Web is built for a city; worker and migrator read it at run time, D3. A language pack plus a list in the entry, D4. Per-language values become JSONB, D6. A neutral place data format, D7. Prompts and judgement schema are built from the city, D8. Rename `ra` and "Rediculous" identifiers, D9. Records (+5 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.24
Nodes (12): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter (+4 more)

### Community 136 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Placement logic, 2. Pinned Photos on the map, 3. Decisions and docs, 4. Integration checks, Tasks

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, Database, Exports, Layout, Place data and licences, @ra/core, Tests

### Community 139 - "Design"
Cohesion: 0.33
Nodes (5): Context, Design, Goals / Non-Goals, Migration Plan, Risks / Trade-offs

### Community 140 - "revalidate/route.ts"
Cohesion: 0.22
Nodes (9): app, POST(), call(), revalidateTag, bodySchema, createRevalidateClient(), parseRevalidateTags(), REVALIDATE_PATH (+1 more)

### Community 141 - "MODIFIED Requirements"
Cohesion: 0.15
Nodes (12): MODIFIED Requirements, RENAMED Requirements, Requirement: Interactive map, Requirement: Site language interface, Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: Attribution shown, Scenario: Clusters split on zoom (+4 more)

### Community 143 - "fetch-places.sh"
Cohesion: 0.70
Nodes (4): attica(), fetch(), fetch-places.sh script, write()

### Community 144 - "database"
Cohesion: 0.20
Nodes (22): approve(), done(), merge(), reject(), saveRoadmap(), back(), field(), hide() (+14 more)

### Community 145 - "MODIFIED Requirements"
Cohesion: 0.20
Nodes (9): MODIFIED Requirements, Requirement: Caption and Joke, Requirement: L0 deterministic checks, Requirement: L2 detailed judgement, Scenario: A language is missing, Scenario: Bilingual output, Scenario: Invalid output, Scenario: Near-duplicate is flagged, not merged (+1 more)

### Community 147 - "Tasks"
Cohesion: 0.20
Nodes (9): 1. Project name and identifiers, 2. City configuration, 3. Languages and data model, 4. Analysis, 5. Web app, 6. Docs and spelling, 7. Integration, Tasks (+1 more)

### Community 148 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 149 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 150 - "i18n/index.ts"
Cohesion: 0.36
Nodes (6): CATALOGUES, formatTime(), INTL_LOCALE, el, en, Messages

### Community 152 - "migrate.ts"
Cohesion: 0.43
Nodes (5): globalSetup(), appliedCount(), main(), MIGRATION_LOCK_KEY, runMigrations()

### Community 153 - "Requirement: Local database is ready before the apps start"
Cohesion: 0.33
Nodes (5): MODIFIED Requirements, Requirement: Local database is ready before the apps start, Scenario: Empty database, Scenario: Migration fails, Spec Delta

### Community 154 - "env-file.ts"
Cohesion: 0.53
Nodes (3): PUBLISHED, readHostEnv(), toHostEnv()

## Knowledge Gaps
- **24 isolated node(s):** `ADR-0017`, `ADR-0017`, `ADR-0006`, `ADR-0009`, `ADR-0005` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 951 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `postgres`, `web`, `architecture.md`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `ADR-0017`, `ADR-0017`, `ADR-0006` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Why does `yaml` connect `core/package.json` to `compose.test.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.1092436974789916 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `capture-screen.tsx`, `web/package.json`, `next`, `src/feedback.ts`, `notes/[id]/page.tsx`, `cache-headers.ts`, `revalidate/route.ts`, `i18n/owner.ts`, `database`, `owner.int.test.ts`, `messages`, `public-data.ts`, `review/[id]/page.tsx`, `database`, `locales.ts`, `devDependencies`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._