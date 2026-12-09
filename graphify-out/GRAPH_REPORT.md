# Graph Report - city-notes  (2026-12-09)

## Corpus Check
- 346 files · ~168,482 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 32 file(s) not represented in the graph (top: .css 13, .geojson 9, (none) 8)

## Summary
- 2600 nodes · 5452 edges · 167 communities (156 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `7ca2e7d1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- pinned-photos.ts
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
- mini-map.tsx
- createDb
- ADDED Requirements
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- with
- context.ts
- CaptureScreen
- src/city.ts
- captured-at.ts
- filters.ts
- Operations
- scripts
- [path]/route.ts
- schema.ts
- src/feedback.ts
- Development
- architecture.md
- review/[id]/page.tsx
- run-sample.ts
- src/location.ts
- jev.ts
- main.ts
- ref_vitest
- Requirements
- Requirements
- postgres.ts
- image-route.ts
- queries.ts
- geocoder.ts
- capture-screen.test.tsx
- flow.ts
- Requirements
- prompts.ts
- record-fixtures.ts
- Requirement: Photo grid wall
- messages
- settle.ts
- redis
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- ADDED Requirements
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- fallback.ts
- image.ts
- places-seed.ts
- queues-entrypoint.sh
- publish-image.yml
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- Requirements
- Requirement: Internal cache refresh is authenticated
- healthcheck
- lib/owner.ts
- privateNoStore
- database
- migrate
- ADDED Requirements
- s3
- owner-review.ts
- Rediculous Athens
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- locales.ts
- Requirement: Secrets via environment
- postgres
- Requirement: Sign-in is rate-limited
- review.spec.ts
- capture-screen.tsx
- compose.test.ts
- pinned-photo.tsx
- devDependencies
- ADR 0002 PostGIS Postgres as single system of record
- web/package.json
- package.json
- map.spec.ts
- scripts
- public-data.ts
- Deployment guide
- taxonomy.ts
- devDependencies
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- Requirement: Production images are built by CI
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- Proposal
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- compose.yaml
- types.ts
- Proposal
- downscale.ts
- convert-places.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- @city-notes/worker
- ADR 0007 Photos in private Hetzner bucket served through web app
- serverEnv
- Design
- capture/location.ts
- gen-utopia.mjs
- Requirement: Text search
- Requirement: Interactive map
- ref_drizzle_orm
- Requirement: Photo wall
- Tasks
- Requirement: Pinned Photos on the map
- i18n/index.ts
- Requirement: The map stays uncrowded
- Requirement: City Note detail page
- Requirement: Filters
- tsup
- Requirement: Map and wall are linked
- fetch-places.sh
- Requirement: Pinned Photo interaction
- Design
- Requirement: Pinned Photos on clusters
- Requirement: Tilt looks hand-pinned and stays put
- Tasks
- scripts
- @types/node@^20
- Requirement: Light and dark basemap
- Requirement: Pinned Photos keep the map smooth
- esbuild@^0.28.2

## God Nodes (most connected - your core abstractions)
1. `messages()` - 47 edges
2. `database()` - 41 edges
3. `ownerMessages()` - 35 edges
4. `next` - 34 edges
5. `Glossary` - 31 edges
6. `Requirements` - 28 edges
7. `serverEnv()` - 27 edges
8. `react` - 26 edges
9. `cityNote` - 26 edges
10. `environment` - 25 edges

## Surprising Connections (you probably didn't know these)
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts
- `The path of a City Note` --references--> `recomputePlace()`  [INFERRED]
  docs/architecture.md → packages/core/src/location.ts
- `Analysis stages` --references--> `sweep()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/flow.ts
- `Analysis stages` --references--> `ingest()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/ingest.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (167 total, 11 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+40 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.16
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, pnpm workspace (apps/web, apps/worker, packages/core), OpenSpec change redefine-project-foundation, ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core

### Community 2 - "Glossary"
Cohesion: 0.12
Nodes (30): Rediculous Athens, Attributes v1 (9 yes/no/unsure), voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption, Captured at, Category (+22 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (17): platform-infrastructure Specification, Purpose, Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: Originals are private, variants are public (+9 more)

### Community 4 - "web/package.json"
Cohesion: 0.08
Nodes (24): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, exifr@^7.1.3, hono@4.13.23, idb@8.0.4, ioredis@^6.1.0 (+16 more)

### Community 5 - "pinned-photos.ts"
Cohesion: 0.09
Nodes (30): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), Candidate, COVER_SHARE, GAP (+22 more)

### Community 6 - "eslint.config.mjs"
Cohesion: 0.17
Nodes (7): eslintConfig, eslint-config-prettier@^10.1.9, @eslint/js@^9, typescript-eslint@^8.74.0, eslint-config-prettier, @eslint/js, typescript-eslint

### Community 7 - "src/env.ts"
Cohesion: 0.20
Nodes (9): CommonEnv, EnvError, parseEnv(), common, url, WebEnv, webEnvSchema, WorkerEnv (+1 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (49): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+41 more)

### Community 9 - "Web TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "core/package.json"
Cohesion: 0.10
Nodes (25): dependencies, @anthropic-ai/sdk@1.16.0, @aws-sdk/client-s3@3.1183.0, better-auth@1.7.29, bullmq@6.7.10, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1 (+17 more)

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
Cohesion: 0.13
Nodes (25): boundsOf(), Card, CityMap(), CityMapProps, keepOutRects(), lngLatOf(), Ranked, unique() (+17 more)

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
Cohesion: 0.15
Nodes (13): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Performance on phones, Requirement: Place filters, Requirement: Public visibility rule, Requirement: Site language interface, Requirements (+5 more)

### Community 24 - "environment"
Cohesion: 0.07
Nodes (34): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, CITY, DATABASE_URL, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT (+26 more)

### Community 25 - "mini-map.tsx"
Cohesion: 0.16
Nodes (14): PinMap(), PinMapProps, MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark(), PIN_START (+6 more)

### Community 26 - "createDb"
Cohesion: 0.06
Nodes (49): { db, pool }, ids, stamp, globalSetup(), signInAsOwner(), TINY_JPEG, forgetAttempts(), OWNER (+41 more)

### Community 27 - "ADDED Requirements"
Cohesion: 0.07
Nodes (29): ADDED Requirements, MODIFIED Requirements, REMOVED Requirements, Requirement: Details are addressable, Requirement: Details modal on phones, Requirement: Details panel on wide screens, Requirement: Map and wall are linked, Requirement: Photo wall (+21 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.10
Nodes (21): devDependencies, drizzle-orm@0.45.4, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2, serwist@9.6.0, sharp@^0.35.6, @testing-library/jest-dom@^8.0.0 (+13 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.17
Nodes (15): CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction, web (Next.js app) (+7 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.25
Nodes (13): FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate(), LIMIT (+5 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (46): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+38 more)

### Community 33 - "context.ts"
Cohesion: 0.21
Nodes (13): JudgementResult, StageContext, StageResult, judge(), l2CapKey(), nextUtcDay(), reserveL2Call(), L1_SKIP_MODEL (+5 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.24
Nodes (16): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+8 more)

### Community 35 - "src/city.ts"
Cohesion: 0.12
Nodes (23): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, BoundingBox, City, CityConfig, cityEntrySchema, cityIds(), code (+15 more)

### Community 36 - "captured-at.ts"
Cohesion: 0.28
Nodes (11): checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs(), readCapturedAt(), readExifWall(), FILE_DATE (+3 more)

### Community 37 - "filters.ts"
Cohesion: 0.24
Nodes (14): EMPTY_FILTERS, Filters, first(), oneOf(), ParamSource, parseBBox(), parseFilters(), rawQ() (+6 more)

### Community 38 - "Operations"
Cohesion: 0.15
Nodes (13): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+5 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "[path]/route.ts"
Cohesion: 0.25
Nodes (7): dynamic, dynamicParams, generateStaticParams, GET, revalidate, @serwist/turbopack@9.6.0, @serwist/turbopack

### Community 41 - "schema.ts"
Cohesion: 0.07
Nodes (33): PLACES_DIR, ADR-0004, categoryName, cityNoteStatus, deployment, district, judgementConfidence, locationSource (+25 more)

### Community 42 - "src/feedback.ts"
Cohesion: 0.07
Nodes (48): POST(), STATUS, GET(), POST(), privateNoStore(), clientIp(), ADR-0001, feedbackDeps() (+40 more)

### Community 43 - "Development"
Cohesion: 0.10
Nodes (20): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A second stack, Add a city or a language, Checks (+12 more)

### Community 44 - "architecture.md"
Cohesion: 0.11
Nodes (13): Landing page copy, Place data and licences, The `athens` city, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included (+5 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.11
Nodes (35): CapturePage(), generateMetadata(), GuardedCapture(), Props, Dashboard(), generateMetadata(), OwnerPage(), Stat() (+27 more)

### Community 46 - "run-sample.ts"
Cohesion: 0.07
Nodes (31): g, ADR-0003, anthropic, BASE, city, { db, pool }, deps, dotenv (+23 more)

### Community 47 - "src/location.ts"
Cohesion: 0.16
Nodes (14): GeocodeResult, transliteratorFor(), TRANSLITERATORS, Database, hasAreas(), namedArea(), nameKey(), namesOf() (+6 more)

### Community 48 - "jev.ts"
Cohesion: 0.12
Nodes (17): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp() (+9 more)

### Community 49 - "main.ts"
Cohesion: 0.11
Nodes (17): probe(), startHealthServer(), anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker (+9 more)

### Community 50 - "ref_vitest"
Cohesion: 0.08
Nodes (23): script, valid, CityError, appliedCount(), main(), CLI, TSX, MIGRATION_LOCK_KEY (+15 more)

### Community 51 - "Requirements"
Cohesion: 0.09
Nodes (21): owner-dashboard Specification, Purpose, Requirement: City Note statistics, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages, Requirement: Owner home is a dashboard, Requirement: Public footer links to the Owner sign-in (+13 more)

### Community 52 - "Requirements"
Cohesion: 0.09
Nodes (22): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 53 - "postgres.ts"
Cohesion: 0.10
Nodes (17): storage, city, env, cityNote, judgement, triage, fake(), lookups (+9 more)

### Community 54 - "image-route.ts"
Cohesion: 0.27
Nodes (8): GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), storage(), isVariantWidth()

### Community 55 - "queries.ts"
Cohesion: 0.11
Nodes (28): area(), ids(), place(), Seed, square(), WallOrder, countWall(), detailColumns (+20 more)

### Community 56 - "geocoder.ts"
Cohesion: 0.09
Nodes (22): AreaName, Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, Geocoder, GeocoderError (+14 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.22
Nodes (10): chooseLocated(), choosePhoto(), field(), GeoResult, prefill(), renderScreen(), saveButton(), saved() (+2 more)

### Community 58 - "flow.ts"
Cohesion: 0.22
Nodes (14): sweepAddresses(), createAnalysisWorker(), HANDLERS, LIVE_STATES, pendingStage(), retryDelay(), stageContext(), STUCK_AFTER_MS (+6 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "prompts.ts"
Cohesion: 0.17
Nodes (15): createHaikuTriage(), askedFor(), buildL1FallbackPrompt(), buildL2SystemPrompt(), captionRules(), l1FallbackPromptVersion(), l2PromptVersion(), taxonomyText (+7 more)

### Community 61 - "record-fixtures.ts"
Cohesion: 0.14
Nodes (9): jpeg(), city, env, outDir, root, FIX, jev(), createAnthropicClient() (+1 more)

### Community 62 - "Requirement: Photo grid wall"
Cohesion: 0.12
Nodes (16): ADDED Requirements, MODIFIED Requirements, REMOVED Requirements, Requirement: City Note detail page, Requirement: Photo grid wall, Requirement: Photo wall, Scenario: Browse from a place, Scenario: Endless scroll (+8 more)

### Community 64 - "messages"
Cohesion: 0.12
Nodes (23): BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog(), Props, byParent(), PlaceFilter() (+15 more)

### Community 65 - "settle.ts"
Cohesion: 0.19
Nodes (12): Analysis stages, The path of a City Note, PipelineDeps, Agreement, decideSettle(), ReviewReason, settle(), SettleDecision (+4 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.08
Nodes (31): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+23 more)

### Community 70 - "ADDED Requirements"
Cohesion: 0.12
Nodes (16): ADDED Requirements, Purpose, Requirement: Every public page matches, Requirement: Facts stay quiet and readable, Requirement: Instant-print look, Requirement: Legibility is kept, Requirement: Photos start high on phones, Requirement: Whole photo in details (+8 more)

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.14
Nodes (23): Detail(), generateMetadata(), NotePage(), Props, PreviewCard(), MiniMapLazy, categoryLabel(), imgSrcSet() (+15 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.06
Nodes (36): app, POST(), call(), revalidateTag, OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope (+28 more)

### Community 75 - "fallback.ts"
Cohesion: 0.32
Nodes (6): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult

### Community 76 - "image.ts"
Cohesion: 0.19
Nodes (14): ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised(), perceptualHash() (+6 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.14
Nodes (17): publicSeeder(), seed(), Four place levels, from official boundaries where they exist, recomputePlace(), database(), placeAt(), DEFAULT_CITIES_DIR, featureSchema (+9 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "publish-image.yml"
Cohesion: 0.13
Nodes (14): concurrency, cancel-in-progress, group, env, REGISTRY, name, on, pull_request (+6 more)

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.15
Nodes (18): JudgementOutput, runStage(), attrs, createNote(), ctx(), deps(), goodOutput, revalidated (+10 more)

### Community 82 - "context"
Cohesion: 0.29
Nodes (10): context, target, build, build, build, build, x-dev, build (+2 more)

### Community 83 - "s3-buckets"
Cohesion: 0.20
Nodes (10): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, S3_BUCKET_PHOTOS, depends_on, entrypoint, environment, image (+2 more)

### Community 84 - "Requirements"
Cohesion: 0.08
Nodes (23): owner-interface-language Specification, Purpose, Requirement: Language switch on Owner screens, Requirement: Offline page follows the language, Requirement: Owner addresses carry the locale, Requirement: Owner pages stay private in every locale, Requirement: Owner screens are available in every Site Language, Requirement: Owner screens show content in the locale (+15 more)

### Community 85 - "Requirement: Internal cache refresh is authenticated"
Cohesion: 0.67
Nodes (3): Requirement: Internal cache refresh is authenticated, Scenario: Request without the secret, Scenario: Worker refreshes the cache

### Community 86 - "healthcheck"
Cohesion: 0.40
Nodes (10): interval, retries, start_interval, start_period, test, timeout, healthcheck, healthcheck (+2 more)

### Community 87 - "lib/owner.ts"
Cohesion: 0.15
Nodes (11): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+3 more)

### Community 88 - "privateNoStore"
Cohesion: 0.19
Nodes (14): body, PATCH(), POST(), Offline(), OfflineNotice(), subscribe(), wanted(), city (+6 more)

### Community 89 - "database"
Cohesion: 0.17
Nodes (25): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), generateMetadata(), Moderation() (+17 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "ADDED Requirements"
Cohesion: 0.14
Nodes (13): ADDED Requirements, Purpose, Requirement: Calm colour palette, Requirement: Legibility is kept, Requirement: Metadata ranks lowest, Requirement: Photos lead every page that has them, Scenario: City Note facts, Scenario: Dark theme (+5 more)

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.13
Nodes (21): Localised, ActionResult, applyOverrides(), baseQuery(), blankToNull(), filterWhere(), listReviewQueue(), localisedOverride() (+13 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "locales.ts"
Cohesion: 0.09
Nodes (35): metadata, OfflineLayout(), viewport, generateMetadata(), OwnerLayout(), ADR-0017, viewport, Bar() (+27 more)

### Community 98 - "Requirement: Secrets via environment"
Cohesion: 0.67
Nodes (3): Requirement: Secrets via environment, Scenario: Deployed web app does not hold the password, Scenario: No secret in the client bundle

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "review.spec.ts"
Cohesion: 0.13
Nodes (23): city, { db, pool }, env, geocodeQueue, queue, redis, seeded, seedNote() (+15 more)

### Community 102 - "capture-screen.tsx"
Cohesion: 0.19
Nodes (10): LocState, NO_COORDINATES, Photo, PinMap, CapturedAtDraft, CapturedAtField(), CoordinateText, CapturedAtCheck (+2 more)

### Community 103 - "compose.test.ts"
Cohesion: 0.22
Nodes (5): apps, compose, composeText, example, root

### Community 104 - "pinned-photo.tsx"
Cohesion: 0.40
Nodes (3): ORIGIN_VAR, PinnedPhotoItem, Placement

### Community 105 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2, tsx@^4.23.15, @types/node@^22, typescript@^5, @types/node (+4 more)

### Community 106 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.31
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 107 - "web/package.json"
Cohesion: 0.13
Nodes (14): eslint@^9, eslint-config-next@16.4.6, @types/react@^19, @types/react-dom@^19, typescript@^5, eslint, typescript, name (+6 more)

### Community 108 - "package.json"
Cohesion: 0.18
Nodes (10): eslint@^9, vitest@^5.1.2, engines, node, eslint, vitest, name, packageManager (+2 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.13
Nodes (13): allBoxes(), Box, boxOf(), CENTRE, clusterAt(), feature(), openMap(), PNG_1PX (+5 more)

### Community 110 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, format, format:check, lint, test, test:all (+3 more)

### Community 111 - "public-data.ts"
Cohesion: 0.20
Nodes (17): GET(), GET(), GET(), Browse(), Home(), publicShortLived(), cachedMapFeed(), cachedPlaceOptions() (+9 more)

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "taxonomy.ts"
Cohesion: 0.16
Nodes (13): ADR-0006, ATTRIBUTE_IDS, ATTRIBUTE_VALUES, BY_ID, CATEGORIES, CategoryDef, isCategory(), Labels (+5 more)

### Community 114 - "devDependencies"
Cohesion: 0.20
Nodes (9): devDependencies, drizzle-kit@0.31.11, @types/node@^22, @types/pg@^8.23.1, yaml@^2.9.1, @types/node, @types/pg, drizzle-kit (+1 more)

### Community 115 - "Requirement: Single local environment file"
Cohesion: 0.50
Nodes (4): Requirement: Single local environment file, Scenario: Changing the Owner secret, Scenario: Environment file missing, Scenario: Invalid setting

### Community 116 - "Requirement: Source changes reach the running stack"
Cohesion: 0.50
Nodes (4): Requirement: Source changes reach the running stack, Scenario: Changing dependencies, Scenario: Editing shared code, Scenario: Starting after editing while stopped

### Community 117 - "Requirement: Production images are built by CI"
Cohesion: 0.33
Nodes (6): Requirement: Production images are built by CI, Scenario: A commit never built on staging is not deployed, Scenario: A failed build publishes nothing, Scenario: A push to staging publishes images, Scenario: Promotion reuses the tested images, Scenario: Rolling back to an earlier image

### Community 118 - "Requirement: Cache policy"
Cohesion: 0.67
Nodes (3): Requirement: Cache policy, Scenario: Image variant is cached forever, Scenario: Owner pages bypass the cache

### Community 119 - "Requirement: Cloudflare in front of all public traffic"
Cohesion: 0.40
Nodes (5): Requirement: Cloudflare in front of all public traffic, Scenario: A forged Host header does not bypass Cloudflare, Scenario: Direct origin access is refused, Scenario: Rate limiting sees the real client, Scenario: The Coolify dashboard is not open to the internet

### Community 120 - "Requirement: Database migrations before release"
Cohesion: 0.67
Nodes (3): Requirement: Database migrations before release, Scenario: Concurrent starts do not double-migrate, Scenario: Failed migration aborts the deploy

### Community 121 - "Requirement: Local database is ready before the apps start"
Cohesion: 0.67
Nodes (3): Requirement: Local database is ready before the apps start, Scenario: Empty database, Scenario: Migration fails

### Community 122 - "Requirement: Local services receive only their own settings"
Cohesion: 0.67
Nodes (3): Requirement: Local services receive only their own settings, Scenario: Web app has no model keys, Scenario: Worker has no Owner credentials

### Community 123 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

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
Cohesion: 0.40
Nodes (5): Requirement: Single-server service topology, Scenario: Another project on the server cannot reach the database, Scenario: Only the web app is exposed, Scenario: Redis restart keeps queued jobs, Scenario: The app keeps running while Coolify is down

### Community 130 - "compose.yaml"
Cohesion: 0.07
Nodes (29): name, volumes, pgdata, redisdata, s3data, x-common-env, CITY, DATABASE_URL (+21 more)

### Community 131 - "types.ts"
Cohesion: 0.13
Nodes (16): ADR-0005, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), inEveryLanguage(), judgementOutputSchema() (+8 more)

### Community 132 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

### Community 133 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 134 - "convert-places.ts"
Cohesion: 0.14
Nodes (26): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+18 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.15
Nodes (16): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category (+8 more)

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 138 - "@city-notes/worker"
Cohesion: 0.33
Nodes (6): Address lookups, @city-notes/worker, Commands, Configuration, Dependencies, Health check

### Community 139 - "ADR 0007 Photos in private Hetzner bucket served through web app"
Cohesion: 0.53
Nodes (5): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket, Fixed WebP variants 320/800/1600 (EXIF stripped)

### Community 140 - "serverEnv"
Cohesion: 0.11
Nodes (18): GET(), register(), handleAuth(), ownerAuth(), g, serverEnv(), g, readyRedis() (+10 more)

### Community 141 - "Design"
Cohesion: 0.33
Nodes (5): Context, Decisions, Design, Goals / Non-Goals, Risks / Trade-offs

### Community 142 - "capture/location.ts"
Cohesion: 0.28
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 143 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 144 - "Requirement: Text search"
Cohesion: 0.40
Nodes (5): Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: English search with filters, Scenario: Street in Greek without accents, Scenario: Street in Latin letters

### Community 145 - "Requirement: Interactive map"
Cohesion: 0.50
Nodes (4): Requirement: Interactive map, Scenario: Attribution shown, Scenario: Clusters split on zoom, Scenario: Opening view

### Community 146 - "ref_drizzle_orm"
Cohesion: 0.10
Nodes (22): Db, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, RATE_LIMIT_PAUSE_MS, runGeocode(), SWEEP_LOOKUP_LIMIT, SWEEP_RETRY_AFTER_MS (+14 more)

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.50
Nodes (4): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood

### Community 148 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Palette, 2. Photo wall, 3. Other public pages, 4. Checks, Tasks

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "i18n/index.ts"
Cohesion: 0.14
Nodes (21): generateMetadata(), Props, SignInPage(), authClient, Failure, message(), SignInForm(), subscribe() (+13 more)

### Community 151 - "Requirement: The map stays uncrowded"
Cohesion: 0.50
Nodes (4): Requirement: The map stays uncrowded, Scenario: Attribution stays clear, Scenario: Dense view, Scenario: Phone and desktop

### Community 152 - "Requirement: City Note detail page"
Cohesion: 0.67
Nodes (3): Requirement: City Note detail page, Scenario: Browse from a place, Scenario: Shared link preview

### Community 153 - "Requirement: Filters"
Cohesion: 0.67
Nodes (3): Requirement: Filters, Scenario: Filter applies to both views, Scenario: Shared filtered view

### Community 154 - "tsup"
Cohesion: 0.40
Nodes (3): core, tsup@^9.0.0, tsup

### Community 155 - "Requirement: Map and wall are linked"
Cohesion: 0.67
Nodes (3): Requirement: Map and wall are linked, Scenario: Marker preview, Scenario: Search this area

### Community 156 - "fetch-places.sh"
Cohesion: 0.53
Nodes (4): attica(), fetch(), fetch-places.sh script, write()

### Community 157 - "Requirement: Pinned Photo interaction"
Cohesion: 0.67
Nodes (3): Requirement: Pinned Photo interaction, Scenario: Reduced motion, Scenario: Tap a photo on a cluster

### Community 158 - "Design"
Cohesion: 0.33
Nodes (5): Decisions, Design, Goals / Non-Goals, Migration Plan, Risks / Trade-offs

### Community 159 - "Requirement: Pinned Photos on clusters"
Cohesion: 0.67
Nodes (3): Requirement: Pinned Photos on clusters, Scenario: Only clusters in view, Scenario: Single markers in view

### Community 160 - "Requirement: Tilt looks hand-pinned and stays put"
Cohesion: 0.67
Nodes (3): Requirement: Tilt looks hand-pinned and stays put, Scenario: Same angle after reload, Scenario: Small pan

### Community 161 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Details routes, 2. Map, 3. Print look, 4. Checks and docs, Tasks

### Community 162 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, db:generate, lint, typecheck

## Knowledge Gaps
- **24 isolated node(s):** `ADR-0007`, `ADR-0006`, `ADR-0005`, `../../tsconfig.base.json`, `../../tsconfig.base.json` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1092 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `ADR-0007`, `ADR-0006`, `ADR-0005` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `react` connect `locales.ts` to `messages`, `src/feedback.ts`, `web/package.json`, `capture-screen.tsx`, `notes/[id]/page.tsx`, `pinned-photo.tsx`, `web/package.json`, `review/[id]/page.tsx`, `city-map.tsx`, `public-data.ts`, `i18n/index.ts`, `lib/owner.ts`, `privateNoStore`, `database`, `mini-map.tsx`, `manual-location.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `browse-map-and-list Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._