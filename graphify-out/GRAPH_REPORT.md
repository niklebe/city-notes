# Graph Report - city-notes-place-search-on-pin-maps  (2026-12-15)

## Corpus Check
- 368 files · ~173,786 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 37 file(s) not represented in the graph (top: .css 17, (none) 9, .geojson 9)

## Summary
- 2820 nodes · 5827 edges · 221 communities (194 shown, 27 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `09b45d98`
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
- web/package.json
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- with
- prompts.ts
- CaptureScreen
- Requirements
- FigCraft steps (mockup and verify)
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
- pipeline/context.ts
- prepare.int.test.ts
- src/city.ts
- Requirements
- Requirements
- feedback.int.test.ts
- next
- queries.ts
- seed.ts
- pipeline.int.test.ts
- ref_vitest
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
- ADDED Requirements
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
- auth.ts
- place-search.tsx
- CLAUDE.md project instructions
- geocoding.int.test.ts
- [lang]/feedback/page.tsx
- pinned-photo.tsx
- Requirement: Manual coordinates for chosen photos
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
- vote-button.tsx
- image-route.ts
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @ra/core
- anthropic.ts
- prepare.ts
- owner.int.test.ts
- map-stub.ts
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
- src/feedback.ts
- Architecture
- platform-infrastructure Specification
- check-test-budget.mjs
- on
- 0024-public-pages-use-the-instant-print-look.md
- drizzle-orm@0.45.4
- Requirement: Details panel on wide screens
- Proposal
- serwist
- Tasks
- owner-auth.ts
- Requirement: Details are addressable
- capture/location.ts
- location-editor.tsx
- worker
- Requirement: Details modal on phones
- owner-account.int.test.ts
- owner-auth.int.test.ts
- (browse)/layout.tsx
- Design
- Requirement: Captured at for chosen photos
- Requirement: Manual coordinates for chosen photos
- setOwnerAccount
- env-file.ts
- Requirement: Device location at capture
- Requirement: Installable PWA
- Requirement: Photo capture
- Requirement: Photo fills the details width
- The `athens` city
- concurrency
- permissions
- Requirement: Empty wall states
- Requirement: Manual pin fallback
- Requirement: Offline-safe outbox
- Requirement: Out-of-area warning for manual coordinates
- Requirement: Upload validation
- public-visual-design Specification
- Requirement: Controls behave the same everywhere
- Requirement: Facts stay quiet and readable
- Requirement: Instant-print look
- Requirement: Page headings are direction signs
- Requirement: Pale palette
- Requirement: Subtle control surfaces
- Requirement: Three prints across
- Requirement: Wall prints stay small
- eslint-config-next
- Requirement: Place filters
- Requirement: Image variants
- Requirement: Owner can correct Location
- Requirement: Photo is downscaled on the phone
- Requirement: Details read like a post
- Requirement: Legibility is kept
- Requirement: One road-sign style
- Requirement: Places are street name plates
- Requirement: Text cards have room
- Requirement: The address uses the width
- Requirement: The mini-map is not a control
- prettier@^3.10.1

## God Nodes (most connected - your core abstractions)
1. `messages()` - 55 edges
2. `next` - 44 edges
3. `database()` - 41 edges
4. `ownerMessages()` - 40 edges
5. `react` - 39 edges
6. `serverEnv()` - 33 edges
7. `Glossary` - 31 edges
8. `Requirements` - 29 edges
9. `Requirements` - 27 edges
10. `Locale` - 27 edges

## Surprising Connections (you probably didn't know these)
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `Impact` --references--> `moveLocation()`  [INFERRED]
  openspec/changes/place-search-on-pin-maps/proposal.md → packages/core/src/location.ts
- `2. Search client` --references--> `splitPair()`  [INFERRED]
  openspec/changes/place-search-on-pin-maps/tasks.md → apps/web/lib/capture/coordinates.ts
- `5. Review location editor` --references--> `serverEnv()`  [INFERRED]
  openspec/changes/place-search-on-pin-maps/tasks.md → apps/web/lib/env.ts
- `Four place levels, from official boundaries where they exist` --references--> `recomputePlace()`  [INFERRED]
  docs/adr/0015-four-place-levels-from-official-boundaries.md → packages/core/src/location.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (221 total, 27 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (48): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption, Requirement: Caption guardrails, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap (+40 more)

### Community 1 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.24
Nodes (9): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note (+1 more)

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

### Community 7 - "main.ts"
Cohesion: 0.11
Nodes (15): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+7 more)

### Community 8 - "Requirements"
Cohesion: 0.15
Nodes (13): city-note-capture Specification, Purpose, Requirement: A disabled Save says what is missing, Requirement: Idempotent upload, Requirement: Optional Remark, Requirement: The Remark's helper text belongs to the Remark, Requirement: Upload creates a City Note and queues processing, Requirements (+5 more)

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
Nodes (19): screens, ids, screens, seeder, city, env, only, OUT (+11 more)

### Community 27 - "convert-places.ts"
Cohesion: 0.06
Nodes (45): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+37 more)

### Community 28 - "Requirements"
Cohesion: 0.07
Nodes (28): feedback-board Specification, Purpose, Requirement: A Suggestion's status has one place, Requirement: Moderation before publication, Requirement: Moderation survives long words, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits (+20 more)

### Community 29 - "web/package.json"
Cohesion: 0.08
Nodes (34): devDependencies, @axe-core/playwright@4.14.1, esbuild@^0.28.2, eslint@^9, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2, sharp@^0.35.6 (+26 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.10
Nodes (23): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+15 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.27
Nodes (11): FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate(), LIMIT (+3 more)

### Community 32 - "with"
Cohesion: 0.05
Nodes (46): name, needs, runs-on, steps, strategy, CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS (+38 more)

### Community 33 - "prompts.ts"
Cohesion: 0.17
Nodes (15): createHaikuTriage(), askedFor(), buildL1FallbackPrompt(), buildL2SystemPrompt(), captionRules(), l1FallbackPromptVersion(), l2PromptVersion(), taxonomyText (+7 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.25
Nodes (14): addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB, OutboxEntry (+6 more)

### Community 35 - "Requirements"
Cohesion: 0.07
Nodes (27): Purpose, Requirement: An unsaved capture is not lost, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Owner row, Requirement: Public pages carry no Owner row, Requirement: Sign out, Requirement: The header is made of road signs (+19 more)

### Community 36 - "FigCraft steps (mockup and verify)"
Cohesion: 0.07
Nodes (24): 1. Measured findings first, 2. The screenshot set to read, 3. What to look for (`seen` findings), 4. Check against specs and ADRs, 5. Severity, 6. Report format, Review checklist, Understandability (+16 more)

### Community 37 - "browse-view.tsx"
Cohesion: 0.17
Nodes (14): Check(), Props, byParent(), PlaceFilter(), Checkbox(), Option, Props, ADR-0010 (+6 more)

### Community 38 - "Operations"
Cohesion: 0.12
Nodes (17): Authentication dependencies, Deploy, Disaster recovery, Losing the app server, Losing the Coolify server, Operations, Owner account, Owner device tests (+9 more)

### Community 39 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, gen:icons, gen:tokens, lint, review:capture, start (+2 more)

### Community 40 - "browse-view.tsx"
Cohesion: 0.15
Nodes (24): BrowseView(), BrowseViewProps, CityMap, Frame, FrameContext, noteIdIn(), PanelTarget, ADR-0023 (+16 more)

### Community 41 - "schema.ts"
Cohesion: 0.08
Nodes (26): { db, pool }, ids, stamp, ADR-0004, categoryName, cityNoteStatus, deployment, judgementConfidence (+18 more)

### Community 42 - "revalidate/route.ts"
Cohesion: 0.31
Nodes (7): app, POST(), call(), revalidateTag, hono@4.13.23, parseRevalidateTags(), hono

### Community 43 - "Development"
Cohesion: 0.09
Nodes (22): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+14 more)

### Community 44 - "architecture.md"
Cohesion: 0.09
Nodes (17): Landing page copy, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Four place levels, from official boundaries where they exist, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included, One city per deployment, from a committed configuration, with languages as data (+9 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.12
Nodes (37): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), Moderation(), Dashboard(), generateMetadata() (+29 more)

### Community 46 - "Requirements"
Cohesion: 0.18
Nodes (11): Requirement: Every public page matches, Requirement: Footer links keep their own row, Requirement: Photos start high on phones, Requirement: Place lists read without stray punctuation, Requirement: The header fits the smallest phone, Requirements, Scenario: Feedback board, Scenario: First screen (+3 more)

### Community 47 - "places-seed.ts"
Cohesion: 0.21
Nodes (12): DEFAULT_CITIES_DIR, featureSchema, LEVELS, load(), merged(), PlaceCounts, placeFileSchema, placesDir() (+4 more)

### Community 48 - "pipeline/context.ts"
Cohesion: 0.09
Nodes (33): env, sleep(), TriageOutcome, triageWithFallback(), ModelError, TriageModel, TriageResult, cityNote (+25 more)

### Community 49 - "prepare.int.test.ts"
Cohesion: 0.13
Nodes (8): script, valid, core, appliedCount(), MIGRATION_LOCK_KEY, MigrationSteps, runMigrations(), MIGRATIONS_DIR

### Community 50 - "src/city.ts"
Cohesion: 0.11
Nodes (24): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, city, nextConfig, City, CityConfig, cityEntrySchema, cityIds() (+16 more)

### Community 51 - "Requirements"
Cohesion: 0.06
Nodes (31): owner-dashboard Specification, Purpose, Requirement: Back to the queue is a control, Requirement: City Note statistics, Requirement: Dashboard labels stay whole, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages (+23 more)

### Community 52 - "Requirements"
Cohesion: 0.08
Nodes (25): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+17 more)

### Community 53 - "feedback.int.test.ts"
Cohesion: 0.16
Nodes (13): approveSuggestion(), approved(), deps(), freshIp(), vote(), setStatus(), TurnstileVerifier, createRateLimiter() (+5 more)

### Community 54 - "next"
Cohesion: 0.09
Nodes (31): metadata, viewport, Offline(), Props, Choices(), LocaleSwitch(), nativeName(), Props (+23 more)

### Community 55 - "queries.ts"
Cohesion: 0.10
Nodes (32): cachedPlaceOptions(), LIST_TAG, noteTag(), ids(), Seed, PlaceLevel, WallOrder, countWall() (+24 more)

### Community 56 - "seed.ts"
Cohesion: 0.07
Nodes (49): { db, pool }, env, geocodeQueue, queue, redis, seeded, seedNote(), storage (+41 more)

### Community 57 - "pipeline.int.test.ts"
Cohesion: 0.12
Nodes (19): g, JudgeModel, attrs, ctx(), deps(), goodOutput, revalidated, runAll() (+11 more)

### Community 58 - "ref_vitest"
Cohesion: 0.11
Nodes (10): publicSeeder(), seeder, createDb(), fake(), lookups, LANGUAGES, athens(), POSTGIS_IMAGE (+2 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "captured-at.ts"
Cohesion: 0.24
Nodes (12): CapturedAtDraft, CapturedAtCheck, CapturedAtPrefill, checkCapturedAt(), exifToWall(), formats, instantToWall(), offsetMs() (+4 more)

### Community 61 - "ref_node_path"
Cohesion: 0.23
Nodes (8): signInAsOwner(), TINY_JPEG, OWNER, OWNER_STATE, forgetAttempts(), envExample, rateLimit, @playwright/test

### Community 62 - "lib/owner.ts"
Cohesion: 0.29
Nodes (13): body, PATCH(), POST(), GET(), privateNoStore(), hasSession(), isOwner(), ownerGuard() (+5 more)

### Community 64 - "lib/feedback.ts"
Cohesion: 0.18
Nodes (19): POST(), STATUS, GET(), POST(), clientIp(), ADR-0001, feedbackDeps(), readCookie() (+11 more)

### Community 65 - "run-sample.ts"
Cohesion: 0.11
Nodes (15): anthropic, BASE, city, { db, pool }, deps, dotenv, env, files (+7 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "capture-screen.tsx"
Cohesion: 0.15
Nodes (17): CaptureScreen(), LocState, NO_COORDINATES, Photo, PinMap, renderScreen(), CapturedAtField(), CoordinateText (+9 more)

### Community 70 - "taxonomy.ts"
Cohesion: 0.13
Nodes (17): ADR-0005, ADR-0006, JudgementOutput, JudgementResult, ModelErrorKind, Usage, Localised, ATTRIBUTE_VALUES (+9 more)

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.12
Nodes (31): Detail(), InterceptedNote(), Props, Detail(), generateMetadata(), NotePage(), Props, useDetailFrame() (+23 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.11
Nodes (18): OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule (+10 more)

### Community 75 - "react"
Cohesion: 0.22
Nodes (8): SignInPage(), authClient, Failure, message(), SignInForm(), subscribe(), useHydrated(), react

### Community 76 - "ADDED Requirements"
Cohesion: 0.08
Nodes (24): ADDED Requirements, Purpose, Requirement: A coordinate pair is never sent to the search service, Requirement: Place search on every pin map, Requirement: Saving never depends on the search, Requirement: Search data is credited, Requirement: Search requests stay within fair use, Requirement: Suggestions in the Site Language where possible (+16 more)

### Community 77 - "places-seed.ts"
Cohesion: 0.16
Nodes (14): AreaName, GeocodeResult, Database, hasAreas(), namedArea(), nameKey(), namesOf(), NEAR_BOUNDARY_M (+6 more)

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
Cohesion: 0.11
Nodes (29): Analysis stages, ADR-0003, Db, sweepAddresses(), setStatus(), createAnalysisWorker(), HANDLERS, LIVE_STATES (+21 more)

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
Cohesion: 0.24
Nodes (8): GET(), g, readyRedis(), redis(), startHealthServer(), checkHealth(), HealthReport, withTimeout()

### Community 88 - "pinned-photos.test.ts"
Cohesion: 0.25
Nodes (7): Candidate, MAX_PHOTOS, Rect, anyOverlap(), CARD, DESKTOP, overlap()

### Community 89 - "review/[id]/page.tsx"
Cohesion: 0.16
Nodes (26): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), Props, back() (+18 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "capture-screen.test.tsx"
Cohesion: 0.16
Nodes (8): field(), GeoResult, prefill(), saveButton(), saved(), type(), readCapturedAt(), FILE_DATE

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "owner-review.ts"
Cohesion: 0.12
Nodes (23): district, municipality, neighbourhood, ActionResult, baseQuery(), blankToNull(), filterWhere(), getReviewNote() (+15 more)

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "site-header.tsx"
Cohesion: 0.09
Nodes (27): OfflineLayout(), generateMetadata(), OwnerLayout(), ADR-0017, viewport, Browse(), Home(), generateMetadata() (+19 more)

### Community 98 - "src/env.ts"
Cohesion: 0.10
Nodes (15): register(), CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, url, WebEnv (+7 more)

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "src/storage.ts"
Cohesion: 0.12
Nodes (16): createStorage(), ORIGINAL_EXTS, OriginalExt, Storage, StorageConfig, ADR-0007, startS3(), lookups (+8 more)

### Community 102 - "auth.ts"
Cohesion: 0.39
Nodes (4): handleAuth(), ownerAuth(), server-only@^0.0.1, server-only

### Community 103 - "place-search.tsx"
Cohesion: 0.13
Nodes (20): PinMap(), PlaceSearch(), PlaceSearchProps, Point, State, coordinatePair(), DEBOUNCE_MS, Feature (+12 more)

### Community 104 - "CLAUDE.md project instructions"
Cohesion: 0.16
Nodes (10): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control (+2 more)

### Community 105 - "geocoding.int.test.ts"
Cohesion: 0.12
Nodes (15): GeocodeAnswer, Geocoder, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, answer, PIRAEUS, revalidated (+7 more)

### Community 106 - "[lang]/feedback/page.tsx"
Cohesion: 0.17
Nodes (14): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+6 more)

### Community 107 - "pinned-photo.tsx"
Cohesion: 0.33
Nodes (5): ORIGIN_VAR, PinnedPhotoItem, Placement, react-map-gl@8.1.3, react-map-gl

### Community 108 - "Requirement: Manual coordinates for chosen photos"
Cohesion: 0.12
Nodes (16): MODIFIED Requirements, Requirement: Manual coordinates for chosen photos, Requirement: Manual pin fallback, Requirement: Owner can correct Location, Scenario: Invalid or missing value, Scenario: Location denied, Scenario: Moved by search in review, Scenario: Not saved (+8 more)

### Community 109 - "details.spec.ts"
Cohesion: 0.13
Nodes (6): far, ids, near, openHome(), point(), seeder

### Community 110 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint@^9, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2, @types/node@^22, typescript@^5, eslint, @types/node (+3 more)

### Community 111 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, dev, format, format:check, lint, review:capture, test (+5 more)

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "filters.ts"
Cohesion: 0.18
Nodes (20): GET(), GET(), publicShortLived(), cachedMapFeed(), cachedWallPage(), EMPTY_FILTERS, Filters, first() (+12 more)

### Community 114 - "package.json"
Cohesion: 0.18
Nodes (10): tsx@^4.23.15, vitest@^5.1.2, engines, node, vitest, name, packageManager, private (+2 more)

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
Cohesion: 0.15
Nodes (11): Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), JEV_MAX_SIDE, JEV_MIN_SIDE, Normalised, normaliseJevResponse() (+3 more)

### Community 132 - "Requirement: Which caption is shown"
Cohesion: 0.50
Nodes (4): Requirement: Which caption is shown, Scenario: No Remark, Scenario: Override in one language, Scenario: Owner wrote a Remark

### Community 133 - "vote-button.tsx"
Cohesion: 0.20
Nodes (10): SuggestionCard(), emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted (+2 more)

### Community 134 - "image-route.ts"
Cohesion: 0.24
Nodes (8): GET(), notFound(), serveVariant(), ADR-0007, variantKeyFor(), g, storage(), isVariantWidth()

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.26
Nodes (11): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Attributes v1 (9 yes/no/unsure) (+3 more)

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@ra/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 138 - "anthropic.ts"
Cohesion: 0.16
Nodes (11): classifyAnthropicError(), createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), inEveryLanguage(), judgementOutputSchema() (+3 more)

### Community 139 - "prepare.ts"
Cohesion: 0.30
Nodes (9): globalSetup(), globalSetup(), CityError, main(), check(), prepareDatabase(), record(), CATEGORY_IDS (+1 more)

### Community 140 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 141 - "map-stub.ts"
Cohesion: 0.29
Nodes (9): openMap(), CENTRE, feature(), PNG_1PX, Point, showMap(), stubMap(), StubOptions (+1 more)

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
Cohesion: 0.24
Nodes (8): input, OwnerAccountResult, ADR-0014, OWNER_PASSWORD_MIN_LENGTH, account, session, user, verification

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.33
Nodes (6): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood, Scenario: Photo only, Scenario: Photo stays clear

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "i18n/index.ts"
Cohesion: 0.25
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

### Community 162 - "src/feedback.ts"
Cohesion: 0.13
Nodes (18): State, Turnstile, Window, ADR-0009, BODY_MAX, clean(), DISPLAY_NAME_MAX, ModerationItem (+10 more)

### Community 163 - "Architecture"
Cohesion: 0.25
Nodes (8): Architecture, Browsing and images, Configuration and startup, Feedback board, One city per deployment, Owner authentication, Packages, Services

### Community 165 - "check-test-budget.mjs"
Cohesion: 0.25
Nodes (4): CAPS, counts, rows, total

### Community 166 - "on"
Cohesion: 0.40
Nodes (5): on, pull_request, push, paths-ignore, branches

### Community 167 - "0024-public-pages-use-the-instant-print-look.md"
Cohesion: 0.33
Nodes (3): The public pages use the instant-print look on a pale palette, Controls have subtle surfaces, and the ground is brown, Sign elements look like Greek road signs, in muted colours

### Community 169 - "Requirement: Details panel on wide screens"
Cohesion: 0.40
Nodes (5): Requirement: Details panel on wide screens, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Map moves while open

### Community 170 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 172 - "Tasks"
Cohesion: 0.25
Nodes (7): 1. Configuration, 2. Search client, 4. Capture screen, 5. Review location editor, 6. Decisions, terms and checks, Tasks, Workflow follow-up

### Community 173 - "owner-auth.ts"
Cohesion: 0.25
Nodes (7): DISABLED_AUTH_PATHS, OWNER_SESSION_MAX_AGE_S, OwnerAuth, OwnerAuthOptions, SIGN_IN_LIMIT, ADR-0001, ADR-0014

### Community 174 - "Requirement: Details are addressable"
Cohesion: 0.67
Nodes (3): Requirement: Details are addressable, Scenario: New tab, Scenario: Reload

### Community 175 - "capture/location.ts"
Cohesion: 0.33
Nodes (6): ACCURACY_LIMIT_M, classifyFix(), DeviceFix, FIX_TIMEOUT_MS, LocationOutcome, requestDeviceFix()

### Community 176 - "location-editor.tsx"
Cohesion: 0.53
Nodes (4): LocationEditor(), PinMap, Point, isInArea()

### Community 177 - "worker"
Cohesion: 0.33
Nodes (6): worker, command, init, ports, pull_policy, working_dir

### Community 178 - "Requirement: Details modal on phones"
Cohesion: 0.67
Nodes (3): Requirement: Details modal on phones, Scenario: Back gesture, Scenario: From the map

### Community 179 - "owner-account.int.test.ts"
Cohesion: 0.53
Nodes (5): alive(), auth(), first, signIn(), createOwnerAuth()

### Community 180 - "owner-auth.int.test.ts"
Cohesion: 0.53
Nodes (4): call(), served(), sessionFor(), signIn()

### Community 181 - "(browse)/layout.tsx"
Cohesion: 0.50
Nodes (4): BrowseLayout(), ADR-0023, DetailSlot(), TargetContext

### Community 182 - "Design"
Cohesion: 0.40
Nodes (4): Design, Goals / Non-Goals, Migration Plan, Risks / Trade-offs

### Community 183 - "Requirement: Captured at for chosen photos"
Cohesion: 0.40
Nodes (5): Requirement: Captured at for chosen photos, Scenario: Future date, Scenario: Owner corrects the date, Scenario: Photo records no time, Scenario: Prefilled from the photo

### Community 184 - "Requirement: Manual coordinates for chosen photos"
Cohesion: 0.40
Nodes (5): Requirement: Manual coordinates for chosen photos, Scenario: Invalid or missing value, Scenario: Pasted pair, Scenario: Pin placed instead, Scenario: Typed coordinates

### Community 185 - "setOwnerAccount"
Cohesion: 0.70
Nodes (4): OwnerAccountError, setOwnerAccount(), createOwner(), main()

### Community 186 - "env-file.ts"
Cohesion: 0.50
Nodes (3): PUBLISHED, readHostEnv(), toHostEnv()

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

### Community 192 - "concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

### Community 193 - "permissions"
Cohesion: 0.67
Nodes (3): permissions, contents, packages

### Community 194 - "Requirement: Empty wall states"
Cohesion: 0.67
Nodes (3): Requirement: Empty wall states, Scenario: Filters match nothing, Scenario: Nothing published yet

### Community 195 - "Requirement: Manual pin fallback"
Cohesion: 0.67
Nodes (3): Requirement: Manual pin fallback, Scenario: Location denied, Scenario: Owner adjusts a poor fix

### Community 196 - "Requirement: Offline-safe outbox"
Cohesion: 0.67
Nodes (3): Requirement: Offline-safe outbox, Scenario: No signal while capturing, Scenario: Outbox status is visible

### Community 197 - "Requirement: Out-of-area warning for manual coordinates"
Cohesion: 0.67
Nodes (3): Requirement: Out-of-area warning for manual coordinates, Scenario: Elsewhere in Attica, Scenario: Latitude and longitude swapped

### Community 198 - "Requirement: Upload validation"
Cohesion: 0.67
Nodes (3): Requirement: Upload validation, Scenario: Missing location, Scenario: Out-of-area location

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

## Knowledge Gaps
- **30 isolated node(s):** `ADR-0007`, `ADR-0028`, `ADR-0007`, `ADR-0005`, `ADR-0014` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1203 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `worker`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `ADR-0007`, `ADR-0028`, `ADR-0007` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `city-note-analysis Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.12701612903225806 - nodes in this community are weakly interconnected._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._