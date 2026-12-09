# Graph Report - city-notes-owner-dashboard  (2026-12-09)

## Corpus Check
- 340 files · ~165,844 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .css 13, (none) 9, .geojson 9)

## Summary
- 2518 nodes · 5379 edges · 164 communities (149 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `422a608f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- pinned-photos.ts
- package.json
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
- owner.int.test.ts
- ADDED Requirements
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- with
- context.ts
- capture-screen.tsx
- Requirement: Owner addresses carry the locale
- captured-at.ts
- filters.ts
- Operations
- scripts
- lib/city.ts
- schema.ts
- lib/feedback.ts
- Development
- architecture.md
- review/[id]/page.tsx
- run-sample.ts
- src/location.ts
- jev.ts
- main.ts
- src/city.ts
- next
- Requirements
- upload.ts
- image-route.ts
- queries.ts
- geocoder.ts
- capture-screen.test.tsx
- flow.ts
- Requirements
- prompts.ts
- record-fixtures.ts
- Proposal
- messages
- settle.ts
- redis
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- adapters.test.ts
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- fallback.ts
- image.ts
- places-seed.ts
- queues-entrypoint.sh
- on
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
- @ra/web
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
- createDb
- compose.test.ts
- pinned-photo.tsx
- Requirement: Installable PWA
- ADR 0002 PostGIS Postgres as single system of record
- web/package.json
- health.int.test.ts
- map.spec.ts
- Tasks
- public-data.ts
- Deployment guide
- taxonomy.ts
- vote-button.tsx
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- Requirement: Production images are built by CI
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- instrumentation.ts
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- compose.yaml
- types.ts
- permissions
- Architecture
- convert-places.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- eslint@^9
- sharp@^0.35.6
- serverEnv
- ref_zod
- capture/location.ts
- gen-utopia.mjs
- Requirement: Text search
- Requirement: Interactive map
- geocoding.int.test.ts
- Requirement: Photo wall
- @testing-library/react
- Requirement: Pinned Photos on the map
- i18n/index.ts
- Requirement: The map stays uncrowded
- Requirement: City Note detail page
- Requirement: Filters
- ref_vitest
- Requirement: Map and wall are linked
- fetch-places.sh
- Requirement: Pinned Photo interaction
- @types/react@^19
- Requirement: Pinned Photos on clusters
- Requirement: Tilt looks hand-pinned and stays put
- @types/node@^20
- Requirement: Light and dark basemap
- Requirement: Pinned Photos keep the map smooth

## God Nodes (most connected - your core abstractions)
1. `messages()` - 47 edges
2. `database()` - 41 edges
3. `ownerMessages()` - 35 edges
4. `next` - 34 edges
5. `Glossary` - 31 edges
6. `Requirements` - 28 edges
7. `serverEnv()` - 27 edges
8. `cityNote` - 26 edges
9. `react` - 26 edges
10. `environment` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Impact` --references--> `OwnerMessages`  [INFERRED]
  openspec/changes/owner-dashboard/proposal.md → apps/web/lib/i18n/messages/owner.en.ts
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Caching` --references--> `cacheRules()`  [INFERRED]
  docs/architecture.md → apps/web/lib/cache-headers.ts
- `3. Dashboard page` --references--> `ownerDashboard()`  [INFERRED]
  openspec/changes/owner-dashboard/tasks.md → packages/core/src/owner-dashboard.ts
- `The path of a City Note` --references--> `recomputePlace()`  [INFERRED]
  docs/architecture.md → packages/core/src/location.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (164 total, 15 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+40 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.16
Nodes (10): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control (+2 more)

### Community 2 - "Glossary"
Cohesion: 0.13
Nodes (30): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption, Captured at, Category, City Note (+22 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (17): platform-infrastructure Specification, Purpose, Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: Originals are private, variants are public (+9 more)

### Community 4 - "web/package.json"
Cohesion: 0.09
Nodes (22): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, exifr@^7.1.3, hono@4.13.23, idb@8.0.4, ioredis@^6.1.0 (+14 more)

### Community 5 - "pinned-photos.ts"
Cohesion: 0.09
Nodes (29): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), Candidate, COVER_SHARE, GAP (+21 more)

### Community 6 - "package.json"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "src/env.ts"
Cohesion: 0.20
Nodes (9): CommonEnv, EnvError, parseEnv(), common, url, WebEnv, webEnvSchema, WorkerEnv (+1 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+40 more)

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
Cohesion: 0.20
Nodes (10): PinMap(), MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark(), ORIGIN_COLORS, maplibre-gl@6.20.0 (+2 more)

### Community 26 - "owner.int.test.ts"
Cohesion: 0.10
Nodes (31): input, alive(), auth(), core, first, run, signIn(), OwnerAccountError (+23 more)

### Community 27 - "ADDED Requirements"
Cohesion: 0.09
Nodes (21): ADDED Requirements, Purpose, Requirement: City Note statistics, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages, Requirement: Owner home is a dashboard, Requirement: Public footer links to the Owner sign-in (+13 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2, @testing-library/jest-dom@^8.0.0 (+12 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.10
Nodes (23): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+15 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.23
Nodes (14): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate() (+6 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (46): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+38 more)

### Community 33 - "context.ts"
Cohesion: 0.16
Nodes (16): JudgementResult, neighbourhood, PipelineConfig, StageContext, StatusValue, judge(), l2CapKey(), nextUtcDay() (+8 more)

### Community 34 - "capture-screen.tsx"
Cohesion: 0.11
Nodes (32): CaptureScreen(), LocState, NO_COORDINATES, Photo, PinMap, CapturedAtDraft, CapturedAtField(), PinMapProps (+24 more)

### Community 35 - "Requirement: Owner addresses carry the locale"
Cohesion: 0.17
Nodes (11): MODIFIED Requirements, Requirement: Owner addresses carry the locale, Requirement: Owner screens are available in every Site Language, Scenario: A failed action in Greek, Scenario: Capture in Greek, Scenario: Dashboard in Greek, Scenario: Installed app opens in the remembered language, Scenario: Old bookmark (+3 more)

### Community 36 - "captured-at.ts"
Cohesion: 0.28
Nodes (11): checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs(), readCapturedAt(), readExifWall(), FILE_DATE (+3 more)

### Community 37 - "filters.ts"
Cohesion: 0.16
Nodes (24): GET(), BrowseView(), BrowseViewProps, CityMap, useMediaQuery(), cachedMapFeed(), BBox, EMPTY_FILTERS (+16 more)

### Community 38 - "Operations"
Cohesion: 0.15
Nodes (13): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+5 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "lib/city.ts"
Cohesion: 0.16
Nodes (12): Offline(), dynamic, dynamicParams, generateStaticParams, GET, revalidate, OfflineNotice(), subscribe() (+4 more)

### Community 41 - "schema.ts"
Cohesion: 0.06
Nodes (34): city, env, ADR-0004, appliedCount(), MIGRATION_LOCK_KEY, MigrationSteps, categoryName, cityNote (+26 more)

### Community 42 - "lib/feedback.ts"
Cohesion: 0.11
Nodes (24): POST(), STATUS, GET(), POST(), clientIp(), ADR-0001, readCookie(), voterCookieHeader() (+16 more)

### Community 43 - "Development"
Cohesion: 0.10
Nodes (21): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+13 more)

### Community 44 - "architecture.md"
Cohesion: 0.09
Nodes (19): Landing page copy, Place data and licences, The `athens` city, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included (+11 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.10
Nodes (31): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), Dashboard(), generateMetadata(), OwnerPage() (+23 more)

### Community 46 - "run-sample.ts"
Cohesion: 0.11
Nodes (15): anthropic, BASE, city, { db, pool }, deps, dotenv, env, files (+7 more)

### Community 47 - "src/location.ts"
Cohesion: 0.11
Nodes (20): publicSeeder(), seed(), Four place levels, from official boundaries where they exist, GeocodeResult, transliteratorFor(), TRANSLITERATORS, Database, hasAreas() (+12 more)

### Community 48 - "jev.ts"
Cohesion: 0.12
Nodes (17): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp() (+9 more)

### Community 49 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+4 more)

### Community 50 - "src/city.ts"
Cohesion: 0.06
Nodes (47): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, city, nextConfig, BoundingBox, City, CityConfig, cityEntrySchema (+39 more)

### Community 51 - "next"
Cohesion: 0.13
Nodes (14): metadata, OfflineLayout(), viewport, generateMetadata(), OwnerLayout(), ADR-0017, viewport, Bar() (+6 more)

### Community 52 - "Requirements"
Cohesion: 0.09
Nodes (22): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 53 - "upload.ts"
Cohesion: 0.14
Nodes (11): OriginalExt, Storage, lookups, queued, MAX_REMARK_CHARS, MAX_UPLOAD_BYTES, PHOTO_TYPES, UploadFields (+3 more)

### Community 54 - "image-route.ts"
Cohesion: 0.29
Nodes (7): GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), isVariantWidth()

### Community 55 - "queries.ts"
Cohesion: 0.11
Nodes (26): area(), ids(), place(), Seed, square(), WallOrder, countWall(), detailColumns (+18 more)

### Community 56 - "geocoder.ts"
Cohesion: 0.12
Nodes (19): AreaName, Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, Geocoder, GeocoderError (+11 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.20
Nodes (11): chooseLocated(), choosePhoto(), field(), GeoResult, jpeg(), prefill(), renderScreen(), saveButton() (+3 more)

### Community 58 - "flow.ts"
Cohesion: 0.12
Nodes (26): ADR-0003, sweepAddresses(), createAnalysisWorker(), HANDLERS, LIVE_STATES, pendingStage(), retryDelay(), stageContext() (+18 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "prompts.ts"
Cohesion: 0.25
Nodes (9): askedFor(), buildL2SystemPrompt(), captionRules(), l2PromptVersion(), taxonomyText, versioned(), JudgeInput, ATTRIBUTES (+1 more)

### Community 61 - "record-fixtures.ts"
Cohesion: 0.20
Nodes (5): city, env, outDir, root, createAnthropicClient()

### Community 62 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

### Community 64 - "messages"
Cohesion: 0.10
Nodes (21): generateMetadata(), generateMetadata(), PublicLayout(), viewport, Check(), FilterDialog(), Props, byParent() (+13 more)

### Community 65 - "settle.ts"
Cohesion: 0.12
Nodes (20): Address lookups, Analysis stages, @city-notes/worker, Commands, Configuration, Dependencies, Health check, The path of a City Note (+12 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.08
Nodes (34): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), one(), Props, SuggestionCard() (+26 more)

### Community 70 - "adapters.test.ts"
Cohesion: 0.33
Nodes (6): FIX, jev(), createHaikuTriage(), createJevTriage(), buildL1FallbackPrompt(), l1FallbackPromptVersion()

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.12
Nodes (26): Detail(), generateMetadata(), NotePage(), Props, MiniMapLazy, imgSrcSet(), Tile(), ADR-0007 (+18 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.14
Nodes (16): OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule, cacheRules() (+8 more)

### Community 75 - "fallback.ts"
Cohesion: 0.32
Nodes (6): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult

### Community 76 - "image.ts"
Cohesion: 0.15
Nodes (17): StageResult, ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised() (+9 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.11
Nodes (21): PLACES_DIR, district, municipality, quarter, DEFAULT_CITIES_DIR, featureSchema, insert(), nowhere (+13 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "on"
Cohesion: 0.40
Nodes (5): on, pull_request, push, paths-ignore, branches

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.16
Nodes (17): runStage(), attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll() (+9 more)

### Community 82 - "context"
Cohesion: 0.29
Nodes (10): context, target, build, build, build, build, x-dev, build (+2 more)

### Community 83 - "s3-buckets"
Cohesion: 0.20
Nodes (10): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, S3_BUCKET_PHOTOS, depends_on, entrypoint, environment, image (+2 more)

### Community 84 - "Requirements"
Cohesion: 0.09
Nodes (22): owner-interface-language Specification, Purpose, Requirement: Language switch on Owner screens, Requirement: Offline page follows the language, Requirement: Owner addresses carry the locale, Requirement: Owner pages stay private in every locale, Requirement: Owner screens are available in every Site Language, Requirement: Owner screens show content in the locale (+14 more)

### Community 85 - "Requirement: Internal cache refresh is authenticated"
Cohesion: 0.67
Nodes (3): Requirement: Internal cache refresh is authenticated, Scenario: Request without the secret, Scenario: Worker refreshes the cache

### Community 86 - "healthcheck"
Cohesion: 0.40
Nodes (10): interval, retries, start_interval, start_period, test, timeout, healthcheck, healthcheck (+2 more)

### Community 87 - "lib/owner.ts"
Cohesion: 0.12
Nodes (17): GET(), handleAuth(), ownerAuth(), hasSession(), actions, Module, OWNER, ownerPages (+9 more)

### Community 88 - "privateNoStore"
Cohesion: 0.27
Nodes (14): body, PATCH(), POST(), privateNoStore(), ownerGuard(), analysisQueue(), g, geocodeQueue() (+6 more)

### Community 89 - "database"
Cohesion: 0.17
Nodes (27): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), Moderation(), Props (+19 more)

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
Cohesion: 0.09
Nodes (31): isFilter(), Props, Queue(), ReviewPage(), Decisions, Design, Goals / Non-Goals, Risks / Trade-offs (+23 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "locales.ts"
Cohesion: 0.20
Nodes (19): Choices(), LocaleSwitch(), nativeName(), Props, Switch(), links(), isLocale(), LOCALE_COOKIE (+11 more)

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
Cohesion: 0.14
Nodes (20): storage, city, { db, pool }, env, geocodeQueue, queue, redis, seeded (+12 more)

### Community 102 - "createDb"
Cohesion: 0.14
Nodes (16): { db, pool }, ids, stamp, globalSetup(), signInAsOwner(), TINY_JPEG, forgetAttempts(), OWNER (+8 more)

### Community 103 - "compose.test.ts"
Cohesion: 0.22
Nodes (5): apps, compose, composeText, example, root

### Community 104 - "pinned-photo.tsx"
Cohesion: 0.22
Nodes (8): PreviewCard(), ORIGIN_VAR, PinnedPhoto(), PinnedPhotoItem, categoryLabel(), Placement, react-map-gl@8.1.3, react-map-gl

### Community 105 - "Requirement: Installable PWA"
Cohesion: 0.29
Nodes (6): MODIFIED Requirements, Requirement: Installable PWA, Scenario: A Viewer installs the app, Scenario: Athens app title, Scenario: Install on a phone, Spec Delta

### Community 106 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.31
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 107 - "web/package.json"
Cohesion: 0.15
Nodes (12): pg@^8.23.1, serwist@9.6.0, @types/react-dom@^19, vitest@^5.1.2, pg, vitest, name, private (+4 more)

### Community 108 - "health.int.test.ts"
Cohesion: 0.16
Nodes (11): GET(), probe(), startHealthServer(), checkHealth(), HealthReport, withTimeout(), RateLimiter, RateLimitResult (+3 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.13
Nodes (13): allBoxes(), Box, boxOf(), CENTRE, clusterAt(), feature(), openMap(), PNG_1PX (+5 more)

### Community 110 - "Tasks"
Cohesion: 0.29
Nodes (6): 1. Statistics query, 2. Owner messages, 3. Dashboard page, 4. Start address and sign-in link, 5. Wrap-up, Tasks

### Community 111 - "public-data.ts"
Cohesion: 0.26
Nodes (13): GET(), GET(), Browse(), Home(), publicShortLived(), cachedPlaceOptions(), cachedPublicNote(), cachedWallCount() (+5 more)

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "taxonomy.ts"
Cohesion: 0.19
Nodes (13): ADR-0006, ATTRIBUTE_IDS, ATTRIBUTE_VALUES, BY_ID, CATEGORIES, categoriesOfOrigin(), CategoryDef, FAMILIES (+5 more)

### Community 114 - "vote-button.tsx"
Cohesion: 0.39
Nodes (7): emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted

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
Cohesion: 0.12
Nodes (18): ADR-0005, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), inEveryLanguage(), JudgementOutput (+10 more)

### Community 132 - "permissions"
Cohesion: 0.67
Nodes (3): permissions, contents, packages

### Community 133 - "Architecture"
Cohesion: 0.22
Nodes (9): Architecture, Browsing and images, Caching, Configuration and startup, Feedback board, One city per deployment, Owner authentication, Packages (+1 more)

### Community 134 - "convert-places.ts"
Cohesion: 0.15
Nodes (24): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+16 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.26
Nodes (11): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Attributes v1 (9 yes/no/unsure) (+3 more)

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 140 - "serverEnv"
Cohesion: 0.17
Nodes (15): app, POST(), call(), revalidateTag, g, serverEnv(), feedbackDeps(), VOTER_COOKIE (+7 more)

### Community 141 - "ref_zod"
Cohesion: 0.43
Nodes (5): bodySchema, createRevalidateClient(), parseRevalidateTags(), REVALIDATE_PATH, SECRET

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

### Community 146 - "geocoding.int.test.ts"
Cohesion: 0.12
Nodes (15): createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, answer, PIRAEUS, revalidated, RATE_LIMIT_PAUSE_MS, runGeocode() (+7 more)

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.50
Nodes (4): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "i18n/index.ts"
Cohesion: 0.24
Nodes (13): siteCopy(), SiteCopy, built, CATALOGUES, Locale, el(), en(), Messages (+5 more)

### Community 151 - "Requirement: The map stays uncrowded"
Cohesion: 0.50
Nodes (4): Requirement: The map stays uncrowded, Scenario: Attribution stays clear, Scenario: Dense view, Scenario: Phone and desktop

### Community 152 - "Requirement: City Note detail page"
Cohesion: 0.67
Nodes (3): Requirement: City Note detail page, Scenario: Browse from a place, Scenario: Shared link preview

### Community 153 - "Requirement: Filters"
Cohesion: 0.67
Nodes (3): Requirement: Filters, Scenario: Filter applies to both views, Scenario: Shared filtered view

### Community 154 - "ref_vitest"
Cohesion: 0.17
Nodes (6): script, valid, core, PUBLISHED, readHostEnv(), toHostEnv()

### Community 155 - "Requirement: Map and wall are linked"
Cohesion: 0.67
Nodes (3): Requirement: Map and wall are linked, Scenario: Marker preview, Scenario: Search this area

### Community 156 - "fetch-places.sh"
Cohesion: 0.53
Nodes (4): attica(), fetch(), fetch-places.sh script, write()

### Community 157 - "Requirement: Pinned Photo interaction"
Cohesion: 0.67
Nodes (3): Requirement: Pinned Photo interaction, Scenario: Reduced motion, Scenario: Tap a photo on a cluster

### Community 159 - "Requirement: Pinned Photos on clusters"
Cohesion: 0.67
Nodes (3): Requirement: Pinned Photos on clusters, Scenario: Only clusters in view, Scenario: Single markers in view

### Community 160 - "Requirement: Tilt looks hand-pinned and stays put"
Cohesion: 0.67
Nodes (3): Requirement: Tilt looks hand-pinned and stays put, Scenario: Same angle after reload, Scenario: Small pan

## Knowledge Gaps
- **24 isolated node(s):** `ADR-0007`, `ADR-0006`, `ADR-0010`, `ADR-0005`, `../../tsconfig.base.json` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1035 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `ADR-0007`, `ADR-0006`, `ADR-0010` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `createDb` to `devDependencies`, `map.spec.ts`, `web/package.json`, `review.spec.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.12701612903225806 - nodes in this community are weakly interconnected._
- **Why does `react` connect `capture-screen.tsx` to `locales.ts`, `src/feedback.ts`, `filters.ts`, `web/package.json`, `notes/[id]/page.tsx`, `pinned-photo.tsx`, `lib/city.ts`, `web/package.json`, `review/[id]/page.tsx`, `city-map.tsx`, `public-data.ts`, `vote-button.tsx`, `next`, `lib/owner.ts`, `database`, `owner-review.ts`, `mini-map.tsx`, `manual-location.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._