# Graph Report - city-notes-group-city-notes-by-places-and-address  (2026-12-02)

## Corpus Check
- 302 files · ~134,859 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 27 file(s) not represented in the graph (top: .css 11, (none) 9, .geojson 5)

## Summary
- 2155 nodes · 4373 edges · 144 communities (135 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `beae6033`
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
- ADR 0002 PostGIS Postgres as single system of record
- run-sample.ts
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
- schema.ts
- jev.ts
- main.ts
- next
- [lang]/feedback/page.tsx
- taxonomy.ts
- src/storage.ts
- adapters.test.ts
- public-data.ts
- geocoder.ts
- capture-screen.test.tsx
- queues.ts
- ADDED Requirements
- migrate.int.test.ts
- sw.ts
- review/[id]/page.tsx
- queries.ts
- @ra/worker
- redis
- rehearse-restore.sh script
- feedback.int.test.ts
- backup.sh
- upload.ts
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
- MODIFIED Requirements
- Rediculous Athens
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- captured-at-field.tsx
- Requirement: Secrets via environment
- postgres
- Requirement: Sign-in is rate-limited
- createDb
- feedback.spec.ts
- image-route.ts
- health.int.test.ts
- sign-in-form.tsx
- Decisions
- privateNoStore
- MODIFIED Requirements
- map.spec.ts
- owner-account.int.test.ts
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
- fallback.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Tasks
- @ra/core
- places-seed.int.test.ts
- moveLocation
- ref_zod
- revalidate/route.ts
- ADR 0007 Photos in private Hetzner bucket served through web app
- fetch-places.sh

## God Nodes (most connected - your core abstractions)
1. `database()` - 39 edges
2. `messages()` - 33 edges
3. `Glossary` - 31 edges
4. `next` - 30 edges
5. `serverEnv()` - 27 edges
6. `Requirements` - 27 edges
7. `recomputePlace()` - 26 edges
8. `environment` - 24 edges
9. `cityNote` - 23 edges
10. `react` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts
- `The path of a City Note` --references--> `recomputePlace()`  [INFERRED]
  docs/architecture.md → packages/core/src/location.ts
- `D1. Four tables, one assignment function` --references--> `recomputePlace()`  [INFERRED]
  openspec/changes/group-city-notes-by-places-and-address/design.md → packages/core/src/location.ts
- `D3. Seed data` --references--> `recomputePlace()`  [INFERRED]
  openspec/changes/group-city-notes-by-places-and-address/design.md → packages/core/src/location.ts
- `D4. Geocoder-named areas are ordinary rows` --references--> `recomputePlace()`  [INFERRED]
  openspec/changes/group-city-notes-by-places-and-address/design.md → packages/core/src/location.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (144 total, 9 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+38 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.12
Nodes (30): ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption, Captured at, Category (+22 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (18): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: One-command local stack, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+10 more)

### Community 4 - "web/package.json"
Cohesion: 0.08
Nodes (25): dependencies, better-auth@1.7.29, bullmq@6.7.10, exifr@^7.1.3, hono@4.13.23, idb@8.0.4, ioredis@^6.1.0, next@16.4.6 (+17 more)

### Community 5 - "createDb"
Cohesion: 0.31
Nodes (9): globalSetup(), forgetAttempts(), input, OwnerAccountError, OwnerAccountResult, setOwnerAccount(), ADR-0014, main() (+1 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "src/env.ts"
Cohesion: 0.20
Nodes (9): CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, url, WebEnv, WorkerEnv (+1 more)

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
Cohesion: 0.10
Nodes (31): PinMap(), PinMapProps, boundsOf(), Card, CityMap(), CityMapProps, MapLogo(), MiniMapLazy (+23 more)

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
Cohesion: 0.08
Nodes (29): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT, JEV_API_KEY, JEV_BASE_URL (+21 more)

### Community 25 - "database"
Cohesion: 0.18
Nodes (15): GET(), register(), handleAuth(), ownerAuth(), database(), g, serverEnv(), feedbackDeps() (+7 more)

### Community 26 - "owner-auth.int.test.ts"
Cohesion: 0.17
Nodes (14): createOwnerAuth(), DISABLED_AUTH_PATHS, call(), createOwner(), served(), sessionFor(), signIn(), OWNER_PASSWORD_MIN_LENGTH (+6 more)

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
Cohesion: 0.16
Nodes (16): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+8 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.19
Nodes (15): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), ATHENS_CENTRE, Axis, Coordinate (+7 more)

### Community 32 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.43
Nodes (6): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads

### Community 33 - "run-sample.ts"
Cohesion: 0.09
Nodes (19): anthropic, BASE, { db, pool }, deps, dotenv, env, files, geocodeQueue (+11 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.26
Nodes (15): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+7 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (9): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core (+1 more)

### Community 36 - "captured-at.ts"
Cohesion: 0.30
Nodes (10): athensOffsetMs(), athensWallToIso(), checkCapturedAt(), exifToAthensWall(), instantToAthensWall(), readCapturedAt(), readExifWall(), FILE_DATE (+2 more)

### Community 37 - "next"
Cohesion: 0.11
Nodes (35): BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog(), Props, byParent(), PlaceFilter() (+27 more)

### Community 38 - "Operations"
Cohesion: 0.13
Nodes (15): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. Verify (_check on go-live_), Authentication dependencies, Deploy, Disaster recovery, Operations (+7 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "layout.tsx"
Cohesion: 0.16
Nodes (11): metadata, RootLayout(), viewport, dynamic, dynamicParams, generateStaticParams, GET, revalidate (+3 more)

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
Cohesion: 0.13
Nodes (10): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth, Local development is one Compose stack with one env file; production stays per app on Coolify, Authentication is delegated to maintained components (+2 more)

### Community 45 - "flow.ts"
Cohesion: 0.13
Nodes (25): Analysis stages, The path of a City Note, sweepAddresses(), PipelineDeps, setStatus(), createAnalysisWorker(), HANDLERS, LIVE_STATES (+17 more)

### Community 46 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 47 - "schema.ts"
Cohesion: 0.08
Nodes (29): env, ADR-0004, JudgementResult, categoryName, cityNote, cityNoteStatus, judgement, judgementConfidence (+21 more)

### Community 48 - "jev.ts"
Cohesion: 0.11
Nodes (18): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp() (+10 more)

### Community 49 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue, redis (+4 more)

### Community 50 - "next"
Cohesion: 0.20
Nodes (12): CapturePage(), GuardedCapture(), metadata, metadata, OwnerHome(), OwnerPage(), hasSession(), isOwner() (+4 more)

### Community 51 - "[lang]/feedback/page.tsx"
Cohesion: 0.06
Nodes (52): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+44 more)

### Community 52 - "taxonomy.ts"
Cohesion: 0.12
Nodes (22): ADR-0006, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, taxonomyText, CAPTION_MAX_CHARS, JOKE_MAX_CHARS, JudgeInput, ATTRIBUTE_IDS (+14 more)

### Community 53 - "src/storage.ts"
Cohesion: 0.14
Nodes (20): storage, { db, pool }, env, geocodeQueue, queue, redis, seeded, seedNote() (+12 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.15
Nodes (10): jpeg(), core, env, outDir, root, FIX, jev(), createAnthropicClient() (+2 more)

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
Cohesion: 0.08
Nodes (25): ADR-0003, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, answer, PIRAEUS, revalidated, RATE_LIMIT_PAUSE_MS (+17 more)

### Community 59 - "ADDED Requirements"
Cohesion: 0.07
Nodes (28): ADDED Requirements, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Official Quarters and Neighbourhoods in the City of Athens, Requirement: Places are not guessed (+20 more)

### Community 60 - "migrate.int.test.ts"
Cohesion: 0.15
Nodes (8): script, valid, appliedCount(), main(), CLI, TSX, MIGRATION_LOCK_KEY, runMigrations()

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "review/[id]/page.tsx"
Cohesion: 0.07
Nodes (48): field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), addressState(), Detail() (+40 more)

### Community 64 - "queries.ts"
Cohesion: 0.09
Nodes (30): ids(), place(), Seed, square(), EMPTY_FILTERS, PLACE_LEVELS, countWall(), detailColumns (+22 more)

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
Nodes (11): suggestion, approved(), deps(), freshIp(), vote(), TurnstileVerifier, RateLimiter, RateLimitResult (+3 more)

### Community 70 - "upload.ts"
Cohesion: 0.14
Nodes (10): OriginalExt, lookups, queued, MAX_REMARK_CHARS, MAX_UPLOAD_BYTES, PHOTO_TYPES, UploadFields, uploadFieldsSchema (+2 more)

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.17
Nodes (20): Detail(), generateMetadata(), NotePage(), Props, PreviewCard(), categoryLabel(), imgSrcSet(), Tile() (+12 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.23
Nodes (7): CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, nextConfig

### Community 75 - "volumes"
Cohesion: 0.50
Nodes (4): volumes, pgdata, redisdata, s3data

### Community 76 - "image.ts"
Cohesion: 0.14
Nodes (19): StageResult, retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages (+11 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.26
Nodes (15): Collection, DEFAULT_SEED_DIR, Feature, load(), merged(), ordinalEn(), Quarter, Row (+7 more)

### Community 78 - "lib/feedback.ts"
Cohesion: 0.19
Nodes (15): POST(), STATUS, GET(), POST(), clientIp(), ADR-0001, readCookie(), voterCookieHeader() (+7 more)

### Community 79 - "recomputePlace"
Cohesion: 0.14
Nodes (16): publicSeeder(), seed(), Context, D1. Four tables, one assignment function, D2. Terms, D3. Seed data, D4. Geocoder-named areas are ordinary rows, D5. Public Nominatim behind a small adapter (+8 more)

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.13
Nodes (16): attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll(), Script (+8 more)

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
Cohesion: 0.11
Nodes (29): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), metadata, Moderation() (+21 more)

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

### Community 93 - "MODIFIED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, MODIFIED Requirements, Requirement: City Note detail page, Requirement: Filters, Requirement: Interactive map, Requirement: Photo wall, Requirement: Place filters, Requirement: Text search (+14 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): Deployment, Documentation, Quickstart, Rediculous Athens, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "captured-at-field.tsx"
Cohesion: 0.18
Nodes (11): LocState, NO_COORDINATES, Photo, PIN_REASON, PinMap, CapturedAtDraft, CapturedAtField(), HINT (+3 more)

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
Nodes (8): OWNER, OWNER_STATE, seeder, envExample, rateLimit, PUBLISHED, readHostEnv(), toHostEnv()

### Community 102 - "feedback.spec.ts"
Cohesion: 0.28
Nodes (7): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, suggestionVote, @playwright/test

### Community 103 - "image-route.ts"
Cohesion: 0.26
Nodes (8): GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), isVariantWidth(), Storage

### Community 104 - "health.int.test.ts"
Cohesion: 0.30
Nodes (5): probe(), startHealthServer(), checkHealth(), HealthReport, withTimeout()

### Community 105 - "sign-in-form.tsx"
Cohesion: 0.24
Nodes (7): metadata, SignInPage(), authClient, Failure, message(), SignInForm(), subscribe()

### Community 106 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1: A capped set of HTML markers over the existing layers, D2: Selection is a pure function run when the map is idle, D3: Cluster photos use a `best` cluster property, D4: Hide the dot with feature state, once the photo has loaded, D5: Sizes come from the Utopia scale and the map's width, D6: Events and accessibility, Decisions (+4 more)

### Community 107 - "privateNoStore"
Cohesion: 0.25
Nodes (14): body, PATCH(), POST(), privateNoStore(), ownerGuard(), analysisQueue(), g, geocodeQueue() (+6 more)

### Community 108 - "MODIFIED Requirements"
Cohesion: 0.20
Nodes (9): MODIFIED Requirements, Requirement: Out-of-area warning for manual coordinates, Requirement: Owner can correct Location, Requirement: Upload validation, Scenario: Elsewhere in Attica, Scenario: Latitude and longitude swapped, Scenario: Missing location, Scenario: Out-of-area location (+1 more)

### Community 109 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 110 - "owner-account.int.test.ts"
Cohesion: 0.23
Nodes (10): alive(), auth(), core, first, run, signIn(), account, session (+2 more)

### Community 111 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 112 - "owner.int.test.ts"
Cohesion: 0.13
Nodes (14): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+6 more)

### Community 113 - "anthropic.ts"
Cohesion: 0.12
Nodes (17): ADR-0005, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), JudgementOutput, judgementOutputSchema (+9 more)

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

### Community 123 - "transliterate.ts"
Cohesion: 0.21
Nodes (10): latin(), namedArea(), BEFORE_V_OR_F, GAMMA_PAIRS, joined(), Letter, letters(), SINGLE (+2 more)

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
Cohesion: 0.22
Nodes (9): GeocodeResult, Database, NEAR_BOUNDARY_M, NO_ADDRESS, Official, officialPlaces(), Tx, ATHENS_SLUG (+1 more)

### Community 132 - "compose.test.ts"
Cohesion: 0.20
Nodes (6): webEnvSchema, apps, compose, composeText, example, root

### Community 133 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 134 - "fallback.ts"
Cohesion: 0.32
Nodes (6): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult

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

### Community 139 - "moveLocation"
Cohesion: 0.25
Nodes (7): D7. Storage and search, 1. Place data, 2. Address lookup, 3. Browsing and review, 4. Wrap-up, Tasks, moveLocation()

### Community 140 - "ref_zod"
Cohesion: 0.36
Nodes (5): bodySchema, createRevalidateClient(), parseRevalidateTags(), REVALIDATE_PATH, SECRET

### Community 141 - "revalidate/route.ts"
Cohesion: 0.47
Nodes (4): app, POST(), call(), revalidateTag

### Community 142 - "ADR 0007 Photos in private Hetzner bucket served through web app"
Cohesion: 0.53
Nodes (5): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket, Fixed WebP variants 320/800/1600 (EXIF stripped)

### Community 143 - "fetch-places.sh"
Cohesion: 0.70
Nodes (4): attica(), fetch(), fetch-places.sh script, write()

## Knowledge Gaps
- **22 isolated node(s):** `ADR-0010`, `ADR-0007`, `ADR-0004`, `ADR-0003`, `../../tsconfig.base.json` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 873 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `postgres`, `web`, `architecture.md`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `ADR-0010`, `ADR-0007`, `ADR-0004` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `yaml` connect `core/package.json` to `compose.test.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `react` connect `city-map.tsx` to `captured-at-field.tsx`, `web/package.json`, `next`, `notes/[id]/page.tsx`, `sign-in-form.tsx`, `layout.tsx`, `owner.int.test.ts`, `next`, `[lang]/feedback/page.tsx`, `public-data.ts`, `src/feedback.ts`, `devDependencies`, `review/[id]/page.tsx`, `manual-location.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._