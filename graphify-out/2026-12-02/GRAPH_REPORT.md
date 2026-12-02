# Graph Report - city-notes  (2026-12-02)

## Corpus Check
- 281 files · ~113,441 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .css 11, (none) 8, .geojson 2)

## Summary
- 2083 nodes · 4102 edges · 139 communities (128 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `d99ab70e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- MODIFIED Requirements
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
- context.ts
- owner-account.ts
- capture-screen.tsx
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- ADR 0002 PostGIS Postgres as single system of record
- run-sample.ts
- CaptureScreen
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- captured-at.ts
- next
- Operations
- scripts
- layout.tsx
- ADR 0007 Photos in private Hetzner bucket served through web app
- ADDED Requirements
- Development
- architecture.md
- pipeline.int.test.ts
- Decisions
- schema.ts
- jev.ts
- main.ts
- serverEnv
- [lang]/feedback/page.tsx
- taxonomy.ts
- src/storage.ts
- adapters.test.ts
- cache-headers.ts
- public-data.ts
- capture-screen.test.tsx
- settle.ts
- ADDED Requirements
- migrate.int.test.ts
- sw.ts
- review/[id]/page.tsx
- queries.ts
- owner.ts
- redis
- rehearse-restore.sh script
- feedback.int.test.ts
- backup.sh
- (owner)/layout.tsx
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- database
- image.ts
- i18n/index.ts
- lib/feedback.ts
- recomputePlace
- owner-review.ts
- pipeline.int.test.ts
- context
- s3-buckets
- ~offline/page.tsx
- upload.ts
- healthcheck
- src/feedback.ts
- downscale.ts
- x-common-env
- migrate
- @ra/web
- s3
- MODIFIED Requirements
- Rediculous Athens
- Tasks
- exifr-lite.d.ts
- captured-at-field.tsx
- revalidate/route.ts
- postgres
- Proposal
- createDb
- feedback.spec.ts
- worker
- image-route.ts
- sign-in-form.tsx
- Decisions
- database
- MODIFIED Requirements
- map.spec.ts
- ref_node_path
- Proposal
- owner.int.test.ts
- anthropic.ts
- Requirement: L0 deterministic checks
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- platform-infrastructure Specification
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- Requirement: One-command local stack
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- compose.yaml
- Requirement: Owner sessions can be revoked
- owner/feedback/page.tsx
- Proposal
- fallback.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Tasks
- @ra/core
- esbuild@^0.28.2

## God Nodes (most connected - your core abstractions)
1. `database()` - 39 edges
2. `messages()` - 31 edges
3. `Glossary` - 31 edges
4. `next` - 30 edges
5. `serverEnv()` - 26 edges
6. `Requirements` - 23 edges
7. `react` - 23 edges
8. `environment` - 22 edges
9. `CLAUDE.md project instructions` - 22 edges
10. `Requirements` - 21 edges

## Surprising Connections (you probably didn't know these)
- `D4. Web integration` --references--> `ownerGuard()`  [INFERRED]
  openspec/changes/replace-handmade-auth-with-better-auth/design.md → apps/web/lib/owner.ts
- `1. Auth foundation in core` --references--> `createOwnerAuth()`  [INFERRED]
  openspec/changes/replace-handmade-auth-with-better-auth/tasks.md → packages/core/src/auth/owner-auth.ts
- `Analysis stages` --references--> `sweep()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/flow.ts
- `Run 1: 2026-12-02, 20 stock photos` --references--> `prepareJevImage()`  [INFERRED]
  docs/operations.md → packages/core/src/analysis/jev.ts
- `Analysis stages` --references--> `ingest()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/ingest.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (139 total, 11 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+38 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.15
Nodes (26): voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption, Captured at, Category, City Note, Glossary (+18 more)

### Community 3 - "Requirements"
Cohesion: 0.13
Nodes (15): Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: Originals are private, variants are public, Requirement: Secrets via environment, Requirement: Sign-in is rate-limited, Requirements (+7 more)

### Community 4 - "web/package.json"
Cohesion: 0.08
Nodes (24): dependencies, better-auth@1.7.29, bullmq@6.7.10, exifr@^7.1.3, hono@4.13.23, idb@8.0.4, ioredis@^6.1.0, next@16.4.6 (+16 more)

### Community 5 - "MODIFIED Requirements"
Cohesion: 0.05
Nodes (39): ADDED Requirements, MODIFIED Requirements, Requirement: Authentication relies on maintained components, Requirement: Internal cache refresh is authenticated, Requirement: Local services receive only their own settings, Requirement: Local stack has an Owner account, Requirement: Owner account is provisioned by an operator, Requirement: Owner authentication (+31 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "src/env.ts"
Cohesion: 0.12
Nodes (15): CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, url, WebEnv, webEnvSchema (+7 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+38 more)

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
Cohesion: 0.09
Nodes (32): PinMap(), PinMapProps, boundsOf(), Card, CityMap(), CityMapProps, MapLogo(), MiniMapLazy (+24 more)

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
Cohesion: 0.07
Nodes (30): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Bilingual interface, Requirement: City Note detail page, Requirement: Filters, Requirement: Interactive map, Requirement: Light and dark basemap (+22 more)

### Community 24 - "environment"
Cohesion: 0.09
Nodes (27): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, HEALTH_PORT, IP_HASH_SALT, JEV_API_KEY, JEV_BASE_URL, L1_FALLBACK_MODEL, L1_HIGH_CONFIDENCE (+19 more)

### Community 25 - "context.ts"
Cohesion: 0.21
Nodes (14): PipelineConfig, PipelineDeps, StageContext, StageResult, StatusValue, judge(), l2CapKey(), nextUtcDay() (+6 more)

### Community 26 - "owner-account.ts"
Cohesion: 0.11
Nodes (30): input, alive(), auth(), core, first, run, signIn(), OwnerAccountError (+22 more)

### Community 27 - "capture-screen.tsx"
Cohesion: 0.28
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.07
Nodes (38): devDependencies, drizzle-orm@0.45.4, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2, sharp@^0.35.6 (+30 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.16
Nodes (16): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+8 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.21
Nodes (14): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate() (+6 more)

### Community 32 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.31
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 33 - "run-sample.ts"
Cohesion: 0.12
Nodes (14): anthropic, BASE, { db, pool }, deps, dotenv, env, files, queue (+6 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.26
Nodes (15): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+7 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.25
Nodes (9): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core (+1 more)

### Community 36 - "captured-at.ts"
Cohesion: 0.30
Nodes (10): athensOffsetMs(), athensWallToIso(), checkCapturedAt(), exifToAthensWall(), instantToAthensWall(), readCapturedAt(), readExifWall(), FILE_DATE (+2 more)

### Community 37 - "next"
Cohesion: 0.11
Nodes (34): GET(), BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog(), Props, cachedMapFeed() (+26 more)

### Community 38 - "Operations"
Cohesion: 0.12
Nodes (16): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. Verify (_check on go-live_), Authentication dependencies, Deploy, Disaster recovery, Operations (+8 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "layout.tsx"
Cohesion: 0.25
Nodes (7): dynamic, dynamicParams, generateStaticParams, GET, revalidate, @serwist/turbopack@9.6.0, @serwist/turbopack

### Community 41 - "ADR 0007 Photos in private Hetzner bucket served through web app"
Cohesion: 0.31
Nodes (8): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket, Fixed WebP variants 320/800/1600 (EXIF stripped), District, Location, Neighbourhood

### Community 42 - "ADDED Requirements"
Cohesion: 0.09
Nodes (21): ADDED Requirements, Requirement: Pinned Photo interaction, Requirement: Pinned Photos keep the map smooth, Requirement: Pinned Photos on clusters, Requirement: Pinned Photos on the map, Requirement: The map stays uncrowded, Requirement: Tilt looks hand-pinned and stays put, Scenario: A lone marker becomes a photo (+13 more)

### Community 43 - "Development"
Cohesion: 0.11
Nodes (18): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A second stack, Checks, Coming from an older checkout, Database migrations (+10 more)

### Community 44 - "architecture.md"
Cohesion: 0.16
Nodes (8): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth, Local development is one Compose stack with one env file; production stays per app on Coolify, Authentication is delegated to maintained components

### Community 45 - "pipeline.int.test.ts"
Cohesion: 0.15
Nodes (22): ADR-0003, createAnalysisWorker(), HANDLERS, LIVE_STATES, pendingStage(), runStage(), stageContext(), STUCK_AFTER_MS (+14 more)

### Community 46 - "Decisions"
Cohesion: 0.12
Nodes (15): Context, D1. Better Auth, not basic auth, D2. Email and password, one account, D3. One auth factory in `packages/core`, D4. Web integration, D5. Operator command, D6. Internal route: Hono's bearer-auth middleware, D7. Local stack and tests (+7 more)

### Community 47 - "schema.ts"
Cohesion: 0.10
Nodes (24): env, ADR-0004, place(), Seed, square(), Db, categoryName, cityNote (+16 more)

### Community 48 - "jev.ts"
Cohesion: 0.14
Nodes (15): classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp(), call(), JEV_MAX_SIDE (+7 more)

### Community 49 - "main.ts"
Cohesion: 0.18
Nodes (9): anthropic, { db, pool }, env, health, queue, redis, worker, PRODUCT_NAME (+1 more)

### Community 50 - "serverEnv"
Cohesion: 0.18
Nodes (11): CapturePage(), GuardedCapture(), metadata, register(), handleAuth(), ownerAuth(), g, serverEnv() (+3 more)

### Community 51 - "[lang]/feedback/page.tsx"
Cohesion: 0.14
Nodes (19): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), one(), Props, SuggestionForm() (+11 more)

### Community 52 - "taxonomy.ts"
Cohesion: 0.10
Nodes (28): ADR-0005, ADR-0006, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, taxonomyText, CAPTION_MAX_CHARS, JOKE_MAX_CHARS, JudgeInput (+20 more)

### Community 53 - "src/storage.ts"
Cohesion: 0.14
Nodes (21): storage, { db, pool }, env, queue, redis, seeded, seedNote(), storage (+13 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.18
Nodes (9): jpeg(), env, outDir, root, FIX, jev(), createAnthropicClient(), createHaikuTriage() (+1 more)

### Community 55 - "cache-headers.ts"
Cohesion: 0.15
Nodes (18): generateMetadata(), generateMetadata(), PublicLayout(), viewport, LocaleSwitch(), Props, Switch(), messages() (+10 more)

### Community 56 - "public-data.ts"
Cohesion: 0.24
Nodes (14): GET(), GET(), Browse(), Home(), publicShortLived(), cachedNeighbourhoods(), cachedPublicNote(), cachedWallCount() (+6 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.22
Nodes (10): chooseLocated(), choosePhoto(), field(), GeoResult, prefill(), renderScreen(), saveButton(), saved() (+2 more)

### Community 58 - "settle.ts"
Cohesion: 0.14
Nodes (17): Analysis stages, Commands, Configuration, Dependencies, Health check, @ra/worker, cacheTags(), setStatus() (+9 more)

### Community 59 - "ADDED Requirements"
Cohesion: 0.07
Nodes (28): ADDED Requirements, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Official Quarters and Neighbourhoods in the City of Athens, Requirement: Places are not guessed (+20 more)

### Community 60 - "migrate.int.test.ts"
Cohesion: 0.11
Nodes (11): CONFIG, lines, space, type, violations, script, valid, core (+3 more)

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "review/[id]/page.tsx"
Cohesion: 0.12
Nodes (25): metadata, OwnerHome(), OwnerPage(), Detail(), DONE, ERRORS, Facts(), metadata (+17 more)

### Community 64 - "queries.ts"
Cohesion: 0.15
Nodes (21): ids(), countWall(), filterConditions(), getPublicCityNote(), listWall(), MAP_MAX_POINTS, MapFeature, MapFeed (+13 more)

### Community 65 - "owner.ts"
Cohesion: 0.25
Nodes (12): body, PATCH(), POST(), privateNoStore(), hasSession(), isOwner(), ownerGuard(), UnauthorizedError (+4 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "feedback.int.test.ts"
Cohesion: 0.17
Nodes (11): createTurnstileVerifier(), approved(), deps(), freshIp(), vote(), TurnstileVerifier, createRateLimiter(), RateLimiter (+3 more)

### Community 70 - "(owner)/layout.tsx"
Cohesion: 0.47
Nodes (4): metadata, RootLayout(), viewport, PwaProvider()

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.18
Nodes (18): Detail(), generateMetadata(), NotePage(), Props, PreviewCard(), categoryLabel(), imgSrcSet(), placeName() (+10 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.13
Nodes (12): GET(), CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, g (+4 more)

### Community 75 - "database"
Cohesion: 0.29
Nodes (11): approve(), done(), merge(), reject(), saveRoadmap(), approveSuggestion(), isUuid(), mergeSuggestion() (+3 more)

### Community 76 - "image.ts"
Cohesion: 0.12
Nodes (19): retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised() (+11 more)

### Community 77 - "i18n/index.ts"
Cohesion: 0.27
Nodes (7): SuggestionCard(), CATALOGUES, formatDate(), el, en, Messages, BoardItem

### Community 78 - "lib/feedback.ts"
Cohesion: 0.22
Nodes (15): POST(), STATUS, GET(), POST(), clientIp(), ADR-0001, feedbackDeps(), readCookie() (+7 more)

### Community 79 - "recomputePlace"
Cohesion: 0.06
Nodes (40): probe(), startHealthServer(), Context, D1. Four tables, one assignment function, D2. Terms, D3. Seed data, D4. Geocoder-named areas are ordinary rows, D5. Public Nominatim behind a small adapter (+32 more)

### Community 80 - "owner-review.ts"
Cohesion: 0.15
Nodes (18): ActionResult, baseQuery(), blankToNull(), countReviewQueue(), filterWhere(), getReviewNote(), listReviewQueue(), LOW_FAMILY_CONFIDENCE (+10 more)

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.16
Nodes (14): JudgeModel, attrs, ctx(), deps(), goodOutput, revalidated, runAll(), Script (+6 more)

### Community 82 - "context"
Cohesion: 0.29
Nodes (10): context, target, build, build, build, build, x-dev, build (+2 more)

### Community 83 - "s3-buckets"
Cohesion: 0.20
Nodes (10): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, S3_BUCKET_PHOTOS, depends_on, entrypoint, environment, image (+2 more)

### Community 85 - "upload.ts"
Cohesion: 0.15
Nodes (9): OriginalExt, queued, MAX_REMARK_CHARS, MAX_UPLOAD_BYTES, PHOTO_TYPES, UploadFields, uploadFieldsSchema, UploadPhoto (+1 more)

### Community 86 - "healthcheck"
Cohesion: 0.40
Nodes (10): interval, retries, start_interval, start_period, test, timeout, healthcheck, healthcheck (+2 more)

### Community 87 - "src/feedback.ts"
Cohesion: 0.12
Nodes (20): State, Turnstile, Window, ADR-0009, roadmapStatus, BODY_MAX, clean(), DISPLAY_NAME_MAX (+12 more)

### Community 88 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 89 - "x-common-env"
Cohesion: 0.10
Nodes (19): x-common-env, DATABASE_URL, REDIS_URL, REVALIDATE_SECRET, S3_ACCESS_KEY_ID, S3_BUCKET_PHOTOS, S3_ENDPOINT, S3_FORCE_PATH_STYLE (+11 more)

### Community 90 - "migrate"
Cohesion: 0.15
Nodes (13): postgres, DATABASE_URL, OWNER_EMAIL, OWNER_PASSWORD, command, depends_on, environment, init (+5 more)

### Community 91 - "@ra/web"
Cohesion: 0.33
Nodes (6): Commands, Configuration, Dependencies, Layout, @ra/web, Routes

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "MODIFIED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, MODIFIED Requirements, Requirement: City Note detail page, Requirement: Filters, Requirement: Interactive map, Requirement: Photo wall, Requirement: Place filters, Requirement: Text search (+14 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): Deployment, Documentation, Quickstart, Rediculous Athens, Repository layout, Services

### Community 95 - "Tasks"
Cohesion: 0.22
Nodes (8): 1. Auth foundation in core, 2. Web app, 3. Internal route, 4. Remove the old code and configure, 5. Documentation, 6. Integration checks, Tasks, Workflow follow-up

### Community 97 - "captured-at-field.tsx"
Cohesion: 0.18
Nodes (11): LocState, NO_COORDINATES, Photo, PIN_REASON, PinMap, CapturedAtDraft, CapturedAtField(), HINT (+3 more)

### Community 98 - "revalidate/route.ts"
Cohesion: 0.22
Nodes (9): app, POST(), call(), revalidateTag, bodySchema, createRevalidateClient(), parseRevalidateTags(), REVALIDATE_PATH (+1 more)

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 101 - "createDb"
Cohesion: 0.18
Nodes (9): globalSetup(), OWNER, OWNER_STATE, publicSeeder(), seeder, forgetAttempts(), envExample, rateLimit (+1 more)

### Community 102 - "feedback.spec.ts"
Cohesion: 0.25
Nodes (8): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, suggestion, suggestionVote, @playwright/test

### Community 103 - "worker"
Cohesion: 0.33
Nodes (6): worker, command, init, ports, pull_policy, working_dir

### Community 104 - "image-route.ts"
Cohesion: 0.27
Nodes (8): GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), storage(), isVariantWidth()

### Community 105 - "sign-in-form.tsx"
Cohesion: 0.24
Nodes (7): metadata, SignInPage(), authClient, Failure, message(), SignInForm(), subscribe()

### Community 106 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1: A capped set of HTML markers over the existing layers, D2: Selection is a pure function run when the map is idle, D3: Cluster photos use a `best` cluster property, D4: Hide the dot with feature state, once the photo has loaded, D5: Sizes come from the Utopia scale and the map's width, D6: Events and accessibility, Decisions (+4 more)

### Community 107 - "database"
Cohesion: 0.41
Nodes (11): field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), database(), requireOwner() (+3 more)

### Community 108 - "MODIFIED Requirements"
Cohesion: 0.20
Nodes (9): MODIFIED Requirements, Requirement: Out-of-area warning for manual coordinates, Requirement: Owner can correct Location, Requirement: Upload validation, Scenario: Elsewhere in Attica, Scenario: Latitude and longitude swapped, Scenario: Missing location, Scenario: Out-of-area location (+1 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 110 - "ref_node_path"
Cohesion: 0.53
Nodes (3): PUBLISHED, readHostEnv(), toHostEnv()

### Community 111 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 112 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 113 - "anthropic.ts"
Cohesion: 0.20
Nodes (8): createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), judgementRuleViolation(), triageOutputSchemaForLlm, AttributeId

### Community 114 - "Requirement: L0 deterministic checks"
Cohesion: 0.40
Nodes (4): MODIFIED Requirements, Requirement: L0 deterministic checks, Scenario: Elsewhere in Attica is not flagged, Scenario: Near-duplicate is flagged, not merged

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

### Community 123 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 124 - "Requirement: Owner authentication"
Cohesion: 0.67
Nodes (3): Requirement: Owner authentication, Scenario: Owner signs in, Scenario: Viewer cannot mutate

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
Cohesion: 0.20
Nodes (9): volumes, pgdata, redisdata, s3data, x-watch-core, action, ignore, path (+1 more)

### Community 132 - "owner/feedback/page.tsx"
Cohesion: 0.28
Nodes (8): FeedbackModerationPage(), metadata, Moderation(), NOTICES, votesOf(), listModeration(), RESPONSE_MAX, ROADMAP_STATUSES

### Community 133 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 134 - "fallback.ts"
Cohesion: 0.32
Nodes (6): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.48
Nodes (7): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter

### Community 136 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Placement logic, 2. Pinned Photos on the map, 3. Decisions and docs, 4. Integration checks, Tasks

### Community 137 - "@ra/core"
Cohesion: 0.33
Nodes (6): Build output, Database, Exports, Layout, @ra/core, Tests

## Knowledge Gaps
- **22 isolated node(s):** `../../tsconfig.base.json`, `../../tsconfig.base.json`, `ADR-0014`, `ADR-0001`, `ADR-0014` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 855 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `worker`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `../../tsconfig.base.json`, `ADR-0014` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `city-note-capture Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `react` connect `review/[id]/page.tsx` to `captured-at-field.tsx`, `owner/feedback/page.tsx`, `next`, `(owner)/layout.tsx`, `web/package.json`, `notes/[id]/page.tsx`, `sign-in-form.tsx`, `city-map.tsx`, `owner.int.test.ts`, `serverEnv`, `[lang]/feedback/page.tsx`, `cache-headers.ts`, `src/feedback.ts`, `public-data.ts`, `devDependencies`, `manual-location.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._