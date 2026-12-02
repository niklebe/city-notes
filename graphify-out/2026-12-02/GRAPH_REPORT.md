# Graph Report - city-notes  (2026-12-02)

## Corpus Check
- 309 files · ~138,444 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .css 11, (none) 8, .geojson 5)

## Summary
- 2250 nodes · 4465 edges · 156 communities (147 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `99a392b8`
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
- owner-auth.int.test.ts
- capture-screen.tsx
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- ADR 0009 Moderated anonymous feedback board
- context.ts
- CaptureScreen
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
- flow.ts
- gen-utopia.mjs
- run-sample.ts
- jev.ts
- main.ts
- react
- next
- filters.ts
- ref_vitest
- adapters.test.ts
- public-data.ts
- geocoder.ts
- capture-screen.test.tsx
- queues.ts
- Requirements
- postgres.ts
- sw.ts
- review/[id]/page.tsx
- queries.ts
- settle.ts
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
- places-seed.ts
- lib/feedback.ts
- recomputePlace
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- ~offline/page.tsx
- Requirement: Internal cache refresh is authenticated
- healthcheck
- src/feedback.ts
- downscale.ts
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
- sign-in-form.tsx
- Decisions
- owner.ts
- MODIFIED Requirements
- map.spec.ts
- owner-account.int.test.ts
- [lang]/feedback/page.tsx
- owner.int.test.ts
- anthropic.ts
- vote-button.tsx
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- platform-infrastructure Specification
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- transliterate.ts
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- x-watch-core
- src/location.ts
- compose.test.ts
- Proposal
- Decisions
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Tasks
- @ra/core
- places-seed.int.test.ts
- Decisions
- revalidate/route.ts
- MODIFIED Requirements
- ADR 0007 Photos in private Hetzner bucket served through web app
- fetch-places.sh
- database
- MODIFIED Requirements
- ModelError
- Tasks
- Proposal
- Proposal
- i18n/index.ts
- record-fixtures.ts
- migrate.ts
- Requirement: Local database is ready before the apps start
- env-file.ts
- capture/page.tsx

## God Nodes (most connected - your core abstractions)
1. `database()` - 39 edges
2. `messages()` - 33 edges
3. `Glossary` - 31 edges
4. `next` - 30 edges
5. `serverEnv()` - 27 edges
6. `Requirements` - 27 edges
7. `environment` - 24 edges
8. `react` - 23 edges
9. `cityNote` - 23 edges
10. `CLAUDE.md project instructions` - 22 edges

## Surprising Connections (you probably didn't know these)
- `D5. The migrator seeds city, languages and places` --references--> `tsQuery()`  [INFERRED]
  openspec/changes/ridiculous/design.md → packages/core/src/browse/queries.ts
- `D6. A neutral place data format` --references--> `seedPlaces()`  [INFERRED]
  openspec/changes/ridiculous/design.md → packages/core/src/places-seed.ts
- `4. Analysis` --references--> `recomputePlace()`  [INFERRED]
  openspec/changes/ridiculous/tasks.md → packages/core/src/location.ts
- `D2. Routing` --references--> `isLocale()`  [INFERRED]
  openspec/changes/localise-owner-screens/design.md → apps/web/lib/i18n/locales.ts
- `D2. Routing` --references--> `negotiateLocale()`  [INFERRED]
  openspec/changes/localise-owner-screens/design.md → apps/web/lib/i18n/locales.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (156 total, 9 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (47): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+39 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.14
Nodes (26): public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, Analysis, Attribute, Caption, Captured at (+18 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (18): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: One-command local stack, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+10 more)

### Community 4 - "web/package.json"
Cohesion: 0.09
Nodes (23): dependencies, better-auth@1.7.29, bullmq@6.7.10, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, next@16.4.6, pg@^8.23.1 (+15 more)

### Community 5 - "createDb"
Cohesion: 0.24
Nodes (11): globalSetup(), input, OwnerAccountError, OwnerAccountResult, setOwnerAccount(), ADR-0014, createOwner(), OWNER_PASSWORD_MIN_LENGTH (+3 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (42): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+34 more)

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
Nodes (31): PinMap, PinMap(), PinMapProps, boundsOf(), Card, CityMap(), CityMapProps, PreviewCard() (+23 more)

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
Cohesion: 0.24
Nodes (11): register(), g, serverEnv(), feedbackDeps(), VOTER_COOKIE, g, readyRedis(), redis() (+3 more)

### Community 26 - "owner-auth.int.test.ts"
Cohesion: 0.16
Nodes (14): handleAuth(), ownerAuth(), createOwnerAuth(), DISABLED_AUTH_PATHS, call(), served(), sessionFor(), signIn() (+6 more)

### Community 27 - "capture-screen.tsx"
Cohesion: 0.28
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.07
Nodes (38): devDependencies, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2 (+30 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.27
Nodes (10): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+2 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.18
Nodes (17): LocState, NO_COORDINATES, Photo, PIN_REASON, CoordinateText, FIELDS, ManualLocation(), Point (+9 more)

### Community 32 - "ADR 0009 Moderated anonymous feedback board"
Cohesion: 0.16
Nodes (16): Redis with AOF and noeviction, ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, Daily L2 cap Redis counter, ADR 0009 Moderated anonymous feedback board, Feedback board (+8 more)

### Community 33 - "context.ts"
Cohesion: 0.16
Nodes (19): JudgementResult, cityNote, neighbourhood, PipelineConfig, PipelineDeps, StageContext, StageResult, StatusValue (+11 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.26
Nodes (15): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+7 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (9): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core (+1 more)

### Community 36 - "captured-at.ts"
Cohesion: 0.17
Nodes (16): CapturedAtDraft, CapturedAtField(), HINT, PROBLEM, athensOffsetMs(), athensWallToIso(), CapturedAtCheck, CapturedAtPrefill (+8 more)

### Community 37 - "next"
Cohesion: 0.19
Nodes (19): BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog(), Props, byParent(), PlaceFilter() (+11 more)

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
Nodes (9): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth, Local development is one Compose stack with one env file; production stays per app on Coolify, Authentication is delegated to maintained components (+1 more)

### Community 45 - "flow.ts"
Cohesion: 0.28
Nodes (13): sweepAddresses(), createAnalysisWorker(), HANDLERS, LIVE_STATES, pendingStage(), runStage(), stageContext(), STUCK_AFTER_MS (+5 more)

### Community 46 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 47 - "run-sample.ts"
Cohesion: 0.07
Nodes (28): ADR-0004, anthropic, BASE, { db, pool }, deps, dotenv, env, files (+20 more)

### Community 48 - "jev.ts"
Cohesion: 0.16
Nodes (10): Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), JEV_MAX_SIDE, JEV_MIN_SIDE, Normalised, parseJevAnswers() (+2 more)

### Community 49 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue, redis (+4 more)

### Community 50 - "react"
Cohesion: 0.15
Nodes (13): metadata, RootLayout(), viewport, metadata, OwnerHome(), OwnerPage(), PwaProvider(), requireOwnerPage() (+5 more)

### Community 51 - "next"
Cohesion: 0.14
Nodes (16): generateMetadata(), PublicLayout(), viewport, LocaleSwitch(), Props, Switch(), DEFAULT_LOCALE, LOCALE_COOKIE (+8 more)

### Community 52 - "filters.ts"
Cohesion: 0.10
Nodes (31): ADR-0006, first(), oneOf(), PARAM, ParamSource, parseBBox(), parseFilters(), rawQ() (+23 more)

### Community 53 - "ref_vitest"
Cohesion: 0.08
Nodes (35): GET(), storage, seedNote(), notFound(), serveVariant(), ADR-0007, variantKeyFor(), g (+27 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.21
Nodes (8): jpeg(), FIX, jev(), sleep(), TriageOutcome, triageWithFallback(), createJevTriage(), TriageModel

### Community 55 - "public-data.ts"
Cohesion: 0.19
Nodes (16): GET(), GET(), GET(), Browse(), Home(), publicShortLived(), cachedMapFeed(), cachedPlaceOptions() (+8 more)

### Community 56 - "geocoder.ts"
Cohesion: 0.13
Nodes (18): AreaName, Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, Geocoder, GeocoderError (+10 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.22
Nodes (10): chooseLocated(), choosePhoto(), field(), GeoResult, prefill(), renderScreen(), saveButton(), saved() (+2 more)

### Community 58 - "queues.ts"
Cohesion: 0.06
Nodes (37): { db, pool }, env, geocodeQueue, queue, redis, seeded, storage, analysisQueue() (+29 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (30): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Official Quarters and Neighbourhoods in the City of Athens (+22 more)

### Community 60 - "postgres.ts"
Cohesion: 0.11
Nodes (11): script, valid, core, CLI, TSX, lookups, MIGRATIONS_DIR, POSTGIS_IMAGE (+3 more)

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "review/[id]/page.tsx"
Cohesion: 0.14
Nodes (21): addressState(), Detail(), DONE, ERRORS, Facts(), metadata, pct(), ReviewDetailPage() (+13 more)

### Community 64 - "queries.ts"
Cohesion: 0.09
Nodes (31): ids(), place(), Seed, square(), EMPTY_FILTERS, PLACE_LEVELS, PlaceLevel, countWall() (+23 more)

### Community 65 - "settle.ts"
Cohesion: 0.13
Nodes (18): Address lookups, Analysis stages, Commands, Configuration, Dependencies, Health check, @ra/worker, cacheTags() (+10 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "feedback.int.test.ts"
Cohesion: 0.16
Nodes (13): approveSuggestion(), approved(), deps(), freshIp(), vote(), votesOf(), listModeration(), setStatus() (+5 more)

### Community 70 - "ADDED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.18
Nodes (19): Detail(), generateMetadata(), NotePage(), Props, MiniMapLazy, categoryLabel(), imgSrcSet(), Tile() (+11 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.21
Nodes (8): CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, nextConfig

### Community 75 - "volumes"
Cohesion: 0.50
Nodes (4): volumes, pgdata, redisdata, s3data

### Community 76 - "image.ts"
Cohesion: 0.13
Nodes (17): retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised() (+9 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.23
Nodes (15): 3. Languages and data model, Collection, DEFAULT_SEED_DIR, Feature, load(), merged(), ordinalEn(), Quarter (+7 more)

### Community 78 - "lib/feedback.ts"
Cohesion: 0.19
Nodes (15): POST(), STATUS, GET(), POST(), clientIp(), ADR-0001, readCookie(), voterCookieHeader() (+7 more)

### Community 79 - "recomputePlace"
Cohesion: 0.25
Nodes (6): publicSeeder(), seed(), Four place levels, from official boundaries where they exist, The path of a City Note, officialPlaces(), recomputePlace()

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.14
Nodes (17): JudgementOutput, attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll() (+9 more)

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

### Community 87 - "src/feedback.ts"
Cohesion: 0.22
Nodes (15): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), metadata, Moderation() (+7 more)

### Community 88 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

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
Nodes (19): ActionResult, baseQuery(), blankToNull(), countReviewQueue(), filterWhere(), getReviewNote(), listReviewQueue(), LOW_FAMILY_CONFIDENCE (+11 more)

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
Cohesion: 0.22
Nodes (7): OWNER, OWNER_STATE, env, seeder, forgetAttempts(), envExample, rateLimit

### Community 102 - "feedback.spec.ts"
Cohesion: 0.25
Nodes (8): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, suggestion, suggestionVote, @playwright/test

### Community 103 - "src/feedback.ts"
Cohesion: 0.14
Nodes (17): State, Turnstile, Window, ADR-0009, BODY_MAX, clean(), DISPLAY_NAME_MAX, ModerationItem (+9 more)

### Community 104 - "health.int.test.ts"
Cohesion: 0.24
Nodes (7): GET(), probe(), startHealthServer(), checkHealth(), HealthReport, withTimeout(), startRedis()

### Community 105 - "sign-in-form.tsx"
Cohesion: 0.24
Nodes (7): metadata, SignInPage(), authClient, Failure, message(), SignInForm(), subscribe()

### Community 106 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1: A capped set of HTML markers over the existing layers, D2: Selection is a pure function run when the map is idle, D3: Cluster photos use a `best` cluster property, D4: Hide the dot with feature state, once the photo has loaded, D5: Sizes come from the Utopia scale and the map's width, D6: Events and accessibility, Decisions (+4 more)

### Community 107 - "owner.ts"
Cohesion: 0.34
Nodes (11): body, PATCH(), POST(), privateNoStore(), hasSession(), isOwner(), ownerGuard(), UnauthorizedError (+3 more)

### Community 108 - "MODIFIED Requirements"
Cohesion: 0.11
Nodes (17): MODIFIED Requirements, Requirement: Captured at for chosen photos, Requirement: Installable PWA, Requirement: Optional Remark, Requirement: Out-of-area warning for manual coordinates, Requirement: Upload validation, Scenario: Athens app title, Scenario: Future date (+9 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 110 - "owner-account.int.test.ts"
Cohesion: 0.23
Nodes (10): alive(), auth(), core, first, run, signIn(), account, session (+2 more)

### Community 111 - "[lang]/feedback/page.tsx"
Cohesion: 0.20
Nodes (15): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+7 more)

### Community 112 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 113 - "anthropic.ts"
Cohesion: 0.10
Nodes (23): ADR-0005, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, l2UserText() (+15 more)

### Community 114 - "vote-button.tsx"
Cohesion: 0.19
Nodes (11): SuggestionCard(), emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted (+3 more)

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

### Community 123 - "transliterate.ts"
Cohesion: 0.22
Nodes (11): latin(), namedArea(), BEFORE_V_OR_F, GAMMA_PAIRS, joined(), Letter, letters(), SINGLE (+3 more)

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

### Community 131 - "src/location.ts"
Cohesion: 0.24
Nodes (8): GeocodeResult, Database, NEAR_BOUNDARY_M, NO_ADDRESS, Official, Tx, ATHENS_SLUG, LOOKUP_SOURCE

### Community 132 - "compose.test.ts"
Cohesion: 0.25
Nodes (5): apps, compose, composeText, example, root

### Community 133 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 134 - "Decisions"
Cohesion: 0.12
Nodes (15): Context, D1. `cities.config.ts` at the repository root, D2. Web is built for a city; worker and migrator read it at run time, D3. A language pack plus a list in the entry, D4. Per-language values become JSONB, D5. The migrator seeds city, languages and places, D6. A neutral place data format, D7. Prompts and judgement schema are built from the city (+7 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (8): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Status

### Community 136 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Placement logic, 2. Pinned Photos on the map, 3. Decisions and docs, 4. Integration checks, Tasks

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, Database, Exports, Layout, Place data and licences, @ra/core, Tests

### Community 138 - "places-seed.int.test.ts"
Cohesion: 0.28
Nodes (7): district, municipality, quarter, insert(), nowhere, placeAt(), placesOf()

### Community 139 - "Decisions"
Cohesion: 0.14
Nodes (13): Context, D1. Two root layouts, both under `[lang]`, D2. Routing, D3. Cache rules exclude Owner paths from the public ones, D4. Copy in the message catalogues, D5. Data in the locale, D6. Language switch, D7. One offline page that picks its language (+5 more)

### Community 140 - "revalidate/route.ts"
Cohesion: 0.18
Nodes (11): app, POST(), call(), revalidateTag, hono@4.13.23, bodySchema, createRevalidateClient(), parseRevalidateTags() (+3 more)

### Community 141 - "MODIFIED Requirements"
Cohesion: 0.15
Nodes (12): MODIFIED Requirements, RENAMED Requirements, Requirement: Interactive map, Requirement: Site language interface, Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: Attribution shown, Scenario: Clusters split on zoom (+4 more)

### Community 142 - "ADR 0007 Photos in private Hetzner bucket served through web app"
Cohesion: 0.53
Nodes (5): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket, Fixed WebP variants 320/800/1600 (EXIF stripped)

### Community 143 - "fetch-places.sh"
Cohesion: 0.70
Nodes (4): attica(), fetch(), fetch-places.sh script, write()

### Community 144 - "database"
Cohesion: 0.40
Nodes (10): field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), database(), applyOverrides() (+2 more)

### Community 145 - "MODIFIED Requirements"
Cohesion: 0.20
Nodes (9): MODIFIED Requirements, Requirement: Caption and Joke, Requirement: L0 deterministic checks, Requirement: L2 detailed judgement, Scenario: A language is missing, Scenario: Bilingual output, Scenario: Invalid output, Scenario: Near-duplicate is flagged, not merged (+1 more)

### Community 146 - "ModelError"
Cohesion: 0.25
Nodes (8): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), classifyHttp(), call(), normaliseJevResponse(), prepareJevImage(), ModelError

### Community 147 - "Tasks"
Cohesion: 0.22
Nodes (8): 1. Project name and identifiers, 2. City configuration, 4. Analysis, 5. Web app, 6. Docs and spelling, 7. Integration, Tasks, Workflow follow-up

### Community 148 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 149 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 150 - "i18n/index.ts"
Cohesion: 0.52
Nodes (4): CATALOGUES, el, en, Messages

### Community 151 - "record-fixtures.ts"
Cohesion: 0.29
Nodes (5): env, outDir, root, createAnthropicClient(), createHaikuTriage()

### Community 152 - "migrate.ts"
Cohesion: 0.48
Nodes (4): appliedCount(), main(), MIGRATION_LOCK_KEY, runMigrations()

### Community 153 - "Requirement: Local database is ready before the apps start"
Cohesion: 0.33
Nodes (5): MODIFIED Requirements, Requirement: Local database is ready before the apps start, Scenario: Empty database, Scenario: Migration fails, Spec Delta

### Community 154 - "env-file.ts"
Cohesion: 0.53
Nodes (3): PUBLISHED, readHostEnv(), toHostEnv()

### Community 155 - "capture/page.tsx"
Cohesion: 0.67
Nodes (3): CapturePage(), GuardedCapture(), metadata

## Knowledge Gaps
- **22 isolated node(s):** `ADR-0007`, `ADR-0005`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `ADR-0001` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 940 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `postgres`, `web`, `architecture.md`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `ADR-0007`, `ADR-0005`, `../../tsconfig.base.json` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `web/package.json`, `revalidate/route.ts`, `database`, `owner-auth.int.test.ts`, `devDependencies`, `manual-location.tsx`, `next`, `react`, `public-data.ts`, `review/[id]/page.tsx`, `notes/[id]/page.tsx`, `cache-headers.ts`, `lib/feedback.ts`, `src/feedback.ts`, `src/feedback.ts`, `health.int.test.ts`, `sign-in-form.tsx`, `owner.ts`, `[lang]/feedback/page.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._
- **Why does `yaml` connect `core/package.json` to `compose.test.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._