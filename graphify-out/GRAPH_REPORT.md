# Graph Report - city-notes-consistent-site-nav  (2026-12-10)

## Corpus Check
- 372 files · ~179,791 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .css 15, (none) 9, .geojson 9)

## Summary
- 2725 nodes · 5795 edges · 174 communities (158 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `f5b1a6f0`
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
- db/index.ts
- geocoder.ts
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- with
- owner/layout.tsx
- CaptureScreen
- site-header.tsx
- flow.ts
- filters.ts
- Operations
- scripts
- react
- schema.ts
- lib/feedback.ts
- Development
- architecture.md
- review/[id]/page.tsx
- Requirements
- places-seed.ts
- ADDED Requirements
- web/package.json
- src/city.ts
- Requirements
- Requirements
- feedback.int.test.ts
- health.int.test.ts
- queries.ts
- lib/owner.ts
- Decisions
- tile.tsx
- Requirements
- captured-at.ts
- Proposal
- revalidate/route.ts
- x-common-env
- run-sample.ts
- redis
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- db.ts
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- compose.test.ts
- image.ts
- places-seed.ts
- queues-entrypoint.sh
- concurrency
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- Requirements
- Requirement: Internal cache refresh is authenticated
- healthcheck
- owner.int.test.ts
- Architecture
- database
- migrate
- capture-screen.test.tsx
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
- sign-in-form.tsx
- Requirement: Links to Owner pages
- Proposal
- Tasks
- ADR 0002 PostGIS Postgres as single system of record
- pinned-photo.tsx
- Tasks
- details.spec.ts
- colour-contrast.test.ts
- instrumentation.ts
- Deployment guide
- filters.ts
- owner.test.ts
- Requirement: Single local environment file
- Requirement: Source changes reach the running stack
- Requirement: Production images are built by CI
- Requirement: Cache policy
- Requirement: Cloudflare in front of all public traffic
- Requirement: Database migrations before release
- Requirement: Local database is ready before the apps start
- Requirement: Local services receive only their own settings
- @city-notes/web
- Requirement: Owner authentication
- Requirement: Queue dashboard
- Requirement: Queue dashboard authentication
- Requirement: Queue dashboard is read-only
- Requirement: Queue dashboard refuses to run unprotected
- Requirement: Single-server service topology
- compose.yaml
- taxonomy.ts
- Requirement: Which caption is shown
- permissions
- convert-places.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- @city-notes/worker
- capture/location.ts
- owner-account.ts
- devDependencies
- drizzle-orm@0.45.4
- gen-utopia.mjs
- Requirement: Text search
- Requirement: Interactive map
- main.ts
- Requirement: Photo wall
- Requirement: Pinned Photos on the map
- i18n/index.ts
- Requirement: The map stays uncrowded
- Requirement: City Note detail page
- Requirement: Filters
- Requirement: Wall and map together
- fetch-places.sh
- Requirement: Pinned Photo interaction
- @testing-library/jest-dom
- Requirement: Pinned Photos on clusters
- Requirement: Tilt looks hand-pinned and stays put
- eslint@^9
- [lang]/feedback/page.tsx
- lib/city.ts
- @types/react-dom@^19
- ref_vitest
- on
- 0024-public-pages-use-the-instant-print-look.md
- typescript@^5
- Requirement: Details panel on wide screens
- downscale.ts
- scripts
- Requirement: Details are addressable
- Requirement: Details modal on phones

## God Nodes (most connected - your core abstractions)
1. `messages()` - 53 edges
2. `next` - 42 edges
3. `database()` - 41 edges
4. `ownerMessages()` - 37 edges
5. `react` - 33 edges
6. `Glossary` - 31 edges
7. `serverEnv()` - 28 edges
8. `Requirements` - 28 edges
9. `cityNote` - 26 edges
10. `createDb()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Analysis stages` --references--> `ingest()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/ingest.ts
- `Run 1: 2026-12-02, 20 stock photos` --references--> `prepareJevImage()`  [INFERRED]
  docs/operations.md → packages/core/src/analysis/jev.ts
- `A language` --references--> `intlLocale()`  [INFERRED]
  docs/development.md → apps/web/lib/i18n/index.ts
- `The path of a City Note` --references--> `settle()`  [INFERRED]
  docs/architecture.md → packages/core/src/pipeline/settle.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (174 total, 16 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption, Requirement: Caption guardrails, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap (+40 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.17
Nodes (9): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket (+1 more)

### Community 2 - "Glossary"
Cohesion: 0.11
Nodes (33): Rediculous Athens, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption (+25 more)

### Community 3 - "Requirements"
Cohesion: 0.11
Nodes (17): platform-infrastructure Specification, Purpose, Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Object storage for photos, Requirement: Originals are private, variants are public (+9 more)

### Community 4 - "web/package.json"
Cohesion: 0.09
Nodes (23): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, next@16.4.6 (+15 more)

### Community 5 - "pinned-photos.ts"
Cohesion: 0.09
Nodes (29): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), Candidate, COVER_SHARE, GAP (+21 more)

### Community 6 - "package.json"
Cohesion: 0.05
Nodes (42): eslintConfig, core, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2 (+34 more)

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
Nodes (26): boundsOf(), CityMap(), CityMapProps, keepOutRects(), lngLatOf(), Ranked, unique(), PinnedPhoto() (+18 more)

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
Cohesion: 0.11
Nodes (19): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Light and dark basemap, Requirement: Performance on phones, Requirement: Pinned Photos keep the map smooth, Requirement: Place filters, Requirement: Public visibility rule (+11 more)

### Community 24 - "environment"
Cohesion: 0.07
Nodes (34): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, CITY, DATABASE_URL, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT (+26 more)

### Community 25 - "mini-map.tsx"
Cohesion: 0.17
Nodes (13): PinMap, PinMap(), PinMapProps, MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark() (+5 more)

### Community 26 - "db/index.ts"
Cohesion: 0.12
Nodes (18): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, storage, forgetAttempts(), OWNER (+10 more)

### Community 27 - "geocoder.ts"
Cohesion: 0.12
Nodes (19): AreaName, Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, Geocoder, GeocoderError (+11 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2, @serwist/turbopack@9.6.0, sharp@^0.35.6, @testing-library/react@16.3.3, @testing-library/user-event@^14.6.13 (+12 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.11
Nodes (23): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+15 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.21
Nodes (15): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate() (+7 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (46): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+38 more)

### Community 33 - "owner/layout.tsx"
Cohesion: 0.11
Nodes (15): metadata, OfflineLayout(), viewport, generateMetadata(), OwnerLayout(), viewport, generateMetadata(), PublicLayout() (+7 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.19
Nodes (20): CaptureScreen(), LocState, NO_COORDINATES, Photo, CapturedAtDraft, CapturedAtField(), addToOutbox(), discardEntry() (+12 more)

### Community 35 - "site-header.tsx"
Cohesion: 0.15
Nodes (16): isCurrent(), AtPath(), authClient, OwnerRow(), Row(), AtPath(), Header(), Props (+8 more)

### Community 36 - "flow.ts"
Cohesion: 0.11
Nodes (34): Analysis stages, cityNote, sweepAddresses(), cacheTags(), PipelineConfig, PipelineDeps, setStatus(), StageContext (+26 more)

### Community 37 - "filters.ts"
Cohesion: 0.11
Nodes (27): BrowseView(), BrowseViewProps, CityMap, noteIdIn(), Check(), FilterDialog(), Props, byParent() (+19 more)

### Community 38 - "Operations"
Cohesion: 0.13
Nodes (15): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+7 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "react"
Cohesion: 0.10
Nodes (30): CapturePage(), GuardedCapture(), Props, BrowseLayout(), ADR-0023, DetailSlot(), Frame, FrameContext (+22 more)

### Community 41 - "schema.ts"
Cohesion: 0.08
Nodes (27): ADR-0004, categoryName, cityNoteStatus, deployment, judgement, judgementConfidence, locationSource, multiPolygon (+19 more)

### Community 42 - "lib/feedback.ts"
Cohesion: 0.15
Nodes (21): POST(), STATUS, GET(), POST(), clientIp(), ADR-0001, feedbackDeps(), readCookie() (+13 more)

### Community 43 - "Development"
Cohesion: 0.10
Nodes (21): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+13 more)

### Community 44 - "architecture.md"
Cohesion: 0.09
Nodes (18): Landing page copy, Place data and licences, The `athens` city, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included (+10 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.12
Nodes (32): generateMetadata(), generateMetadata(), Dashboard(), generateMetadata(), OwnerPage(), Stat(), addressState(), Detail() (+24 more)

### Community 46 - "Requirements"
Cohesion: 0.08
Nodes (25): public-visual-design Specification, Purpose, Requirement: Controls without boxes, Requirement: Details read like a post, Requirement: Every public page matches, Requirement: Facts stay quiet and readable, Requirement: Instant-print look, Requirement: Legibility is kept (+17 more)

### Community 47 - "places-seed.ts"
Cohesion: 0.11
Nodes (21): PLACES_DIR, district, municipality, quarter, DEFAULT_CITIES_DIR, featureSchema, insert(), nowhere (+13 more)

### Community 48 - "ADDED Requirements"
Cohesion: 0.09
Nodes (22): ADDED Requirements, Purpose, Requirement: An unsaved capture is not lost, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Owner row, Requirement: Public pages carry no Owner row, Requirement: Sign out (+14 more)

### Community 49 - "web/package.json"
Cohesion: 0.15
Nodes (12): esbuild@^0.28.2, eslint-config-next@16.4.6, serwist@9.6.0, @types/react@^19, name, private, type, version (+4 more)

### Community 50 - "src/city.ts"
Cohesion: 0.06
Nodes (51): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, @testcontainers/postgresql@12.2.2, BoundingBox, City, CityConfig, cityEntrySchema, CityError (+43 more)

### Community 51 - "Requirements"
Cohesion: 0.09
Nodes (21): owner-dashboard Specification, Purpose, Requirement: City Note statistics, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages, Requirement: Owner home is a dashboard, Requirement: Public footer links to the Owner sign-in (+13 more)

### Community 52 - "Requirements"
Cohesion: 0.09
Nodes (22): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 53 - "feedback.int.test.ts"
Cohesion: 0.23
Nodes (10): approveSuggestion(), approved(), deps(), freshIp(), vote(), votesOf(), listModeration(), rejectSuggestion() (+2 more)

### Community 54 - "health.int.test.ts"
Cohesion: 0.15
Nodes (12): GET(), redis(), probe(), startHealthServer(), checkHealth(), HealthReport, withTimeout(), RateLimiter (+4 more)

### Community 55 - "queries.ts"
Cohesion: 0.11
Nodes (30): cachedPlaceOptions(), LIST_TAG, noteTag(), ids(), place(), Seed, square(), WallOrder (+22 more)

### Community 56 - "lib/owner.ts"
Cohesion: 0.26
Nodes (14): body, PATCH(), POST(), GET(), privateNoStore(), hasSession(), startsAt(), isOwner() (+6 more)

### Community 57 - "Decisions"
Cohesion: 0.17
Nodes (11): A counting script enforces the budget, Context, Decisions, Design, Goals / Non-Goals, Keep the three groups, shrink them, Risks / Trade-offs, Target for the cleanup (+3 more)

### Community 58 - "tile.tsx"
Cohesion: 0.29
Nodes (8): imgSrcSet(), Tile(), Props, Wall(), tiltFor(), ADR-0007, WallTile, Category

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "captured-at.ts"
Cohesion: 0.21
Nodes (14): prefill(), CapturedAtCheck, CapturedAtPrefill, checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs() (+6 more)

### Community 61 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

### Community 62 - "revalidate/route.ts"
Cohesion: 0.18
Nodes (11): app, POST(), call(), revalidateTag, hono@4.13.23, bodySchema, createRevalidateClient(), parseRevalidateTags() (+3 more)

### Community 64 - "x-common-env"
Cohesion: 0.18
Nodes (11): x-common-env, CITY, DATABASE_URL, REDIS_URL, REVALIDATE_SECRET, S3_ACCESS_KEY_ID, S3_BUCKET_PHOTOS, S3_ENDPOINT (+3 more)

### Community 65 - "run-sample.ts"
Cohesion: 0.06
Nodes (37): city, env, outDir, root, anthropic, BASE, city, { db, pool } (+29 more)

### Community 66 - "redis"
Cohesion: 0.13
Nodes (19): migrate, redis, s3-buckets, condition, depends_on, condition, condition, worker (+11 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.10
Nodes (23): State, Turnstile, Window, ADR-0009, BOARD_SORTS, BoardSort, BODY_MAX, clean() (+15 more)

### Community 70 - "db.ts"
Cohesion: 0.36
Nodes (4): handleAuth(), ownerAuth(), g, server-only

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.15
Nodes (24): Detail(), InterceptedNote(), Props, Detail(), generateMetadata(), NotePage(), Props, NoteDetail() (+16 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.12
Nodes (18): OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule, cacheRules() (+10 more)

### Community 75 - "compose.test.ts"
Cohesion: 0.22
Nodes (5): apps, compose, composeText, example, root

### Community 76 - "image.ts"
Cohesion: 0.11
Nodes (21): retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised() (+13 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.09
Nodes (23): city, env, publicSeeder(), seed(), Four place levels, from official boundaries where they exist, GeocodeResult, transliteratorFor(), Database (+15 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.15
Nodes (14): JudgeModel, attrs, ctx(), deps(), goodOutput, revalidated, runAll(), Script (+6 more)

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

### Community 87 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 88 - "Architecture"
Cohesion: 0.22
Nodes (9): Architecture, Browsing and images, Caching, Configuration and startup, Feedback board, One city per deployment, Owner authentication, Packages (+1 more)

### Community 89 - "database"
Cohesion: 0.33
Nodes (11): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), Moderation(), Props (+3 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "capture-screen.test.tsx"
Cohesion: 0.20
Nodes (10): chooseLocated(), choosePhoto(), field(), GeoResult, jpeg(), renderScreen(), saveButton(), saved() (+2 more)

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.11
Nodes (32): back(), field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), requireOwner() (+24 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "locales.ts"
Cohesion: 0.16
Nodes (22): NotFound(), Choices(), LocaleSwitch(), nativeName(), Props, Switch(), links(), ADR-0023 (+14 more)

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
Cohesion: 0.05
Nodes (47): GET(), city, { db, pool }, env, geocodeQueue, queue, redis, seeded (+39 more)

### Community 102 - "sign-in-form.tsx"
Cohesion: 0.32
Nodes (5): authClient, Failure, message(), SignInForm(), subscribe()

### Community 103 - "Requirement: Links to Owner pages"
Cohesion: 0.29
Nodes (6): MODIFIED Requirements, Requirement: Links to Owner pages, Scenario: Capture is prominent, Scenario: Open the capture screen, Scenario: Work is waiting, Spec Delta

### Community 104 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 105 - "Tasks"
Cohesion: 0.40
Nodes (4): 1. Shared header, 2. Owner screens, 3. Checks and docs, Tasks

### Community 106 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.43
Nodes (6): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads

### Community 107 - "pinned-photo.tsx"
Cohesion: 0.33
Nodes (5): ORIGIN_VAR, PinnedPhotoItem, Placement, react-map-gl@8.1.3, react-map-gl

### Community 108 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Budget check, 2. Cleanup, 3. Rules and docs, 4. Final checks, Tasks

### Community 109 - "details.spec.ts"
Cohesion: 0.06
Nodes (22): captionText(), expectFullPage(), far, ids, near, openHome(), point(), seeder (+14 more)

### Community 110 - "colour-contrast.test.ts"
Cohesion: 0.22
Nodes (8): contrast(), css, [light, dark], luminance(), PAIRS, themes, CLUSTER_TEXT_COLOR, ADR-0024

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "filters.ts"
Cohesion: 0.17
Nodes (22): GET(), GET(), Browse(), Home(), publicShortLived(), cachedMapFeed(), cachedWallCount(), cachedWallPage() (+14 more)

### Community 114 - "owner.test.ts"
Cohesion: 0.67
Nodes (3): LOCALES, leaves(), shape()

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

### Community 123 - "@city-notes/web"
Cohesion: 0.33
Nodes (6): @city-notes/web, Commands, Configuration, Dependencies, Layout, Routes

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
Cohesion: 0.11
Nodes (18): name, volumes, pgdata, redisdata, s3data, x-watch-cities, action, path (+10 more)

### Community 131 - "taxonomy.ts"
Cohesion: 0.05
Nodes (59): ADR-0005, ADR-0006, classifyAnthropicError(), sleep(), TriageOutcome, triageWithFallback(), Answer, ATTRIBUTE_NO (+51 more)

### Community 132 - "Requirement: Which caption is shown"
Cohesion: 0.50
Nodes (4): Requirement: Which caption is shown, Scenario: No Remark, Scenario: Override in one language, Scenario: Owner wrote a Remark

### Community 133 - "permissions"
Cohesion: 0.67
Nodes (3): permissions, contents, packages

### Community 134 - "convert-places.ts"
Cohesion: 0.13
Nodes (25): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+17 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.26
Nodes (11): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Attributes v1 (9 yes/no/unsure) (+3 more)

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 138 - "@city-notes/worker"
Cohesion: 0.33
Nodes (6): Address lookups, @city-notes/worker, Commands, Configuration, Dependencies, Health check

### Community 139 - "capture/location.ts"
Cohesion: 0.28
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 140 - "owner-account.ts"
Cohesion: 0.10
Nodes (32): globalSetup(), input, alive(), auth(), core, first, run, signIn() (+24 more)

### Community 141 - "devDependencies"
Cohesion: 0.20
Nodes (9): devDependencies, drizzle-kit@0.31.11, @types/node@^22, @types/pg@^8.23.1, yaml@^2.9.1, @types/node, @types/pg, drizzle-kit (+1 more)

### Community 143 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 144 - "Requirement: Text search"
Cohesion: 0.40
Nodes (5): Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: English search with filters, Scenario: Street in Greek without accents, Scenario: Street in Latin letters

### Community 145 - "Requirement: Interactive map"
Cohesion: 0.50
Nodes (4): Requirement: Interactive map, Scenario: Attribution shown, Scenario: Clusters split on zoom, Scenario: Opening view

### Community 146 - "main.ts"
Cohesion: 0.06
Nodes (41): analysisQueue(), g, anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker (+33 more)

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.33
Nodes (6): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood, Scenario: Photo only, Scenario: Photo stays clear

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "i18n/index.ts"
Cohesion: 0.26
Nodes (12): siteCopy(), SiteCopy, built, CATALOGUES, el(), en(), Messages, ownerEl() (+4 more)

### Community 151 - "Requirement: The map stays uncrowded"
Cohesion: 0.50
Nodes (4): Requirement: The map stays uncrowded, Scenario: Attribution stays clear, Scenario: Dense view, Scenario: Phone and desktop

### Community 152 - "Requirement: City Note detail page"
Cohesion: 0.67
Nodes (3): Requirement: City Note detail page, Scenario: Browse from a place, Scenario: Shared link preview

### Community 153 - "Requirement: Filters"
Cohesion: 0.67
Nodes (3): Requirement: Filters, Scenario: Filter applies to both views, Scenario: Shared filtered view

### Community 155 - "Requirement: Wall and map together"
Cohesion: 0.50
Nodes (4): Requirement: Wall and map together, Scenario: Half each, Scenario: Marker selected, Scenario: Search this area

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

### Community 162 - "[lang]/feedback/page.tsx"
Cohesion: 0.14
Nodes (21): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+13 more)

### Community 163 - "lib/city.ts"
Cohesion: 0.21
Nodes (10): Offline(), dynamic, dynamicParams, generateStaticParams, GET, revalidate, OfflineNotice(), subscribe() (+2 more)

### Community 165 - "ref_vitest"
Cohesion: 0.21
Nodes (5): script, valid, PUBLISHED, readHostEnv(), toHostEnv()

### Community 166 - "on"
Cohesion: 0.40
Nodes (5): on, pull_request, push, paths-ignore, branches

### Community 169 - "Requirement: Details panel on wide screens"
Cohesion: 0.40
Nodes (5): Requirement: Details panel on wide screens, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Map moves while open

### Community 170 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 173 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, db:generate, lint, typecheck

### Community 174 - "Requirement: Details are addressable"
Cohesion: 0.67
Nodes (3): Requirement: Details are addressable, Scenario: New tab, Scenario: Reload

### Community 178 - "Requirement: Details modal on phones"
Cohesion: 0.67
Nodes (3): Requirement: Details modal on phones, Scenario: Back gesture, Scenario: From the map

## Knowledge Gaps
- **30 isolated node(s):** `ADR-0017`, `ADR-0007`, `ADR-0024`, `ADR-0006`, `ADR-0014` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1149 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `redis`, `web`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **What connects `ADR-0017`, `ADR-0007`, `ADR-0024` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `yaml` connect `devDependencies` to `core/package.json`, `compose.test.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.10793650793650794 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `web/package.json`, `city-map.tsx`, `mini-map.tsx`, `manual-location.tsx`, `owner/layout.tsx`, `[lang]/feedback/page.tsx`, `CaptureScreen`, `site-header.tsx`, `filters.ts`, `lib/city.ts`, `review/[id]/page.tsx`, `web/package.json`, `tile.tsx`, `src/feedback.ts`, `notes/[id]/page.tsx`, `owner.int.test.ts`, `database`, `locales.ts`, `sign-in-form.tsx`, `pinned-photo.tsx`, `filters.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._