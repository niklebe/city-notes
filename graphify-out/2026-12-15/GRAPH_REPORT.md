# Graph Report - city-notes-polish-plate-tooltips-and-board  (2026-12-15)

## Corpus Check
- 391 files · ~194,070 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 40 file(s) not represented in the graph (top: .css 20, (none) 9, .geojson 9)

## Summary
- 3014 nodes · 6252 edges · 222 communities (184 shown, 38 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `aa1743b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- ADR 0009 Moderated anonymous feedback board
- Glossary
- Requirements
- web/package.json
- schema.ts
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
- pinned-photos.ts
- shoot.ts
- geocoder.ts
- Requirements
- web/package.json
- Requirement: Tags explain themselves
- manual-location.tsx
- with
- taxonomy.ts
- CaptureScreen
- Requirements
- Design propose
- filter-dialog.tsx
- Operations
- scripts
- mini-map.tsx
- run-sample.ts
- design-diff.mjs
- Development
- architecture.md
- messages
- Requirements
- places-seed.ts
- adapters.test.ts
- ref_vitest
- src/city.ts
- Requirements
- Requirements
- main.ts
- next
- queries.ts
- seed.ts
- Decisions
- Requirements
- Requirements
- captured-at.ts
- ref_node_path
- convert-places.ts
- src/feedback.ts
- ADR 0003 Postgres status is truth; staged disposable jobs
- redis
- rehearse-restore.sh script
- judge.ts
- backup.sh
- languages/el.ts
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- Requirement: Header on every page
- Requirement: Idempotent upload
- places-seed.ts
- queues-entrypoint.sh
- adapters.test.ts
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- Requirements
- Requirement: Internal cache refresh is authenticated
- healthcheck
- Requirement: Roadmap status
- jev.ts
- Requirement: Details panel on wide screens
- migrate
- capture-screen.test.tsx
- s3
- review/[id]/page.tsx
- Rediculous Athens
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- site-header.tsx
- src/env.ts
- postgres
- Requirement: Sign-in is rate-limited
- src/storage.ts
- lib/owner.ts
- place-search.tsx
- CLAUDE.md project instructions
- main.ts
- messages
- notes/route.ts
- Requirement: Upload creates a City Note and queues processing
- react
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
- publicSeeder
- Requirement: Which caption is shown
- downscale.ts
- Requirement: Owner tags explain themselves
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- open-figcraft.sh
- Requirement: Change photo
- owner.int.test.ts
- submit-button.tsx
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
- esbuild@^0.28.2
- Architecture
- platform-infrastructure Specification
- Requirement: The name plate is a Greek street sign
- publish-image.yml
- 0029-the-header-is-one-quiet-row-the-name-plate-is-the-only-sign.md
- flow.ts
- Requirement: Details panel on wide screens
- The `athens` city
- Requirement: L0 deterministic checks
- Requirement: L1 triage
- Requirement: L2 detailed judgement
- Requirement: Details are addressable
- capture/location.ts
- pin-map.tsx
- worker
- Requirement: Details modal on phones
- Requirement: L3 agreement check
- Requirement: Retries and failure classes
- Requirement: Facts are tags with icons
- @testing-library/jest-dom
- Requirement: Captured at for chosen photos
- Requirement: Manual coordinates for chosen photos
- Requirement: Selected City Note on the map
- Requirement: The map key
- Requirement: Device location at capture
- Requirement: Installable PWA
- Requirement: Photo capture
- Requirement: Photo fills the details width
- Requirement: Append-only Analysis
- Requirement: Attributes
- Requirement: Caption guardrails
- Requirement: Daily cost cap
- Requirement: Manual pin fallback
- Requirement: Offline-safe outbox
- Requirement: Out-of-area warning for manual coordinates
- Requirement: Hide without deleting
- public-visual-design Specification
- Requirement: Controls behave the same everywhere
- Requirement: Facts stay quiet and readable
- Requirement: Instant-print look
- Requirement: Layered Analysis pipeline
- Requirement: Pale palette
- Requirement: Subtle control surfaces
- Requirement: Three prints across
- Requirement: Wall prints stay small
- Requirement: Owner Overrides
- Requirement: Owner review queue
- Requirement: Provider-agnostic models with fallback
- Requirement: Owner can correct Location
- Requirement: Photo is downscaled on the phone
- Requirement: Public views refresh on publish
- Requirement: Legibility is kept
- Requirement: Retry
- Requirement: Status lifecycle
- Requirement: Text cards have room
- Requirement: Footer links keep their own row
- Requirement: The mini-map is not a control
- Requirement: Icon-only controls are named
- Requirement: Place lists read without stray punctuation

## God Nodes (most connected - your core abstractions)
1. `messages()` - 59 edges
2. `next` - 47 edges
3. `react` - 47 edges
4. `database()` - 42 edges
5. `ownerMessages()` - 41 edges
6. `Glossary` - 31 edges
7. `Locale` - 30 edges
8. `serverEnv()` - 30 edges
9. `Requirements` - 29 edges
10. `Requirements` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Impact` --references--> `listBoard()`  [INFERRED]
  openspec/changes/polish-plate-tooltips-and-board/proposal.md → packages/core/src/feedback.ts
- `A language` --references--> `intlLocale()`  [INFERRED]
  docs/development.md → apps/web/lib/i18n/index.ts
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Feedback board` --references--> `cachedBoard()`  [INFERRED]
  openspec/changes/polish-plate-tooltips-and-board/design.md → apps/web/app/(public)/[lang]/feedback/page.tsx
- `1. Name plate` --references--> `Brand()`  [INFERRED]
  openspec/changes/polish-plate-tooltips-and-board/tasks.md → apps/web/components/nav/site-header.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (222 total, 38 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.22
Nodes (9): city-note-analysis Specification, Purpose, Requirement: Caption, Requirement: Closed, versioned Taxonomy, Requirement: Severity and Ridiculousness, Requirements, Scenario: Bilingual output, Scenario: Dangerous but dull (+1 more)

### Community 1 - "ADR 0009 Moderated anonymous feedback board"
Cohesion: 0.19
Nodes (12): Redis with AOF and noeviction, ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, Daily L2 cap Redis counter, coalesce(override, generated) public reads (+4 more)

### Community 2 - "Glossary"
Cohesion: 0.13
Nodes (30): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Analysis, Attribute, Caption, Captured at, Category, City Note (+22 more)

### Community 3 - "Requirements"
Cohesion: 0.10
Nodes (20): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Local pages load once, Requirement: Object storage for photos, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+12 more)

### Community 4 - "web/package.json"
Cohesion: 0.09
Nodes (23): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, lucide-react@^1.92.0 (+15 more)

### Community 5 - "schema.ts"
Cohesion: 0.07
Nodes (33): { db, pool }, ids, stamp, env, ADR-0004, Seed, Db, categoryName (+25 more)

### Community 6 - "eslint.config.mjs"
Cohesion: 0.17
Nodes (7): eslintConfig, eslint-config-prettier@^10.1.9, @eslint/js@^9, typescript-eslint@^8.74.0, eslint-config-prettier, @eslint/js, typescript-eslint

### Community 7 - "design-export.ts"
Cohesion: 0.05
Nodes (37): far, ids, near, openHome(), point(), seeder, openMap(), CENTRE (+29 more)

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
Nodes (28): CityMap(), CityMapProps, keepOutRects(), lngLatOf(), Ranked, unique(), PinnedPhotoItem, CLUSTER_COUNT_LAYER (+20 more)

### Community 15 - "Basemap Decision"
Cohesion: 0.33
Nodes (7): Configurable style URL, ADR 0008 maptoolkit.org basemap behind configurable style URL, Cached GeoJSON feed with MapLibre clustering coloured by Origin, MapLibre GL JS via react-map-gl/maplibre, maptoolkit.org light/dark styles, OpenFreeMap fallback basemap, A capped few HTML markers for Pinned Photos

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
Cohesion: 0.09
Nodes (22): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Empty wall states, Requirement: Light and dark basemap, Requirement: Performance on phones, Requirement: Pinned Photos keep the map smooth, Requirement: Place filters (+14 more)

### Community 24 - "environment"
Cohesion: 0.07
Nodes (35): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, CITY, DATABASE_URL, GEOCODER_URL, GEOCODER_USER_AGENT, HEALTH_PORT, IP_HASH_SALT (+27 more)

### Community 25 - "pinned-photos.ts"
Cohesion: 0.11
Nodes (26): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), Candidate, COVER_SHARE, hitsCircle() (+18 more)

### Community 26 - "shoot.ts"
Cohesion: 0.12
Nodes (20): screens, ids, screens, seeder, city, env, only, OUT (+12 more)

### Community 27 - "geocoder.ts"
Cohesion: 0.12
Nodes (18): Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, Geocoder, GeocoderError, GeocoderRateLimitError (+10 more)

### Community 28 - "Requirements"
Cohesion: 0.07
Nodes (29): feedback-board Specification, Purpose, Requirement: A Suggestion's status has one place, Requirement: Moderation before publication, Requirement: Moderation survives long words, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits (+21 more)

### Community 29 - "web/package.json"
Cohesion: 0.08
Nodes (36): devDependencies, @axe-core/playwright@4.14.1, drizzle-orm@0.45.4, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2 (+28 more)

### Community 30 - "Requirement: Tags explain themselves"
Cohesion: 0.12
Nodes (16): ADDED Requirements, MODIFIED Requirements, Requirement: Every public page matches, Requirement: Tags explain themselves, Requirement: Text cards have room, Requirement: The plate's inset line is clean, Requirement: The red letter is centred, Scenario: Attribute chip (+8 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.20
Nodes (14): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate() (+6 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (45): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+37 more)

### Community 33 - "taxonomy.ts"
Cohesion: 0.08
Nodes (36): ADR-0005, ADR-0006, createHaikuTriage(), createSonnetJudge(), Effort, PRICES, SELF_REPORTED, askedFor() (+28 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.18
Nodes (23): CaptureScreen(), LocState, NO_COORDINATES, Photo, PinMap, CapturedAtDraft, CapturedAtField(), useHoldUnsavedCapture() (+15 more)

### Community 35 - "Requirements"
Cohesion: 0.07
Nodes (27): Purpose, Requirement: An unsaved capture is not lost, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Public pages show the same menu to everyone, Requirement: Sign out, Requirement: The menu holds what is not central, Requirement: The offline page speaks to everyone (+19 more)

### Community 36 - "Design propose"
Cohesion: 0.07
Nodes (27): 1. Measured findings first, 2. The screenshot set to read, 3. What to look for (`seen` findings), 4. Check against specs and ADRs, 5. Severity, 6. Report format, 7. Findings as comments, Flaw checklist (+19 more)

### Community 37 - "filter-dialog.tsx"
Cohesion: 0.08
Nodes (42): BrowseLayout(), ADR-0023, BrowseView(), BrowseViewProps, CityMap, DetailSlot(), Frame, FrameContext (+34 more)

### Community 38 - "Operations"
Cohesion: 0.14
Nodes (14): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+6 more)

### Community 39 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, gen:icons, gen:tokens, lint, review:capture, start (+2 more)

### Community 40 - "mini-map.tsx"
Cohesion: 0.20
Nodes (10): MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark(), ORIGIN_COLORS, maplibre-gl@6.20.0, react-map-gl@8.1.3 (+2 more)

### Community 41 - "run-sample.ts"
Cohesion: 0.11
Nodes (16): anthropic, BASE, city, { db, pool }, deps, dotenv, env, files (+8 more)

### Community 42 - "design-diff.mjs"
Cohesion: 0.11
Nodes (25): after, args, before, changed, compare(), describe(), doc, file (+17 more)

### Community 43 - "Development"
Cohesion: 0.09
Nodes (22): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+14 more)

### Community 44 - "architecture.md"
Cohesion: 0.10
Nodes (14): Landing page copy, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included (+6 more)

### Community 45 - "messages"
Cohesion: 0.09
Nodes (36): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), Dashboard(), generateMetadata(), OwnerPage() (+28 more)

### Community 46 - "Requirements"
Cohesion: 0.15
Nodes (13): Requirement: Details read like a post, Requirement: Every public page matches, Requirement: One road-sign style, Requirement: Photos start high on phones, Requirement: The address uses the width, Requirement: The header fits the smallest phone, Requirements, Scenario: Address at 1440 px (+5 more)

### Community 47 - "places-seed.ts"
Cohesion: 0.21
Nodes (12): DEFAULT_CITIES_DIR, featureSchema, LEVELS, load(), merged(), PlaceFile, placeFileSchema, placesDir() (+4 more)

### Community 48 - "adapters.test.ts"
Cohesion: 0.18
Nodes (8): city, env, outDir, root, FIX, jev(), createAnthropicClient(), createJevTriage()

### Community 49 - "ref_vitest"
Cohesion: 0.12
Nodes (17): City, appliedCount(), MIGRATION_LOCK_KEY, MigrationSteps, runMigrations(), lookups, PlaceCounts, athens() (+9 more)

### Community 50 - "src/city.ts"
Cohesion: 0.09
Nodes (26): globalSetup(), CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, city, nextConfig, globalSetup(), CityConfig, cityEntrySchema (+18 more)

### Community 51 - "Requirements"
Cohesion: 0.06
Nodes (34): owner-dashboard Specification, Purpose, Requirement: Back to the queue is a control, Requirement: City Note statistics, Requirement: Dashboard labels stay whole, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages (+26 more)

### Community 52 - "Requirements"
Cohesion: 0.08
Nodes (25): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+17 more)

### Community 53 - "main.ts"
Cohesion: 0.14
Nodes (12): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+4 more)

### Community 54 - "next"
Cohesion: 0.07
Nodes (38): metadata, viewport, Offline(), generateMetadata(), viewport, NotFound(), OwnerMenuSlots, Props (+30 more)

### Community 55 - "queries.ts"
Cohesion: 0.10
Nodes (31): cachedPlaceOptions(), LIST_TAG, noteTag(), ids(), countWall(), detailColumns, filterConditions(), getPublicCityNote() (+23 more)

### Community 56 - "seed.ts"
Cohesion: 0.07
Nodes (37): { db, pool }, env, geocodeQueue, queue, redis, seeded, storage, defaultText() (+29 more)

### Community 57 - "Decisions"
Cohesion: 0.14
Nodes (13): ADR, Decisions, Design: polish-plate-tooltips-and-board, Goals / Non-Goals, Header icons only below WIDE, Map key as an icon button, Migration Plan, Mockups (+5 more)

### Community 58 - "Requirements"
Cohesion: 0.08
Nodes (24): place-search Specification, Purpose, Requirement: A coordinate pair is never sent to the search service, Requirement: Place search on every pin map, Requirement: Saving never depends on the search, Requirement: Search data is credited, Requirement: Search requests stay within fair use, Requirement: Suggestions in the Site Language where possible (+16 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "captured-at.ts"
Cohesion: 0.19
Nodes (14): prefill(), CapturedAtCheck, CapturedAtPrefill, checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs() (+6 more)

### Community 61 - "ref_node_path"
Cohesion: 0.18
Nodes (11): signInAsOwner(), TINY_JPEG, OWNER, OWNER_STATE, forgetAttempts(), envExample, rateLimit, PUBLISHED (+3 more)

### Community 62 - "convert-places.ts"
Cohesion: 0.24
Nodes (17): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+9 more)

### Community 64 - "src/feedback.ts"
Cohesion: 0.06
Nodes (66): POST(), STATUS, GET(), POST(), approve(), done(), merge(), reject() (+58 more)

### Community 65 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.11
Nodes (21): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+13 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "judge.ts"
Cohesion: 0.22
Nodes (11): JudgementResult, neighbourhood, judge(), l2CapKey(), nextUtcDay(), reserveL2Call(), L1_SKIP_MODEL, retryable() (+3 more)

### Community 70 - "languages/el.ts"
Cohesion: 0.24
Nodes (9): BEFORE_V_OR_F, GAMMA_PAIRS, joined(), Letter, letters(), SINGLE, transliterate(), VOWEL_PAIRS (+1 more)

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.09
Nodes (43): Detail(), InterceptedNote(), Props, Detail(), generateMetadata(), NotePage(), Props, googleMapsUrl() (+35 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.11
Nodes (18): OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule (+10 more)

### Community 75 - "Requirement: Header on every page"
Cohesion: 0.15
Nodes (12): ADDED Requirements, MODIFIED Requirements, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Wide screens drop the Wall and Map icons, Scenario: Back to the wall from a wide feedback board, Scenario: Map on a phone, Scenario: Offline (+4 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.14
Nodes (15): AreaName, GeocodeResult, transliteratorFor(), Database, hasAreas(), namedArea(), nameKey(), namesOf() (+7 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "adapters.test.ts"
Cohesion: 0.15
Nodes (6): script, valid, CAPS, counts, rows, total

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

### Community 87 - "Requirement: Roadmap status"
Cohesion: 0.17
Nodes (11): MODIFIED Requirements, Requirement: A Suggestion's status has one place, Requirement: Roadmap status, Scenario: Equal votes, Scenario: Most votes first, Scenario: No board controls, Scenario: Old filtered link, Scenario: Open Suggestion (+3 more)

### Community 88 - "jev.ts"
Cohesion: 0.09
Nodes (24): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), sleep(), TriageOutcome, triageWithFallback(), Answer, ATTRIBUTE_NO (+16 more)

### Community 89 - "Requirement: Details panel on wide screens"
Cohesion: 0.20
Nodes (9): MODIFIED Requirements, Requirement: Details panel on wide screens, Requirement: The map key, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Key control is named, Scenario: Map moves while open (+1 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "capture-screen.test.tsx"
Cohesion: 0.20
Nodes (7): field(), GeoResult, jpeg(), renderScreen(), saveButton(), saved(), type()

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "review/[id]/page.tsx"
Cohesion: 0.10
Nodes (41): back(), changePhoto(), field(), hide(), publish(), refreshPublic(), retry(), saveOverrides() (+33 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "site-header.tsx"
Cohesion: 0.08
Nodes (33): OfflineLayout(), generateMetadata(), OwnerLayout(), ADR-0017, viewport, PublicLayout(), CurrentPath, isCurrent() (+25 more)

### Community 98 - "src/env.ts"
Cohesion: 0.05
Nodes (33): GET(), app, POST(), call(), revalidateTag, register(), g, readyRedis() (+25 more)

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "src/storage.ts"
Cohesion: 0.07
Nodes (43): POST(), GET(), seedNote(), notFound(), serveVariant(), ADR-0007, variantKeyFor(), g (+35 more)

### Community 102 - "lib/owner.ts"
Cohesion: 0.26
Nodes (10): GET(), handleAuth(), ownerAuth(), privateNoStore(), hasSession(), isOwner(), ownerGuard(), UnauthorizedError (+2 more)

### Community 103 - "place-search.tsx"
Cohesion: 0.18
Nodes (12): DEBOUNCE_MS, Feature, MIN_QUERY_LENGTH, parseSuggestions(), RESULT_LIMIT, search(), SearchOptions, searchUrl() (+4 more)

### Community 104 - "CLAUDE.md project instructions"
Cohesion: 0.16
Nodes (10): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control (+2 more)

### Community 105 - "main.ts"
Cohesion: 0.07
Nodes (35): body, PATCH(), g, geocodeQueue(), ADR-0003, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps (+27 more)

### Community 106 - "messages"
Cohesion: 0.10
Nodes (25): Board(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), Props, ADR-0030, SUGGEST_ANCHOR (+17 more)

### Community 107 - "notes/route.ts"
Cohesion: 0.43
Nodes (6): GET(), GET(), publicShortLived(), cachedMapFeed(), cachedWallPage(), parseOrder()

### Community 109 - "react"
Cohesion: 0.09
Nodes (25): FILTER_ICONS, isFilter(), Props, Queue(), ReviewPage(), ReviewThumb(), Icons(), useDetailFrame() (+17 more)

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
Cohesion: 0.18
Nodes (16): EMPTY_FILTERS, first(), oneOf(), PARAM, ParamSource, parseFilters(), PLACE_LEVELS, PlaceLevel (+8 more)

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

### Community 133 - "downscale.ts"
Cohesion: 0.40
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 134 - "Requirement: Owner tags explain themselves"
Cohesion: 0.40
Nodes (4): ADDED Requirements, Requirement: Owner tags explain themselves, Scenario: Failed chip, Scenario: Review count badge

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (8): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, City Notes are image-first, with one short caption

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 139 - "Requirement: Change photo"
Cohesion: 0.50
Nodes (4): Requirement: Change photo, Scenario: Cap reached, Scenario: Invalid file, Scenario: Replace and reanalyse

### Community 140 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 141 - "submit-button.tsx"
Cohesion: 0.70
Nodes (3): SubmitButton(), subscribe(), useHydrated()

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
Cohesion: 0.11
Nodes (28): input, alive(), auth(), first, signIn(), OwnerAccountError, OwnerAccountResult, setOwnerAccount() (+20 more)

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
Cohesion: 0.40
Nodes (5): Requirement: City Note detail page, Scenario: Browse from a place, Scenario: Full-screen map, Scenario: Open in Google Maps, Scenario: Shared link preview

### Community 153 - "Requirement: Filters"
Cohesion: 0.67
Nodes (3): Requirement: Filters, Scenario: Filter applies to both views, Scenario: Shared filtered view

### Community 155 - "Requirement: Wall and map together"
Cohesion: 0.33
Nodes (6): Requirement: Wall and map together, Scenario: Half each, Scenario: Map on a phone, Scenario: Marker selected, Scenario: Old area link, Scenario: Search this area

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

### Community 165 - "Requirement: The name plate is a Greek street sign"
Cohesion: 0.50
Nodes (4): Requirement: The name plate is a Greek street sign, Scenario: English header, Scenario: Greek header, Scenario: Tilt stays inside the header

### Community 166 - "publish-image.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, env, REGISTRY, jobs, name, on (+7 more)

### Community 167 - "0029-the-header-is-one-quiet-row-the-name-plate-is-the-only-sign.md"
Cohesion: 0.13
Nodes (12): The public pages use the instant-print look on a pale palette, Controls have subtle surfaces, and the ground is brown, Sign elements look like Greek road signs, in muted colours, The header is one quiet row; the name plate is the only sign, Wide headers drop the view icons, the plate's line is one SVG path, the board is not printed, Capabilities, Impact, Modified Capabilities (+4 more)

### Community 168 - "flow.ts"
Cohesion: 0.10
Nodes (30): Analysis stages, Four place levels, from official boundaries where they exist, The path of a City Note, sweepAddresses(), recomputePlace(), PipelineConfig, PipelineDeps, setStatus() (+22 more)

### Community 169 - "Requirement: Details panel on wide screens"
Cohesion: 0.40
Nodes (5): Requirement: Details panel on wide screens, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Map moves while open

### Community 170 - "The `athens` city"
Cohesion: 0.67
Nodes (3): Place data and licences, Place names in capitals, The `athens` city

### Community 171 - "Requirement: L0 deterministic checks"
Cohesion: 0.67
Nodes (3): Requirement: L0 deterministic checks, Scenario: Elsewhere in Attica is not flagged, Scenario: Near-duplicate is flagged, not merged

### Community 172 - "Requirement: L1 triage"
Cohesion: 0.67
Nodes (3): Requirement: L1 triage, Scenario: No problem visible, Scenario: Uncertain triage escalates

### Community 173 - "Requirement: L2 detailed judgement"
Cohesion: 0.67
Nodes (3): Requirement: L2 detailed judgement, Scenario: A language is missing, Scenario: Invalid output

### Community 174 - "Requirement: Details are addressable"
Cohesion: 0.67
Nodes (3): Requirement: Details are addressable, Scenario: New tab, Scenario: Reload

### Community 175 - "capture/location.ts"
Cohesion: 0.33
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 176 - "pin-map.tsx"
Cohesion: 0.22
Nodes (10): LocationEditor(), PinMap, Point, PinMap(), PinMapProps, PlaceSearch(), PlaceSearchProps, Point (+2 more)

### Community 177 - "worker"
Cohesion: 0.33
Nodes (6): worker, command, init, ports, pull_policy, working_dir

### Community 178 - "Requirement: Details modal on phones"
Cohesion: 0.67
Nodes (3): Requirement: Details modal on phones, Scenario: Back gesture, Scenario: From the map

### Community 179 - "Requirement: L3 agreement check"
Cohesion: 0.67
Nodes (3): Requirement: L3 agreement check, Scenario: Layers agree, Scenario: Layers disagree

### Community 180 - "Requirement: Retries and failure classes"
Cohesion: 0.67
Nodes (3): Requirement: Retries and failure classes, Scenario: Rate limited, Scenario: Retries exhausted

### Community 181 - "Requirement: Facts are tags with icons"
Cohesion: 0.67
Nodes (3): Requirement: Facts are tags with icons, Scenario: Colour is not the only mark, Scenario: Legendary hazard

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
Cohesion: 0.50
Nodes (4): Requirement: Facts stay quiet and readable, Scenario: Four place levels on a phone, Scenario: Long Remark, Scenario: Narrow screen

### Community 202 - "Requirement: Instant-print look"
Cohesion: 0.67
Nodes (3): Requirement: Instant-print look, Scenario: Reduced motion, Scenario: Same angle after reload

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
- **36 isolated node(s):** `ADR-0030`, `ADR-0030`, `ADR-0029`, `ADR-0029`, `ADR-0009` (+31 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1309 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `worker`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `ADR-0030`, `ADR-0030`, `ADR-0029` to the rest of the system?**
  _36 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.12701612903225806 - nodes in this community are weakly interconnected._
- **Why does `Requirements` connect `Requirements` to `Requirement: Tilt looks hand-pinned and stays put`, `Requirement: Selected City Note on the map`, `Requirement: Which caption is shown`, `Requirement: Details panel on wide screens`, `Requirement: Details are addressable`, `Requirement: Text search`, `Requirement: Interactive map`, `Requirement: Details modal on phones`, `Requirement: Photo wall`, `Requirement: Pinned Photos on the map`, `Requirement: The map stays uncrowded`, `Requirement: City Note detail page`, `Requirement: Filters`, `Requirement: The map key`, `Requirement: Wall and map together`, `Requirement: Pinned Photo interaction`, `Requirement: Pinned Photos on clusters`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `browse-map-and-list Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._