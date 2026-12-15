# Graph Report - city-notes-add-design-review-skill  (2026-12-10)

## Corpus Check
- 356 files · ~162,119 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .css 16, (none) 9, .geojson 9)

## Summary
- 2655 nodes · 5573 edges · 175 communities (159 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `131b80ba`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- ADR 0002 PostGIS Postgres as single system of record
- Glossary
- Requirements
- web/package.json
- pinned-photos.ts
- eslint.config.mjs
- main.ts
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
- shoot.ts
- convert-places.ts
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- with
- prompts.ts
- CaptureScreen
- Requirements
- settle.ts
- browse-view.tsx
- Operations
- scripts
- browse-view.tsx
- schema.ts
- revalidate/route.ts
- Development
- architecture.md
- review/[id]/page.tsx
- Requirements
- places-seed.ts
- context.ts
- ref_vitest
- src/city.ts
- Requirements
- Requirements
- feedback.int.test.ts
- locales.ts
- queries.ts
- seed.ts
- pipeline.int.test.ts
- tile.tsx
- Requirements
- captured-at.ts
- ref_node_path
- lib/owner.ts
- lib/feedback.ts
- run-sample.ts
- redis
- rehearse-restore.sh script
- capture-screen.tsx
- backup.sh
- taxonomy.ts
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- react
- image.ts
- places-seed.ts
- queues-entrypoint.sh
- adapters.test.ts
- Requirement: Owner account is provisioned by an operator
- flow.ts
- context
- s3-buckets
- Requirements
- Requirement: Internal cache refresh is authenticated
- healthcheck
- health/route.ts
- pinned-photos.test.ts
- review/[id]/page.tsx
- migrate
- capture-screen.test.tsx
- s3
- owner-review.ts
- Rediculous Athens
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- site-header.tsx
- src/env.ts
- postgres
- Requirement: Sign-in is rate-limited
- src/storage.ts
- lib/owner.ts
- (offline)/layout.tsx
- CLAUDE.md project instructions
- react
- web/package.json
- pinned-photo.tsx
- types.ts
- details.spec.ts
- devDependencies
- scripts
- Deployment guide
- filters.ts
- package.json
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
- jev.ts
- Requirement: Which caption is shown
- Proposal
- compose.test.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- anthropic.ts
- lib/env.ts
- owner-account.ts
- downscale.ts
- @city-notes/worker
- gen-utopia.mjs
- Requirement: Text search
- Requirement: Interactive map
- Tasks
- Requirement: Photo wall
- Requirement: Pinned Photos on the map
- messages
- Requirement: The map stays uncrowded
- Requirement: City Note detail page
- Requirement: Filters
- Requirement: Wall and map together
- fetch-places.sh
- Requirement: Pinned Photo interaction
- Design
- Requirement: Pinned Photos on clusters
- Requirement: Tilt looks hand-pinned and stays put
- tsup
- src/feedback.ts
- offline-notice.tsx
- platform-infrastructure Specification
- check-test-budget.mjs
- publish-image.yml
- 0024-public-pages-use-the-instant-print-look.md
- drizzle-orm@0.45.4
- Requirement: Details panel on wide screens
- @types/react@^19
- serwist
- typescript@^5
- Requirement: Details are addressable
- Requirement: Details modal on phones

## God Nodes (most connected - your core abstractions)
1. `messages()` - 53 edges
2. `next` - 42 edges
3. `database()` - 41 edges
4. `ownerMessages()` - 36 edges
5. `react` - 36 edges
6. `Locale` - 31 edges
7. `Glossary` - 31 edges
8. `Requirements` - 29 edges
9. `serverEnv()` - 28 edges
10. `isLocale()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts
- `A language` --references--> `nativeName()`  [INFERRED]
  docs/development.md → apps/web/components/public/locale-switch.tsx
- `A language` --references--> `intlLocale()`  [INFERRED]
  docs/development.md → apps/web/lib/i18n/index.ts
- `Analysis stages` --references--> `sweep()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/flow.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (175 total, 16 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption, Requirement: Caption guardrails, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap (+40 more)

### Community 1 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.21
Nodes (9): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note (+1 more)

### Community 2 - "Glossary"
Cohesion: 0.12
Nodes (30): Rediculous Athens, L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), Analysis, Attribute, Caption, Captured at, Category, City Note (+22 more)

### Community 3 - "Requirements"
Cohesion: 0.10
Nodes (20): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Local pages load once, Requirement: Object storage for photos, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+12 more)

### Community 4 - "web/package.json"
Cohesion: 0.10
Nodes (21): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, idb@8.0.4, ioredis@^6.1.0, next@16.4.6, pg@^8.23.1 (+13 more)

### Community 5 - "pinned-photos.ts"
Cohesion: 0.14
Nodes (20): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), COVER_SHARE, GAP, hitsCircle() (+12 more)

### Community 6 - "eslint.config.mjs"
Cohesion: 0.17
Nodes (7): eslintConfig, eslint-config-prettier@^10.1.9, @eslint/js@^9, typescript-eslint@^8.74.0, eslint-config-prettier, @eslint/js, typescript-eslint

### Community 7 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+4 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (49): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+41 more)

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
Cohesion: 0.11
Nodes (29): boundsOf(), CityMap(), CityMapProps, keepOutRects(), lngLatOf(), Ranked, unique(), PinnedPhoto() (+21 more)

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
Cohesion: 0.18
Nodes (13): PinMap, PinMap(), PinMapProps, MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark() (+5 more)

### Community 26 - "shoot.ts"
Cohesion: 0.12
Nodes (20): signInAsOwner(), TINY_JPEG, screens, ids, screens, seeder, city, env (+12 more)

### Community 27 - "convert-places.ts"
Cohesion: 0.06
Nodes (46): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+38 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.11
Nodes (18): devDependencies, @axe-core/playwright@4.14.1, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@1.65.2, @serwist/turbopack@9.6.0, sharp@^0.35.6 (+10 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.10
Nodes (24): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+16 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.24
Nodes (12): FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate(), LIMIT (+4 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (45): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+37 more)

### Community 33 - "prompts.ts"
Cohesion: 0.19
Nodes (12): askedFor(), buildL2SystemPrompt(), captionRules(), l2PromptVersion(), taxonomyText, versioned(), CAPTION_MAX_CHARS, JudgeInput (+4 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.29
Nodes (14): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+6 more)

### Community 35 - "Requirements"
Cohesion: 0.09
Nodes (22): Purpose, Requirement: An unsaved capture is not lost, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Owner row, Requirement: Public pages carry no Owner row, Requirement: Sign out, Requirement: Usable on phones (+14 more)

### Community 36 - "settle.ts"
Cohesion: 0.14
Nodes (16): JudgeModel, cacheTags(), PipelineConfig, setStatus(), StatusValue, Agreement, decideSettle(), ReviewReason (+8 more)

### Community 37 - "browse-view.tsx"
Cohesion: 0.17
Nodes (16): Check(), FilterDialog(), Props, byParent(), PlaceFilter(), Checkbox(), ADR-0010, activeFilterCount() (+8 more)

### Community 38 - "Operations"
Cohesion: 0.12
Nodes (16): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+8 more)

### Community 39 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, gen:icons, gen:tokens, lint, review:capture, start (+2 more)

### Community 40 - "browse-view.tsx"
Cohesion: 0.13
Nodes (26): BrowseLayout(), ADR-0023, BrowseView(), BrowseViewProps, CityMap, DetailSlot(), Frame, FrameContext (+18 more)

### Community 41 - "schema.ts"
Cohesion: 0.05
Nodes (42): { db, pool }, ids, stamp, env, publicSeeder(), seeder, { db, pool }, env (+34 more)

### Community 42 - "revalidate/route.ts"
Cohesion: 0.19
Nodes (10): app, POST(), call(), revalidateTag, hono@4.13.23, bodySchema, createRevalidateClient(), parseRevalidateTags() (+2 more)

### Community 43 - "Development"
Cohesion: 0.09
Nodes (22): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+14 more)

### Community 44 - "architecture.md"
Cohesion: 0.10
Nodes (15): Landing page copy, Place data and licences, The `athens` city, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Four place levels, from official boundaries where they exist, Street addresses from public Nominatim, outside Analysis (+7 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.14
Nodes (28): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), Dashboard(), generateMetadata(), OwnerPage() (+20 more)

### Community 46 - "Requirements"
Cohesion: 0.06
Nodes (33): public-visual-design Specification, Purpose, Requirement: Controls behave the same everywhere, Requirement: Details read like a post, Requirement: Every public page matches, Requirement: Facts stay quiet and readable, Requirement: Instant-print look, Requirement: Legibility is kept (+25 more)

### Community 47 - "places-seed.ts"
Cohesion: 0.15
Nodes (19): globalSetup(), globalSetup(), CityError, check(), prepareDatabase(), record(), DEFAULT_CITIES_DIR, featureSchema (+11 more)

### Community 48 - "context.ts"
Cohesion: 0.16
Nodes (17): sleep(), TriageOutcome, triageWithFallback(), ModelError, TriageModel, TriageResult, StageContext, judge() (+9 more)

### Community 49 - "ref_vitest"
Cohesion: 0.12
Nodes (16): City, appliedCount(), MIGRATION_LOCK_KEY, MigrationSteps, runMigrations(), lookups, athens(), Entry (+8 more)

### Community 50 - "src/city.ts"
Cohesion: 0.11
Nodes (20): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, city, nextConfig, BoundingBox, CityConfig, cityEntrySchema, cityIds() (+12 more)

### Community 51 - "Requirements"
Cohesion: 0.09
Nodes (21): owner-dashboard Specification, Purpose, Requirement: City Note statistics, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages, Requirement: Owner home is a dashboard, Requirement: Public footer links to the Owner sign-in (+13 more)

### Community 52 - "Requirements"
Cohesion: 0.09
Nodes (22): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+14 more)

### Community 53 - "feedback.int.test.ts"
Cohesion: 0.14
Nodes (16): approveSuggestion(), hashIp(), approved(), deps(), freshIp(), vote(), setVote(), submitSuggestion() (+8 more)

### Community 54 - "locales.ts"
Cohesion: 0.12
Nodes (23): dynamic, dynamicParams, generateStaticParams, GET, revalidate, Choices(), LocaleSwitch(), nativeName() (+15 more)

### Community 55 - "queries.ts"
Cohesion: 0.11
Nodes (27): ids(), Seed, PlaceLevel, WallOrder, countWall(), detailColumns, filterConditions(), getPublicCityNote() (+19 more)

### Community 56 - "seed.ts"
Cohesion: 0.15
Nodes (25): seedNote(), defaultText(), FILLER, localised(), reviewSeeder(), addNote(), seed(), seedSuggestions() (+17 more)

### Community 57 - "pipeline.int.test.ts"
Cohesion: 0.14
Nodes (16): attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll(), Script (+8 more)

### Community 58 - "tile.tsx"
Cohesion: 0.33
Nodes (5): Tile(), Props, Wall(), tiltFor(), WallPage

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "captured-at.ts"
Cohesion: 0.21
Nodes (13): checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs(), readCapturedAt(), readExifWall(), FILE_DATE (+5 more)

### Community 61 - "ref_node_path"
Cohesion: 0.18
Nodes (10): OWNER, OWNER_STATE, forgetAttempts(), envExample, only, today, rateLimit, PUBLISHED (+2 more)

### Community 62 - "lib/owner.ts"
Cohesion: 0.20
Nodes (16): body, PATCH(), POST(), g, serverEnv(), ownerGuard(), analysisQueue(), g (+8 more)

### Community 64 - "lib/feedback.ts"
Cohesion: 0.22
Nodes (16): POST(), STATUS, GET(), POST(), privateNoStore(), clientIp(), ADR-0001, feedbackDeps() (+8 more)

### Community 65 - "run-sample.ts"
Cohesion: 0.11
Nodes (16): anthropic, BASE, city, { db, pool }, deps, dotenv, env, files (+8 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "capture-screen.tsx"
Cohesion: 0.13
Nodes (16): LocState, NO_COORDINATES, Photo, CapturedAtDraft, CapturedAtField(), CoordinateText, CapturedAtCheck, CapturedAtPrefill (+8 more)

### Community 70 - "taxonomy.ts"
Cohesion: 0.17
Nodes (10): ADR-0006, ATTRIBUTE_LABELS, ATTRIBUTES, AttributeValue, BY_ID, CATEGORY_IDS, CategoryDef, Labels (+2 more)

### Community 71 - "web"
Cohesion: 0.11
Nodes (18): watch, web, worker, action, ignore, path, target, command (+10 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.13
Nodes (29): Detail(), InterceptedNote(), Props, Detail(), generateMetadata(), NotePage(), Props, useDetailFrame() (+21 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.06
Nodes (32): GET(), OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC (+24 more)

### Community 75 - "react"
Cohesion: 0.16
Nodes (12): generateMetadata(), Props, SignInPage(), authClient, Failure, message(), SignInForm(), ownerEl() (+4 more)

### Community 76 - "image.ts"
Cohesion: 0.14
Nodes (17): PipelineDeps, StageResult, ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, IngestImages, normalised() (+9 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.18
Nodes (12): GeocodeResult, Database, hasAreas(), namedArea(), namesOf(), NEAR_BOUNDARY_M, NO_ADDRESS, Official (+4 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "adapters.test.ts"
Cohesion: 0.14
Nodes (11): jpeg(), city, env, outDir, root, FIX, jev(), createAnthropicClient() (+3 more)

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "flow.ts"
Cohesion: 0.07
Nodes (40): ADR-0003, Geocoder, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, answer, fake(), PIRAEUS (+32 more)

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

### Community 87 - "health/route.ts"
Cohesion: 0.25
Nodes (8): GET(), g, readyRedis(), redis(), startHealthServer(), checkHealth(), HealthReport, withTimeout()

### Community 88 - "pinned-photos.test.ts"
Cohesion: 0.25
Nodes (7): Candidate, MAX_PHOTOS, Rect, anyOverlap(), CARD, DESKTOP, overlap()

### Community 89 - "review/[id]/page.tsx"
Cohesion: 0.23
Nodes (20): approve(), done(), merge(), reject(), saveRoadmap(), back(), field(), hide() (+12 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "capture-screen.test.tsx"
Cohesion: 0.12
Nodes (12): field(), GeoResult, prefill(), renderScreen(), saveButton(), saved(), type(), @testing-library/jest-dom@^8.0.0 (+4 more)

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.10
Nodes (29): isFilter(), Props, Queue(), ReviewPage(), district, municipality, neighbourhood, quarter (+21 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "site-header.tsx"
Cohesion: 0.11
Nodes (23): generateMetadata(), OwnerLayout(), ADR-0017, viewport, generateMetadata(), PublicLayout(), viewport, isCurrent() (+15 more)

### Community 98 - "src/env.ts"
Cohesion: 0.21
Nodes (8): CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, url, webEnvSchema, WorkerEnv

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "src/storage.ts"
Cohesion: 0.11
Nodes (17): createStorage(), ORIGINAL_EXTS, OriginalExt, Storage, StorageConfig, ADR-0007, startS3(), deps() (+9 more)

### Community 102 - "lib/owner.ts"
Cohesion: 0.30
Nodes (6): GET(), handleAuth(), ownerAuth(), hasSession(), isOwner(), UnauthorizedError

### Community 103 - "(offline)/layout.tsx"
Cohesion: 0.23
Nodes (7): metadata, OfflineLayout(), viewport, PwaProvider(), DEFAULT_LOCALE, BACKGROUND, THEME_COLOR

### Community 104 - "CLAUDE.md project instructions"
Cohesion: 0.17
Nodes (9): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket (+1 more)

### Community 105 - "react"
Cohesion: 0.33
Nodes (6): Option, Props, SubmitButton(), subscribe(), useHydrated(), react

### Community 106 - "web/package.json"
Cohesion: 0.15
Nodes (12): fake-indexeddb@^6.2.8, jsdom@31.0.1, @types/react-dom@^19, vitest@^5.1.2, vitest, name, private, type (+4 more)

### Community 107 - "pinned-photo.tsx"
Cohesion: 0.50
Nodes (3): ORIGIN_VAR, PinnedPhotoItem, Placement

### Community 108 - "types.ts"
Cohesion: 0.18
Nodes (11): ADR-0005, inEveryLanguage(), JudgementOutput, judgementOutputSchema(), JudgementResult, ModelErrorKind, ModelImage, Usage (+3 more)

### Community 109 - "details.spec.ts"
Cohesion: 0.10
Nodes (15): far, ids, near, openHome(), point(), seeder, openMap(), CENTRE (+7 more)

### Community 110 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, eslint@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2, tsx@^4.23.15, typescript@^5, eslint (+4 more)

### Community 111 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, dev, format, format:check, lint, review:capture, test (+5 more)

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "filters.ts"
Cohesion: 0.15
Nodes (26): GET(), GET(), Browse(), Home(), publicShortLived(), cachedMapFeed(), cachedPlaceOptions(), cachedWallCount() (+18 more)

### Community 114 - "package.json"
Cohesion: 0.18
Nodes (10): @types/node@^22, vitest@^5.1.2, engines, node, @types/node, vitest, name, packageManager (+2 more)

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
Cohesion: 0.07
Nodes (29): name, volumes, pgdata, redisdata, s3data, x-common-env, CITY, DATABASE_URL (+21 more)

### Community 131 - "jev.ts"
Cohesion: 0.16
Nodes (10): Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), JEV_MAX_SIDE, JEV_MIN_SIDE, Normalised, normaliseJevResponse() (+2 more)

### Community 132 - "Requirement: Which caption is shown"
Cohesion: 0.50
Nodes (4): Requirement: Which caption is shown, Scenario: No Remark, Scenario: Override in one language, Scenario: Owner wrote a Remark

### Community 133 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

### Community 134 - "compose.test.ts"
Cohesion: 0.25
Nodes (5): workerEnvSchema, apps, compose, composeText, root

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.29
Nodes (11): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Attributes v1 (9 yes/no/unsure) (+3 more)

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 138 - "anthropic.ts"
Cohesion: 0.17
Nodes (12): classifyAnthropicError(), createHaikuTriage(), createSonnetJudge(), Effort, PRICES, SELF_REPORTED, buildL1FallbackPrompt(), l1FallbackPromptVersion() (+4 more)

### Community 140 - "owner-account.ts"
Cohesion: 0.07
Nodes (38): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+30 more)

### Community 141 - "downscale.ts"
Cohesion: 0.40
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 142 - "@city-notes/worker"
Cohesion: 0.33
Nodes (6): Address lookups, @city-notes/worker, Commands, Configuration, Dependencies, Health check

### Community 143 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 144 - "Requirement: Text search"
Cohesion: 0.40
Nodes (5): Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: English search with filters, Scenario: Street in Greek without accents, Scenario: Street in Latin letters

### Community 145 - "Requirement: Interactive map"
Cohesion: 0.50
Nodes (4): Requirement: Interactive map, Scenario: Attribution shown, Scenario: Clusters split on zoom, Scenario: Opening view

### Community 146 - "Tasks"
Cohesion: 0.33
Nodes (5): 1. Docs and dependency, 2. Capture, 3. Skill, 4. End to end, Tasks

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.33
Nodes (6): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood, Scenario: Photo only, Scenario: Photo stays clear

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "messages"
Cohesion: 0.16
Nodes (18): NotFound(), SuggestionCard(), emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle() (+10 more)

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

### Community 158 - "Design"
Cohesion: 0.40
Nodes (4): Context, Design, Goals / Non-Goals, Risks / Trade-offs

### Community 159 - "Requirement: Pinned Photos on clusters"
Cohesion: 0.67
Nodes (3): Requirement: Pinned Photos on clusters, Scenario: Only clusters in view, Scenario: Single markers in view

### Community 160 - "Requirement: Tilt looks hand-pinned and stays put"
Cohesion: 0.67
Nodes (3): Requirement: Tilt looks hand-pinned and stays put, Scenario: Same angle after reload, Scenario: Small pan

### Community 161 - "tsup"
Cohesion: 0.40
Nodes (3): core, tsup@^9.0.0, tsup

### Community 162 - "src/feedback.ts"
Cohesion: 0.08
Nodes (37): FeedbackModerationPage(), Moderation(), Props, Board(), boardHref(), cachedBoard(), FeedbackPage(), Form() (+29 more)

### Community 163 - "offline-notice.tsx"
Cohesion: 0.52
Nodes (5): Offline(), OfflineNotice(), subscribe(), wanted(), offlineLocale()

### Community 165 - "check-test-budget.mjs"
Cohesion: 0.15
Nodes (6): script, valid, CAPS, counts, rows, total

### Community 166 - "publish-image.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, env, REGISTRY, jobs, name, on (+7 more)

### Community 169 - "Requirement: Details panel on wide screens"
Cohesion: 0.40
Nodes (5): Requirement: Details panel on wide screens, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Map moves while open

### Community 174 - "Requirement: Details are addressable"
Cohesion: 0.67
Nodes (3): Requirement: Details are addressable, Scenario: New tab, Scenario: Reload

### Community 178 - "Requirement: Details modal on phones"
Cohesion: 0.67
Nodes (3): Requirement: Details modal on phones, Scenario: Back gesture, Scenario: From the map

## Knowledge Gaps
- **29 isolated node(s):** `ADR-0017`, `ADR-0023`, `ADR-0023`, `ADR-0023`, `ADR-0010` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1115 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `ADR-0017`, `ADR-0023`, `ADR-0023` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `next` connect `notes/[id]/page.tsx` to `web/package.json`, `messages`, `src/feedback.ts`, `browse-view.tsx`, `browse-view.tsx`, `revalidate/route.ts`, `review/[id]/page.tsx`, `src/city.ts`, `locales.ts`, `lib/feedback.ts`, `capture-screen.tsx`, `cache-headers.ts`, `react`, `health/route.ts`, `review/[id]/page.tsx`, `owner-review.ts`, `site-header.tsx`, `lib/owner.ts`, `(offline)/layout.tsx`, `web/package.json`, `filters.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._
- **Why does `worker` connect `web` to `redis`, `services`, `context`, `healthcheck`, `environment`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._