# Graph Report - city-notes  (2026-12-15)

## Corpus Check
- 367 files · ~178,166 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .css 17, .geojson 9, (none) 8)

## Summary
- 2852 nodes · 5896 edges · 201 communities (177 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 84 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `27b95e2b`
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
- design-export.ts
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
- geocoder.ts
- Requirements
- web/package.json
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- with
- taxonomy.ts
- CaptureScreen
- Requirements
- Design propose
- browse-view.tsx
- Operations
- scripts
- browse-view.tsx
- run-sample.ts
- design-diff.mjs
- Development
- architecture.md
- review/[id]/page.tsx
- Requirements
- places-seed.ts
- main.ts
- ref_vitest
- src/city.ts
- Requirements
- Requirements
- src/feedback.ts
- next
- queries.ts
- seed.ts
- pipeline.int.test.ts
- Requirements
- Requirements
- captured-at.ts
- ref_node_path
- convert-places.ts
- lib/feedback.ts
- ADR 0003 Postgres status is truth; staged disposable jobs
- redis
- rehearse-restore.sh script
- capture-screen.tsx
- backup.sh
- languages/el.ts
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- prepareDatabase
- Requirement: Idempotent upload
- places-seed.ts
- queues-entrypoint.sh
- adapters.test.ts
- Requirement: Owner account is provisioned by an operator
- pipeline/context.ts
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
- auth.ts
- place-search.tsx
- CLAUDE.md project instructions
- main.ts
- messages
- pinned-photo.tsx
- Requirement: Upload creates a City Note and queues processing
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
- Requirement: Which caption is shown
- suggestion-card.test.tsx
- image-route.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- open-figcraft.sh
- owner.int.test.ts
- @city-notes/worker
- gen-utopia.mjs
- Requirement: Text search
- Requirement: Interactive map
- owner-account.ts
- Requirement: Photo wall
- Requirement: Pinned Photos on the map
- i18n/index.ts
- Requirement: The map stays uncrowded
- Requirement: City Note detail page
- Requirement: Filters
- Requirement: Wall and map together
- fetch-places.sh
- Requirement: Pinned Photo interaction
- [path]/route.ts
- Requirement: Pinned Photos on clusters
- Requirement: Tilt looks hand-pinned and stays put
- tsup
- Architecture
- platform-infrastructure Specification
- check-test-budget.mjs
- publish-image.yml
- 0024-public-pages-use-the-instant-print-look.md
- Requirement: Details panel on wide screens
- Requirement: Details are addressable
- capture/location.ts
- review/[id]/page.tsx
- worker
- Requirement: Details modal on phones
- Requirement: Captured at for chosen photos
- Requirement: Manual coordinates for chosen photos
- Requirement: Device location at capture
- Requirement: Installable PWA
- Requirement: Photo capture
- Requirement: Photo fills the details width
- The `athens` city
- Requirement: Empty wall states
- Requirement: Manual pin fallback
- Requirement: Offline-safe outbox
- Requirement: Out-of-area warning for manual coordinates
- public-visual-design Specification
- Requirement: Controls behave the same everywhere
- Requirement: Facts stay quiet and readable
- Requirement: Instant-print look
- Requirement: Page headings are direction signs
- Requirement: Pale palette
- Requirement: Subtle control surfaces
- Requirement: Three prints across
- Requirement: Wall prints stay small
- Requirement: Place filters
- Requirement: Owner can correct Location
- Requirement: Photo is downscaled on the phone
- Requirement: Details read like a post
- Requirement: Legibility is kept
- Requirement: One road-sign style
- Requirement: Places are street name plates
- Requirement: Text cards have room
- Requirement: The address uses the width
- Requirement: The mini-map is not a control

## God Nodes (most connected - your core abstractions)
1. `messages()` - 55 edges
2. `next` - 44 edges
3. `database()` - 41 edges
4. `ownerMessages()` - 40 edges
5. `react` - 39 edges
6. `Glossary` - 31 edges
7. `serverEnv()` - 30 edges
8. `Requirements` - 29 edges
9. `Locale` - 27 edges
10. `Requirements` - 27 edges

## Surprising Connections (you probably didn't know these)
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts
- `A language` --references--> `nativeName()`  [INFERRED]
  docs/development.md → apps/web/components/public/locale-switch.tsx
- `A language` --references--> `intlLocale()`  [INFERRED]
  docs/development.md → apps/web/lib/i18n/index.ts
- `Analysis stages` --references--> `ingest()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/ingest.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (201 total, 24 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption, Requirement: Caption guardrails, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap (+40 more)

### Community 1 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.31
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 2 - "Glossary"
Cohesion: 0.13
Nodes (30): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption, Captured at, Category, City Note (+22 more)

### Community 3 - "Requirements"
Cohesion: 0.10
Nodes (20): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Local pages load once, Requirement: Object storage for photos, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+12 more)

### Community 4 - "web/package.json"
Cohesion: 0.09
Nodes (22): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, next@16.4.6 (+14 more)

### Community 5 - "pinned-photos.ts"
Cohesion: 0.14
Nodes (20): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), COVER_SHARE, GAP, hitsCircle() (+12 more)

### Community 6 - "eslint.config.mjs"
Cohesion: 0.17
Nodes (7): eslintConfig, eslint-config-prettier@^10.1.9, @eslint/js@^9, typescript-eslint@^8.74.0, eslint-config-prettier, @eslint/js, typescript-eslint

### Community 7 - "design-export.ts"
Cohesion: 0.11
Nodes (22): alias(), autoLayout(), Box, Css, CSS_KEYS, cssModules(), DesignFile, num() (+14 more)

### Community 8 - "Requirements"
Cohesion: 0.14
Nodes (14): city-note-capture Specification, Purpose, Requirement: A disabled Save says what is missing, Requirement: Image variants, Requirement: Optional Remark, Requirement: The Remark's helper text belongs to the Remark, Requirement: Upload validation, Requirements (+6 more)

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
Nodes (28): boundsOf(), CityMap(), CityMapProps, keepOutRects(), lngLatOf(), Ranked, unique(), MapKey() (+20 more)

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
Cohesion: 0.10
Nodes (21): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Light and dark basemap, Requirement: Performance on phones, Requirement: Pinned Photos keep the map smooth, Requirement: Public visibility rule, Requirement: Selected City Note on the map (+13 more)

### Community 24 - "environment"
Cohesion: 0.07
Nodes (35): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, CITY, DATABASE_URL, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT (+27 more)

### Community 25 - "mini-map.tsx"
Cohesion: 0.18
Nodes (11): MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark(), ORIGIN_COLORS, maplibre-gl@6.20.0, Origin (+3 more)

### Community 26 - "shoot.ts"
Cohesion: 0.13
Nodes (20): screens, ids, screens, seeder, city, env, only, OUT (+12 more)

### Community 27 - "geocoder.ts"
Cohesion: 0.13
Nodes (17): Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, GeocoderError, GeocoderRateLimitError, HOUSE_NUMBER_MAX_M (+9 more)

### Community 28 - "Requirements"
Cohesion: 0.07
Nodes (28): feedback-board Specification, Purpose, Requirement: A Suggestion's status has one place, Requirement: Moderation before publication, Requirement: Moderation survives long words, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits (+20 more)

### Community 29 - "web/package.json"
Cohesion: 0.08
Nodes (36): devDependencies, @axe-core/playwright@4.14.1, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1 (+28 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.16
Nodes (16): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+8 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.26
Nodes (10): ManualLocation(), readPoint(), Axis, Coordinate, formatCoordinate(), LIMIT, parseCoordinate(), PIN_START (+2 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (45): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+37 more)

### Community 33 - "taxonomy.ts"
Cohesion: 0.05
Nodes (60): ADR-0005, ADR-0006, Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), createHaikuTriage(), createSonnetJudge(), Effort (+52 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.25
Nodes (14): addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB, OutboxEntry (+6 more)

### Community 35 - "Requirements"
Cohesion: 0.07
Nodes (27): Purpose, Requirement: An unsaved capture is not lost, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Owner row, Requirement: Public pages carry no Owner row, Requirement: Sign out, Requirement: The header is made of road signs (+19 more)

### Community 36 - "Design propose"
Cohesion: 0.07
Nodes (27): 1. Measured findings first, 2. The screenshot set to read, 3. What to look for (`seen` findings), 4. Check against specs and ADRs, 5. Severity, 6. Report format, 7. Findings as comments, Flaw checklist (+19 more)

### Community 37 - "browse-view.tsx"
Cohesion: 0.17
Nodes (22): BrowseView(), BrowseViewProps, CityMap, noteIdIn(), Check(), FilterDialog(), Props, byParent() (+14 more)

### Community 38 - "Operations"
Cohesion: 0.14
Nodes (14): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+6 more)

### Community 39 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, gen:icons, gen:tokens, lint, review:capture, start (+2 more)

### Community 40 - "browse-view.tsx"
Cohesion: 0.17
Nodes (17): BrowseLayout(), ADR-0023, DetailSlot(), Frame, FrameContext, PanelTarget, TargetContext, ADR-0023 (+9 more)

### Community 41 - "run-sample.ts"
Cohesion: 0.05
Nodes (43): env, ADR-0004, anthropic, BASE, city, { db, pool }, deps, dotenv (+35 more)

### Community 42 - "design-diff.mjs"
Cohesion: 0.11
Nodes (25): after, args, baseline, before, changed, compare(), describe(), doc (+17 more)

### Community 43 - "Development"
Cohesion: 0.09
Nodes (22): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+14 more)

### Community 44 - "architecture.md"
Cohesion: 0.10
Nodes (14): Landing page copy, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Four place levels, from official boundaries where they exist, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included, One city per deployment, from a committed configuration, with languages as data (+6 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.11
Nodes (29): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), Dashboard(), generateMetadata(), OwnerPage() (+21 more)

### Community 46 - "Requirements"
Cohesion: 0.18
Nodes (11): Requirement: Every public page matches, Requirement: Footer links keep their own row, Requirement: Photos start high on phones, Requirement: Place lists read without stray punctuation, Requirement: The header fits the smallest phone, Requirements, Scenario: Feedback board, Scenario: First screen (+3 more)

### Community 47 - "places-seed.ts"
Cohesion: 0.21
Nodes (12): DEFAULT_CITIES_DIR, featureSchema, LEVELS, load(), merged(), PlaceCounts, placeFileSchema, placesDir() (+4 more)

### Community 48 - "main.ts"
Cohesion: 0.09
Nodes (19): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+11 more)

### Community 49 - "ref_vitest"
Cohesion: 0.13
Nodes (17): City, appliedCount(), MIGRATION_LOCK_KEY, MigrationSteps, runMigrations(), fake(), lookups, athens() (+9 more)

### Community 50 - "src/city.ts"
Cohesion: 0.11
Nodes (21): CATALOGUE_LANGUAGES, city, nextConfig, CityConfig, cityEntrySchema, CityError, cityIds(), code (+13 more)

### Community 51 - "Requirements"
Cohesion: 0.06
Nodes (31): owner-dashboard Specification, Purpose, Requirement: Back to the queue is a control, Requirement: City Note statistics, Requirement: Dashboard labels stay whole, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages (+23 more)

### Community 52 - "Requirements"
Cohesion: 0.08
Nodes (25): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+17 more)

### Community 53 - "src/feedback.ts"
Cohesion: 0.10
Nodes (29): cachedBoard(), ADR-0009, approveSuggestion(), clean(), hashIp(), approved(), deps(), freshIp() (+21 more)

### Community 54 - "next"
Cohesion: 0.12
Nodes (27): Offline(), Browse(), Home(), Choices(), LocaleSwitch(), nativeName(), Props, Switch() (+19 more)

### Community 55 - "queries.ts"
Cohesion: 0.11
Nodes (29): cachedPlaceOptions(), LIST_TAG, noteTag(), ids(), WallOrder, countWall(), detailColumns, filterConditions() (+21 more)

### Community 56 - "seed.ts"
Cohesion: 0.06
Nodes (51): { db, pool }, env, geocodeQueue, queue, redis, seeded, seedNote(), storage (+43 more)

### Community 57 - "pipeline.int.test.ts"
Cohesion: 0.15
Nodes (15): JudgementOutput, attrs, ctx(), deps(), goodOutput, revalidated, runAll(), Script (+7 more)

### Community 58 - "Requirements"
Cohesion: 0.08
Nodes (24): place-search Specification, Purpose, Requirement: A coordinate pair is never sent to the search service, Requirement: Place search on every pin map, Requirement: Saving never depends on the search, Requirement: Search data is credited, Requirement: Search requests stay within fair use, Requirement: Suggestions in the Site Language where possible (+16 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "captured-at.ts"
Cohesion: 0.25
Nodes (11): checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs(), readCapturedAt(), readExifWall(), FILE_DATE (+3 more)

### Community 61 - "ref_node_path"
Cohesion: 0.17
Nodes (11): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, OWNER, OWNER_STATE, envExample (+3 more)

### Community 62 - "convert-places.ts"
Cohesion: 0.22
Nodes (17): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), neighbourhoods() (+9 more)

### Community 64 - "lib/feedback.ts"
Cohesion: 0.23
Nodes (16): POST(), STATUS, GET(), POST(), privateNoStore(), clientIp(), ADR-0001, feedbackDeps() (+8 more)

### Community 65 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.17
Nodes (11): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core (+3 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "capture-screen.tsx"
Cohesion: 0.15
Nodes (18): CaptureScreen(), LocState, NO_COORDINATES, Photo, PinMap, renderScreen(), CapturedAtDraft, CapturedAtField() (+10 more)

### Community 70 - "languages/el.ts"
Cohesion: 0.24
Nodes (9): BEFORE_V_OR_F, GAMMA_PAIRS, joined(), Letter, letters(), SINGLE, transliterate(), VOWEL_PAIRS (+1 more)

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.11
Nodes (33): Detail(), InterceptedNote(), Props, Detail(), generateMetadata(), NotePage(), Props, useDetailFrame() (+25 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.11
Nodes (18): OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule (+10 more)

### Community 75 - "prepareDatabase"
Cohesion: 0.48
Nodes (5): globalSetup(), globalSetup(), main(), prepareDatabase(), record()

### Community 77 - "places-seed.ts"
Cohesion: 0.15
Nodes (15): AreaName, GeocodeResult, transliteratorFor(), Database, hasAreas(), namedArea(), nameKey(), namesOf() (+7 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "adapters.test.ts"
Cohesion: 0.13
Nodes (6): script, valid, FIX, PUBLISHED, readHostEnv(), toHostEnv()

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline/context.ts"
Cohesion: 0.10
Nodes (26): JudgementResult, neighbourhood, PipelineConfig, PipelineDeps, StageContext, StageResult, StatusValue, judge() (+18 more)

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
Cohesion: 0.26
Nodes (8): GET(), g, readyRedis(), redis(), startHealthServer(), checkHealth(), HealthReport, withTimeout()

### Community 88 - "pinned-photos.test.ts"
Cohesion: 0.25
Nodes (7): Candidate, MAX_PHOTOS, Rect, anyOverlap(), CARD, DESKTOP, overlap()

### Community 89 - "review/[id]/page.tsx"
Cohesion: 0.16
Nodes (26): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), Moderation(), Props (+18 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "capture-screen.test.tsx"
Cohesion: 0.20
Nodes (7): field(), GeoResult, jpeg(), prefill(), saveButton(), saved(), type()

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.11
Nodes (24): district, Localised, municipality, quarter, ActionResult, baseQuery(), blankToNull(), filterWhere() (+16 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "site-header.tsx"
Cohesion: 0.09
Nodes (27): metadata, OfflineLayout(), viewport, generateMetadata(), OwnerLayout(), ADR-0017, viewport, generateMetadata() (+19 more)

### Community 98 - "src/env.ts"
Cohesion: 0.07
Nodes (25): app, POST(), call(), revalidateTag, register(), hono@4.13.23, CommonEnv, commonEnvSchema (+17 more)

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "src/storage.ts"
Cohesion: 0.12
Nodes (17): createStorage(), ORIGINAL_EXTS, OriginalExt, Storage, StorageConfig, ADR-0007, startS3(), deps() (+9 more)

### Community 102 - "auth.ts"
Cohesion: 0.24
Nodes (7): GET(), handleAuth(), ownerAuth(), hasSession(), isOwner(), server-only@^0.0.1, server-only

### Community 103 - "place-search.tsx"
Cohesion: 0.18
Nodes (12): DEBOUNCE_MS, Feature, MIN_QUERY_LENGTH, parseSuggestions(), RESULT_LIMIT, search(), SearchOptions, searchUrl() (+4 more)

### Community 104 - "CLAUDE.md project instructions"
Cohesion: 0.16
Nodes (10): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control (+2 more)

### Community 105 - "main.ts"
Cohesion: 0.06
Nodes (48): g, Analysis stages, ADR-0003, Geocoder, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, answer (+40 more)

### Community 106 - "messages"
Cohesion: 0.09
Nodes (30): Board(), boardHref(), FeedbackPage(), Form(), generateMetadata(), one(), Props, NotFound() (+22 more)

### Community 107 - "pinned-photo.tsx"
Cohesion: 0.33
Nodes (5): ORIGIN_VAR, PinnedPhotoItem, Placement, react-map-gl@8.1.3, react-map-gl

### Community 109 - "details.spec.ts"
Cohesion: 0.08
Nodes (17): far, ids, near, openHome(), point(), seeder, openMap(), CENTRE (+9 more)

### Community 110 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2, tsx@^4.23.15, typescript@^5, eslint (+3 more)

### Community 111 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, dev, format, format:check, lint, review:capture, test (+5 more)

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "filters.ts"
Cohesion: 0.11
Nodes (28): GET(), GET(), publicShortLived(), cachedMapFeed(), cachedWallPage(), activeFilterCount(), BBox, EMPTY_FILTERS (+20 more)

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

### Community 132 - "Requirement: Which caption is shown"
Cohesion: 0.50
Nodes (4): Requirement: Which caption is shown, Scenario: No Remark, Scenario: Override in one language, Scenario: Owner wrote a Remark

### Community 133 - "suggestion-card.test.tsx"
Cohesion: 0.29
Nodes (5): @testing-library/jest-dom@^8.0.0, @testing-library/react@16.3.3, BoardItem, @testing-library/jest-dom, @testing-library/react

### Community 134 - "image-route.ts"
Cohesion: 0.16
Nodes (16): body, PATCH(), POST(), GET(), notFound(), serveVariant(), ADR-0007, variantKeyFor() (+8 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (8): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, City Notes are image-first, with one short caption

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 140 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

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

### Community 146 - "owner-account.ts"
Cohesion: 0.09
Nodes (31): forgetAttempts(), main(), input, alive(), auth(), first, signIn(), OwnerAccountError (+23 more)

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.33
Nodes (6): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood, Scenario: Photo only, Scenario: Photo stays clear

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "i18n/index.ts"
Cohesion: 0.24
Nodes (13): siteCopy(), SiteCopy, built, CATALOGUES, el(), en(), Messages, ownerEl() (+5 more)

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

### Community 158 - "[path]/route.ts"
Cohesion: 0.25
Nodes (7): dynamic, dynamicParams, generateStaticParams, GET, revalidate, @serwist/turbopack@9.6.0, @serwist/turbopack

### Community 159 - "Requirement: Pinned Photos on clusters"
Cohesion: 0.67
Nodes (3): Requirement: Pinned Photos on clusters, Scenario: Only clusters in view, Scenario: Single markers in view

### Community 160 - "Requirement: Tilt looks hand-pinned and stays put"
Cohesion: 0.67
Nodes (3): Requirement: Tilt looks hand-pinned and stays put, Scenario: Same angle after reload, Scenario: Small pan

### Community 161 - "tsup"
Cohesion: 0.40
Nodes (3): core, tsup@^9.0.0, tsup

### Community 163 - "Architecture"
Cohesion: 0.25
Nodes (8): Architecture, Browsing and images, Configuration and startup, Feedback board, One city per deployment, Owner authentication, Packages, Services

### Community 165 - "check-test-budget.mjs"
Cohesion: 0.25
Nodes (4): CAPS, counts, rows, total

### Community 166 - "publish-image.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, env, REGISTRY, jobs, name, on (+7 more)

### Community 167 - "0024-public-pages-use-the-instant-print-look.md"
Cohesion: 0.33
Nodes (3): The public pages use the instant-print look on a pale palette, Controls have subtle surfaces, and the ground is brown, Sign elements look like Greek road signs, in muted colours

### Community 169 - "Requirement: Details panel on wide screens"
Cohesion: 0.40
Nodes (5): Requirement: Details panel on wide screens, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Map moves while open

### Community 174 - "Requirement: Details are addressable"
Cohesion: 0.67
Nodes (3): Requirement: Details are addressable, Scenario: New tab, Scenario: Reload

### Community 175 - "capture/location.ts"
Cohesion: 0.33
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 176 - "review/[id]/page.tsx"
Cohesion: 0.10
Nodes (28): LocationEditor(), PinMap, Point, addressState(), Detail(), Facts(), pct(), Props (+20 more)

### Community 177 - "worker"
Cohesion: 0.33
Nodes (6): worker, command, init, ports, pull_policy, working_dir

### Community 178 - "Requirement: Details modal on phones"
Cohesion: 0.67
Nodes (3): Requirement: Details modal on phones, Scenario: Back gesture, Scenario: From the map

### Community 183 - "Requirement: Captured at for chosen photos"
Cohesion: 0.40
Nodes (5): Requirement: Captured at for chosen photos, Scenario: Future date, Scenario: Owner corrects the date, Scenario: Photo records no time, Scenario: Prefilled from the photo

### Community 184 - "Requirement: Manual coordinates for chosen photos"
Cohesion: 0.33
Nodes (6): Requirement: Manual coordinates for chosen photos, Scenario: Invalid or missing value, Scenario: Pasted pair, Scenario: Pin placed instead, Scenario: Searched and pinned, Scenario: Typed coordinates

### Community 187 - "Requirement: Device location at capture"
Cohesion: 0.50
Nodes (4): Requirement: Device location at capture, Scenario: Existing photo gets no device location, Scenario: Location ready with the photo, Scenario: Switching from camera to gallery

### Community 188 - "Requirement: Installable PWA"
Cohesion: 0.50
Nodes (4): Requirement: Installable PWA, Scenario: A Viewer installs the app, Scenario: Athens app title, Scenario: Install on a phone

### Community 189 - "Requirement: Photo capture"
Cohesion: 0.50
Nodes (4): Requirement: Photo capture, Scenario: Choose an existing photo, Scenario: Take a photo, Scenario: Unsupported file

### Community 190 - "Requirement: Photo fills the details width"
Cohesion: 0.50
Nodes (4): Requirement: Photo fills the details width, Scenario: In the panel, Scenario: Landscape photo, Scenario: Tall portrait photo

### Community 191 - "The `athens` city"
Cohesion: 0.67
Nodes (3): Place data and licences, Place names in capitals, The `athens` city

### Community 194 - "Requirement: Empty wall states"
Cohesion: 0.67
Nodes (3): Requirement: Empty wall states, Scenario: Filters match nothing, Scenario: Nothing published yet

### Community 195 - "Requirement: Manual pin fallback"
Cohesion: 0.50
Nodes (4): Requirement: Manual pin fallback, Scenario: Location denied, Scenario: Owner adjusts a poor fix, Scenario: Searching in the fallback

### Community 196 - "Requirement: Offline-safe outbox"
Cohesion: 0.67
Nodes (3): Requirement: Offline-safe outbox, Scenario: No signal while capturing, Scenario: Outbox status is visible

### Community 197 - "Requirement: Out-of-area warning for manual coordinates"
Cohesion: 0.67
Nodes (3): Requirement: Out-of-area warning for manual coordinates, Scenario: Elsewhere in Attica, Scenario: Latitude and longitude swapped

### Community 200 - "Requirement: Controls behave the same everywhere"
Cohesion: 0.67
Nodes (3): Requirement: Controls behave the same everywhere, Scenario: Order by keyboard, Scenario: Owner form

### Community 201 - "Requirement: Facts stay quiet and readable"
Cohesion: 0.67
Nodes (3): Requirement: Facts stay quiet and readable, Scenario: Long Remark, Scenario: Narrow screen

### Community 202 - "Requirement: Instant-print look"
Cohesion: 0.67
Nodes (3): Requirement: Instant-print look, Scenario: Reduced motion, Scenario: Same angle after reload

### Community 203 - "Requirement: Page headings are direction signs"
Cohesion: 0.67
Nodes (3): Requirement: Page headings are direction signs, Scenario: Long Greek heading, Scenario: Screen reader

### Community 204 - "Requirement: Pale palette"
Cohesion: 0.67
Nodes (3): Requirement: Pale palette, Scenario: Dark theme palette, Scenario: Light theme ground

### Community 205 - "Requirement: Subtle control surfaces"
Cohesion: 0.67
Nodes (3): Requirement: Subtle control surfaces, Scenario: Active choice, Scenario: Wall toolbar

### Community 206 - "Requirement: Three prints across"
Cohesion: 0.67
Nodes (3): Requirement: Three prints across, Scenario: Small phone, Scenario: Wide screen

### Community 207 - "Requirement: Wall prints stay small"
Cohesion: 0.67
Nodes (3): Requirement: Wall prints stay small, Scenario: Resizing, Scenario: Tablet

### Community 211 - "Requirement: Owner can correct Location"
Cohesion: 0.50
Nodes (4): Requirement: Owner can correct Location, Scenario: Moved by search in review, Scenario: Not saved, Scenario: Pin moved

## Knowledge Gaps
- **30 isolated node(s):** `ADR-0028`, `ADR-0003`, `ADR-0007`, `ADR-0014`, `ADR-0001` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1217 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `notes/[id]/page.tsx` to `lib/feedback.ts`, `site-header.tsx`, `src/env.ts`, `capture-screen.tsx`, `browse-view.tsx`, `auth.ts`, `web/package.json`, `browse-view.tsx`, `messages`, `cache-headers.ts`, `review/[id]/page.tsx`, `review/[id]/page.tsx`, `src/city.ts`, `queries.ts`, `next`, `health/route.ts`, `review/[id]/page.tsx`, `web/package.json`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `ADR-0028`, `ADR-0003`, `ADR-0007` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `worker`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.12701612903225806 - nodes in this community are weakly interconnected._
- **Why does `Requirements` connect `Requirements` to `Requirement: Manual pin fallback`, `Requirement: Offline-safe outbox`, `Requirement: Out-of-area warning for manual coordinates`, `Requirement: Idempotent upload`, `Requirement: Upload creates a City Note and queues processing`, `Requirement: Owner can correct Location`, `Requirement: Photo is downscaled on the phone`, `Requirement: Captured at for chosen photos`, `Requirement: Manual coordinates for chosen photos`, `Requirement: Device location at capture`, `Requirement: Installable PWA`, `Requirement: Photo capture`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._