# Graph Report - city-notes-publish-safeguards  (2026-12-16)

## Corpus Check
- 430 files · ~232,725 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 45 file(s) not represented in the graph (top: .css 23, (none) 9, .geojson 9)

## Summary
- 3415 nodes · 7054 edges · 249 communities (213 shown, 36 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 141 edges (avg confidence: 0.91)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `44efe904`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- ADR 0002 PostGIS Postgres as single system of record
- Glossary
- Requirements
- dependencies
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
- ref_node_path
- convert-places.ts
- Requirements
- devDependencies
- reports.ts
- manual-location.tsx
- with
- run.ts
- blur-photo.ts
- Requirements
- Design propose
- detail-frame.tsx
- Operations
- scripts
- Tasks
- run-sample.ts
- design-diff.mjs
- Development
- architecture.md
- review/[id]/page.tsx
- Requirements
- places-seed.ts
- jev.ts
- owner.int.test.ts
- src/city.ts
- Requirements
- Requirements
- main.ts
- locales.ts
- queries.ts
- seed.ts
- anthropic.ts
- Requirements
- Requirements
- capture-screen.tsx
- createDb
- score.ts
- src/feedback.ts
- CLAUDE.md project instructions
- redis
- rehearse-restore.sh script
- Requirements
- backup.sh
- database
- web
- note-detail.tsx
- services
- cache-headers.ts
- lib/feedback.ts
- Requirement: Idempotent upload
- ADDED Requirements
- queues-entrypoint.sh
- queues-entrypoint.test.ts
- Requirement: Owner account is provisioned by an operator
- pipeline.int.test.ts
- context
- s3-buckets
- Requirements
- Requirement: Internal cache refresh is authenticated
- healthcheck
- Tasks
- eval-export.ts
- queues.ts
- migrate
- MODIFIED Requirements
- s3
- database
- city-notes
- Requirement: Local stack has an Owner account
- exifr-lite.d.ts
- site-header.tsx
- src/env.ts
- postgres
- Requirement: Sign-in is rate-limited
- ref_drizzle_orm
- capture-screen.test.tsx
- lib/owner.ts
- icon-button.tsx
- geocoder.ts
- messages
- serverEnv
- Requirement: Upload creates a City Note and queues processing
- review/[id]/page.tsx
- devDependencies
- scripts
- Deployment guide
- revalidate/route.ts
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
- details.spec.ts
- Requirement: Which caption is shown
- filters.ts
- Requirement: L3 agreement check
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- Requirement: One-command local stack
- @city-notes/core
- open-figcraft.sh
- Requirement: Change photo
- ADDED Requirements
- Requirement: Links to Owner pages
- @city-notes/worker
- suggestion-card.test.tsx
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
- Proposal
- platform-infrastructure Specification
- Requirement: The name plate is a Greek street sign
- on
- 0026-subtle-control-surfaces-on-a-brown-ground.md
- prepare.ts
- Requirement: Details panel on wide screens
- src/location.ts
- Requirement: L0 deterministic checks
- Requirement: L1 triage
- Requirement: L2 detailed judgement
- Requirement: Details are addressable
- Proposal
- 0031-analysis-quality-measured-by-a-paid-evaluation-set.md
- worker
- Requirement: Details modal on phones
- Requirement: L3 agreement check
- Requirement: Retries and failure classes
- Requirement: Facts are tags with icons
- Requirement: Tags explain themselves
- Requirement: Captured at for chosen photos
- Requirement: Manual coordinates for chosen photos
- eval-run.ts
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
- Requirement: Every public page matches
- Requirement: Retry
- Requirement: Status lifecycle
- Requirement: Text cards have room
- Requirement: Public visibility rule
- Requirement: Legibility is kept
- Requirement: One road-sign style
- Requirement: Place lists read without stray punctuation
- Requirement: The header fits the smallest phone
- Requirement: The red letter is centred
- captured-at.ts
- Requirement: Originals are private, variants are public
- Proposal
- gen-utopia.mjs
- publish-image.yml
- owner-review.ts
- filter-dialog.tsx
- review.spec.ts
- Requirement: Footer links keep their own row
- The `athens` city
- mini-map.tsx
- adapters.test.ts
- Design
- x-common-env
- ADR 0003 Postgres status is truth; staged disposable jobs
- feedback/actions.ts
- promote
- browse-view.tsx
- ref_ioredis
- build
- steps
- Tasks
- compose.test.ts
- matrix
- instrumentation.ts

## God Nodes (most connected - your core abstractions)
1. `messages()` - 66 edges
2. `react` - 52 edges
3. `next` - 52 edges
4. `database()` - 50 edges
5. `ownerMessages()` - 44 edges
6. `Locale` - 32 edges
7. `serverEnv()` - 32 edges
8. `Glossary` - 31 edges
9. `Requirements` - 29 edges
10. `cityNote` - 28 edges

## Surprising Connections (you probably didn't know these)
- `7. AI caption label` --references--> `captionSource()`  [INFERRED]
  openspec/changes/publish-safeguards/tasks.md → apps/web/lib/caption.ts
- `One city per deployment` --references--> `resolveCity()`  [INFERRED]
  docs/architecture.md → packages/core/src/city.ts
- `A language` --references--> `intlLocale()`  [INFERRED]
  docs/development.md → apps/web/lib/i18n/index.ts
- `4. Viewer: the Report dialog` --references--> `privateNoStore()`  [INFERRED]
  openspec/changes/add-city-note-reports/tasks.md → apps/web/lib/cache-headers.ts
- `Impact` --references--> `hiddenWhenPinned()`  [INFERRED]
  openspec/changes/pinned-photos-above-all-markers/proposal.md → apps/web/lib/map-style.ts

## Import Cycles
- None detected.

## Communities (249 total, 36 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.22
Nodes (9): city-note-analysis Specification, Purpose, Requirement: Caption, Requirement: Closed, versioned Taxonomy, Requirement: Severity and Ridiculousness, Requirements, Scenario: Bilingual output, Scenario: Dangerous but dull (+1 more)

### Community 1 - "ADR 0002 PostGIS Postgres as single system of record"
Cohesion: 0.27
Nodes (9): Redis with AOF and noeviction, ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, Daily L2 cap Redis counter, coalesce(override, generated) public reads (+1 more)

### Community 2 - "Glossary"
Cohesion: 0.09
Nodes (35): Rediculous Athens, Nullable Override columns on city_note, L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0009 Moderated anonymous feedback board, Feedback board, Cloudflare Turnstile server-side check, voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Viewers can hide a City Note with one Report (+27 more)

### Community 3 - "Requirements"
Cohesion: 0.10
Nodes (20): Requirement: Authentication relies on maintained components, Requirement: Backups, Requirement: Health checks, Requirement: Local environment files stay out of images, Requirement: Local pages load once, Requirement: Object storage for photos, Requirement: Originals are private, variants are public, Requirement: Owner sessions can be revoked (+12 more)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, better-auth@1.7.29, bullmq@6.7.10, @city-notes/core@workspace:*, hono@4.13.23, idb@8.0.4, ioredis@^6.1.0, lucide-react@^1.92.0 (+16 more)

### Community 5 - "schema.ts"
Cohesion: 0.07
Nodes (29): { db, pool }, ids, stamp, ADR-0004, categoryName, cityNoteStatus, deployment, judgementConfidence (+21 more)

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
Cohesion: 0.12
Nodes (25): CityMap(), CityMapProps, keepOutRects(), lngLatOf(), Ranked, readShowPhotos(), unique(), PinnedPhotoItem (+17 more)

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
Cohesion: 0.09
Nodes (22): browse-map-and-list Specification, Purpose, Requirement: Alternative orderings, Requirement: Empty wall states, Requirement: Light and dark basemap, Requirement: Performance on phones, Requirement: Pinned Photos keep the map smooth, Requirement: Place filters (+14 more)

### Community 24 - "environment"
Cohesion: 0.07
Nodes (37): ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, CITY, CLOUDFLARE_PURGE_TOKEN, CLOUDFLARE_ZONE_ID, DATABASE_URL, GEOCODER_URL, GEOCODER_USER_AGENT (+29 more)

### Community 25 - "pinned-photos.ts"
Cohesion: 0.10
Nodes (28): Anchor, ANCHORS, ANGLE_MAX, ANGLE_MIN, angleFor(), Candidate, COVER_SHARE, GAP (+20 more)

### Community 26 - "ref_node_path"
Cohesion: 0.13
Nodes (20): screens, ids, screens, seeder, city, env, only, OUT (+12 more)

### Community 27 - "convert-places.ts"
Cohesion: 0.13
Nodes (26): boundaries(), Client, convertPlaces(), Download, Feature, feature(), load(), main() (+18 more)

### Community 28 - "Requirements"
Cohesion: 0.06
Nodes (35): feedback-board Specification, Purpose, Requirement: A Suggestion's status has one place, Requirement: Moderation before publication, Requirement: Moderation survives long words, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits (+27 more)

### Community 29 - "devDependencies"
Cohesion: 0.08
Nodes (34): devDependencies, @axe-core/playwright@4.14.1, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, jsdom@31.0.1, @playwright/test@1.65.2 (+26 more)

### Community 30 - "reports.ts"
Cohesion: 0.08
Nodes (30): D1. A `city_note_report` table; Hidden stays the only visibility flag, D2. Submitting a Report is one transaction after the network checks, D3. Rule constants, D5. The Report dialog in the details, D7. Tests (1 new; unit 39 → 40), D8. New ADR 0032, amending ADR 0009, Decisions, Design (+22 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.09
Nodes (32): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), PinMap(), PinMapProps, PlaceSearch() (+24 more)

### Community 32 - "with"
Cohesion: 0.14
Nodes (14): with, build-args, cache-from, cache-to, context, labels, node-version, password (+6 more)

### Community 33 - "run.ts"
Cohesion: 0.09
Nodes (32): costOf(), JudgementResult, createBudget(), estimateUsd(), isJev(), JEV_USD_PER_CALL, Plan, priceOf() (+24 more)

### Community 34 - "blur-photo.ts"
Cohesion: 0.08
Nodes (29): D2. Blur is pixelation burned into the original, in the web server action, 4. Blur, BLUR_BLOCKS, BLUR_GROW, BLUR_MAX_RECTS, BLUR_MIN_SIDE, blurImages(), blurPhoto() (+21 more)

### Community 35 - "Requirements"
Cohesion: 0.06
Nodes (30): Purpose, Requirement: An unsaved capture is not lost, Requirement: Current page is marked, Requirement: Header on every page, Requirement: Public pages show the same menu to everyone, Requirement: Sign out, Requirement: The menu holds what is not central, Requirement: The offline page speaks to everyone (+22 more)

### Community 36 - "Design propose"
Cohesion: 0.07
Nodes (27): 1. Measured findings first, 2. The screenshot set to read, 3. What to look for (`seen` findings), 4. Check against specs and ADRs, 5. Severity, 6. Report format, 7. Findings as comments, Flaw checklist (+19 more)

### Community 37 - "detail-frame.tsx"
Cohesion: 0.17
Nodes (18): BrowseLayout(), ADR-0023, DetailSlot(), Frame, FrameContext, noteIdIn(), PanelTarget, TargetContext (+10 more)

### Community 38 - "Operations"
Cohesion: 0.10
Nodes (20): Authentication dependencies, Capture rules, Deploy, Disaster recovery, Evaluating the Analysis on production data, Losing the app server, Losing the Coolify server, Operations (+12 more)

### Community 39 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, gen:icons, gen:tokens, lint, review:capture, start (+2 more)

### Community 40 - "Tasks"
Cohesion: 0.06
Nodes (30): Context, D1. L2 answers faces and plates; settle holds on either layer, D3. A Caption rule against claims of fact, D5. Operator details in the City Entry, D6. The privacy-and-contact page, D7. The AI caption label, D8. Tests (1 new; unit 41 → 42, or 43 with `add-city-note-reports`), D9. ADR (+22 more)

### Community 41 - "run-sample.ts"
Cohesion: 0.06
Nodes (23): env, publicSeeder(), seeder, anthropic, BASE, city, { db, pool }, deps (+15 more)

### Community 42 - "design-diff.mjs"
Cohesion: 0.11
Nodes (25): after, args, before, changed, compare(), describe(), doc, file (+17 more)

### Community 43 - "Development"
Cohesion: 0.09
Nodes (23): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A city, A language, A second stack, Add a city or a language (+15 more)

### Community 44 - "architecture.md"
Cohesion: 0.09
Nodes (16): Landing page copy, ADR 0004 Append-only Triage and Judgement with Override columns, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, Local development is one Compose stack with one env file; production stays per app on Coolify, Four place levels, from official boundaries where they exist, Street addresses from public Nominatim, outside Analysis, Every page carries the locale in its path, the Owner's included (+8 more)

### Community 45 - "review/[id]/page.tsx"
Cohesion: 0.09
Nodes (38): CapturePage(), generateMetadata(), GuardedCapture(), Props, generateMetadata(), Dashboard(), generateMetadata(), OwnerPage() (+30 more)

### Community 46 - "Requirements"
Cohesion: 0.13
Nodes (15): Requirement: Details read like a post, Requirement: Footer links keep their own row, Requirement: Icon-only controls are named, Requirement: Photos start high on phones, Requirement: The address uses the width, Requirement: The mini-map is not a control, Requirement: The plate's inset line is clean, Requirements (+7 more)

### Community 47 - "places-seed.ts"
Cohesion: 0.11
Nodes (19): answer, fake(), PIRAEUS, revalidated, DEFAULT_CITIES_DIR, featureSchema, LEVELS, load() (+11 more)

### Community 48 - "jev.ts"
Cohesion: 0.08
Nodes (29): ADR-0005, ADR-0006, sleep(), TriageOutcome, Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty() (+21 more)

### Community 49 - "owner.int.test.ts"
Cohesion: 0.17
Nodes (10): actions, Module, OWNER, ownerPages, ownerRoutes, pages, PUBLIC_ROUTES, request (+2 more)

### Community 50 - "src/city.ts"
Cohesion: 0.10
Nodes (24): CATALOGUE_LANGUAGES, OWNER_CATALOGUE_LANGUAGES, city, nextConfig, CityConfig, cityEntrySchema, code, Language (+16 more)

### Community 51 - "Requirements"
Cohesion: 0.05
Nodes (37): owner-dashboard Specification, Purpose, Requirement: Back to the queue is a control, Requirement: City Note statistics, Requirement: Dashboard labels stay whole, Requirement: Dashboard stays private, Requirement: Feedback statistics, Requirement: Links to Owner pages (+29 more)

### Community 52 - "Requirements"
Cohesion: 0.08
Nodes (25): city-configuration Specification, Purpose, Requirement: A deployment serves one selected city, Requirement: Database belongs to one city, Requirement: Invalid configuration is refused, Requirement: Missing generated text falls back, Requirement: One configuration file describes the cities, Requirement: Places come from the City Entry (+17 more)

### Community 53 - "main.ts"
Cohesion: 0.12
Nodes (15): anthropic, city, { db, pool }, env, geocodeQueue, geocodeWorker, health, queue (+7 more)

### Community 54 - "locales.ts"
Cohesion: 0.07
Nodes (34): metadata, viewport, Offline(), generateMetadata(), PublicLayout(), viewport, NotFound(), LocaleItems() (+26 more)

### Community 55 - "queries.ts"
Cohesion: 0.10
Nodes (29): ids(), detailColumns, filterConditions(), getPublicCityNote(), listWall(), MAP_MAX_POINTS, MapFeature, MapFeed (+21 more)

### Community 56 - "seed.ts"
Cohesion: 0.10
Nodes (35): seedNote(), ADR-0033, VariantAccess, variantKeyFor(), defaultText(), FILLER, localised(), reviewSeeder() (+27 more)

### Community 57 - "anthropic.ts"
Cohesion: 0.11
Nodes (24): classifyAnthropicError(), createHaikuTriage(), createSonnetJudge(), Effort, PRICES, SELF_REPORTED, askedFor(), buildL1FallbackPrompt() (+16 more)

### Community 58 - "Requirements"
Cohesion: 0.08
Nodes (24): place-search Specification, Purpose, Requirement: A coordinate pair is never sent to the search service, Requirement: Place search on every pin map, Requirement: Saving never depends on the search, Requirement: Search data is credited, Requirement: Search requests stay within fair use, Requirement: Suggestions in the Site Language where possible (+16 more)

### Community 59 - "Requirements"
Cohesion: 0.06
Nodes (32): city-note-places Specification, Purpose, Requirement: Address follows the Location, Requirement: Data sources are credited, Requirement: Every City Note gets a street address lookup, Requirement: Four place levels, Requirement: Lookup failures never block a City Note, Requirement: Places are not guessed (+24 more)

### Community 60 - "capture-screen.tsx"
Cohesion: 0.10
Nodes (35): CaptureScreen(), LocState, NO_COORDINATES, Photo, PinMap, CapturedAtDraft, CapturedAtField(), useHoldUnsavedCapture() (+27 more)

### Community 61 - "createDb"
Cohesion: 0.26
Nodes (7): signInAsOwner(), TINY_JPEG, OWNER, OWNER_STATE, forgetAttempts(), envExample, @playwright/test

### Community 62 - "score.ts"
Cohesion: 0.16
Nodes (19): delta(), pct(), renderReport(), scoreTables(), summarise(), usd(), AttrAnswers, AttributeScore (+11 more)

### Community 64 - "src/feedback.ts"
Cohesion: 0.10
Nodes (25): ADR-0009, approveSuggestion(), approved(), deps(), freshIp(), vote(), ModerationItem, ModerationResult (+17 more)

### Community 65 - "CLAUDE.md project instructions"
Cohesion: 0.11
Nodes (19): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, pnpm workspace (apps/web, apps/worker, packages/core), OpenSpec change redefine-project-foundation, CF-Connecting-IP header, Cloudflare Tunnel (+11 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "Requirements"
Cohesion: 0.06
Nodes (31): analysis-evaluation Specification, Purpose, Requirement: Category and Attribute report, Requirement: Checked Cases give accuracy, Requirement: Comparison with an earlier run, Requirement: Evaluation data stays local, Requirement: Evaluation Run uses the Analysis models, Requirement: Evaluation Set from City Notes (+23 more)

### Community 70 - "database"
Cohesion: 0.28
Nodes (12): GET(), GET(), Browse(), Home(), publicShortLived(), cachedMapFeed(), cachedPlaceOptions(), cachedWallCount() (+4 more)

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "note-detail.tsx"
Cohesion: 0.09
Nodes (45): Detail(), InterceptedNote(), Props, Detail(), generateMetadata(), NotePage(), Props, googleMapsUrl() (+37 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.11
Nodes (18): OWNER_PAGE_PATH, serwist, START_PATH, WorkerGlobalScope, CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CacheRule (+10 more)

### Community 75 - "lib/feedback.ts"
Cohesion: 0.16
Nodes (24): POST(), STATUS, GET(), POST(), POST(), STATUS, ADR-0032, ADR-0033 (+16 more)

### Community 77 - "ADDED Requirements"
Cohesion: 0.07
Nodes (29): ADDED Requirements, Purpose, Requirement: Daily cap on hiding by Report, Requirement: One Report hides the City Note, Requirement: Owner decides on a reported City Note, Requirement: Owner Reports page, Requirement: Report a City Note, Requirement: Report rate limit (+21 more)

### Community 78 - "queues-entrypoint.sh"
Cohesion: 0.67
Nodes (3): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script

### Community 79 - "queues-entrypoint.test.ts"
Cohesion: 0.14
Nodes (6): script, valid, CAPS, counts, rows, total

### Community 80 - "Requirement: Owner account is provisioned by an operator"
Cohesion: 0.50
Nodes (4): Requirement: Owner account is provisioned by an operator, Scenario: First setup, Scenario: Run again, Scenario: Weak password

### Community 81 - "pipeline.int.test.ts"
Cohesion: 0.07
Nodes (51): Analysis stages, triageWithFallback(), classifyHttp(), call(), JudgeModel, ModelError, TriageModel, cityNote (+43 more)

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

### Community 87 - "Tasks"
Cohesion: 0.20
Nodes (10): hiddenWhenPinned(), pointLayer(), Context, D1: Drop the dot hiding entirely, 1. Preparation, 2. Markers as an unchanged base layer, 3. Photos toggle, 4. Docs and closing checks (+2 more)

### Community 88 - "eval-export.ts"
Cohesion: 0.12
Nodes (19): cases, { db, pool }, envPath, have, incoming, labelsPath, merged, setDir (+11 more)

### Community 89 - "queues.ts"
Cohesion: 0.10
Nodes (22): ADR-0003, createGeocodeWorker(), GEOCODE_LIMITER, GeocodingDeps, RATE_LIMIT_PAUSE_MS, runGeocode(), SWEEP_LOOKUP_LIMIT, SWEEP_RETRY_AFTER_MS (+14 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "MODIFIED Requirements"
Cohesion: 0.09
Nodes (21): ADDED Requirements, MODIFIED Requirements, Requirement: Pinned Photos can be turned off, Requirement: Pinned Photos keep the map smooth, Requirement: Pinned Photos on the map, Requirement: The map key, Requirement: The map stays uncrowded, Scenario: A lone marker becomes a photo (+13 more)

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "database"
Cohesion: 0.17
Nodes (29): done(), keepHidden(), restore(), ADR-0032, back(), blur(), changePhoto(), field() (+21 more)

### Community 94 - "city-notes"
Cohesion: 0.33
Nodes (6): city-notes, Deployment, Documentation, Quickstart, Repository layout, Services

### Community 95 - "Requirement: Local stack has an Owner account"
Cohesion: 0.67
Nodes (3): Requirement: Local stack has an Owner account, Scenario: First start, Scenario: Restart

### Community 97 - "site-header.tsx"
Cohesion: 0.11
Nodes (29): OfflineLayout(), OwnerLayout(), ADR-0017, viewport, CurrentPath, isCurrent(), useCurrentPath(), authClient (+21 more)

### Community 98 - "src/env.ts"
Cohesion: 0.15
Nodes (12): cityIds(), known(), CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, ADR-0033 (+4 more)

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Requirement: Sign-in is rate-limited"
Cohesion: 0.67
Nodes (3): Requirement: Sign-in is rate-limited, Scenario: Brute force is throttled, Scenario: Other clients are unaffected

### Community 101 - "ref_drizzle_orm"
Cohesion: 0.10
Nodes (22): publicNote, City, Db, isInArea(), newRunId(), retryAnalysis(), AnalysisQueue, enqueueStage() (+14 more)

### Community 102 - "capture-screen.test.tsx"
Cohesion: 0.13
Nodes (11): field(), GeoResult, prefill(), renderScreen(), saveButton(), saved(), type(), readCapturedAt() (+3 more)

### Community 103 - "lib/owner.ts"
Cohesion: 0.22
Nodes (14): body, PATCH(), POST(), GET(), hasSession(), isOwner(), ownerGuard(), UnauthorizedError (+6 more)

### Community 104 - "icon-button.tsx"
Cohesion: 0.17
Nodes (15): useDetailFrame(), DetailControl(), MapKey(), MapPhotosToggle(), MiniMap, NoteMiniMap(), Props, BackLink() (+7 more)

### Community 105 - "geocoder.ts"
Cohesion: 0.12
Nodes (18): Address, answerSchema, createGeocoder(), ask(), GeocodeAnswer, Geocoder, GeocoderError, GeocoderRateLimitError (+10 more)

### Community 106 - "messages"
Cohesion: 0.06
Nodes (44): generateMetadata(), Board(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), Props, generateMetadata() (+36 more)

### Community 107 - "serverEnv"
Cohesion: 0.14
Nodes (19): GET(), GET(), handleAuth(), ownerAuth(), imagePrefix(), purgeNow(), sleep(), ADR-0033 (+11 more)

### Community 109 - "review/[id]/page.tsx"
Cohesion: 0.08
Nodes (38): FeedbackModerationPage(), Moderation(), Props, BlurEditor(), BlurText, clamp(), normalise(), Rect (+30 more)

### Community 110 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, eslint@^9, @testcontainers/postgresql@12.2.2, tsx@^4.23.15, @types/node@^22, typescript@^5, vitest@^5.1.2, eslint (+4 more)

### Community 111 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, eval:export, eval:run, format, format:check, lint (+7 more)

### Community 112 - "Deployment guide"
Cohesion: 0.22
Nodes (9): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. GitHub, 5. Deploy a change, 6. First-time checks (_check on go-live_), Deployment guide, How it fits together (+1 more)

### Community 113 - "revalidate/route.ts"
Cohesion: 0.43
Nodes (5): app, POST(), call(), revalidateTag, parseRevalidateTags()

### Community 114 - "package.json"
Cohesion: 0.18
Nodes (10): prettier@^3.10.1, testcontainers@12.2.2, engines, node, name, packageManager, private, type (+2 more)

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

### Community 131 - "details.spec.ts"
Cohesion: 0.10
Nodes (15): far, ids, near, openHome(), point(), seeder, openMap(), CENTRE (+7 more)

### Community 132 - "Requirement: Which caption is shown"
Cohesion: 0.50
Nodes (4): Requirement: Which caption is shown, Scenario: No Remark, Scenario: Override in one language, Scenario: Owner wrote a Remark

### Community 133 - "filters.ts"
Cohesion: 0.18
Nodes (16): EMPTY_FILTERS, Filters, first(), oneOf(), ParamSource, parseFilters(), PlaceLevel, rawQ() (+8 more)

### Community 134 - "Requirement: L3 agreement check"
Cohesion: 0.10
Nodes (20): ADDED Requirements, MODIFIED Requirements, Requirement: Blur part of a photo, Requirement: Caption guardrails, Requirement: L2 detailed judgement, Requirement: L3 agreement check, Scenario: A language is missing, Scenario: A plate is legible (+12 more)

### Community 135 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.23
Nodes (12): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Attributes v1 (9 yes/no/unsure) (+4 more)

### Community 136 - "Requirement: One-command local stack"
Cohesion: 0.67
Nodes (3): Requirement: One-command local stack, Scenario: Data survives a restart, Scenario: First start from a fresh clone

### Community 137 - "@city-notes/core"
Cohesion: 0.29
Nodes (7): Build output, City data, @city-notes/core, Database, Exports, Layout, Tests

### Community 139 - "Requirement: Change photo"
Cohesion: 0.50
Nodes (4): Requirement: Change photo, Scenario: Cap reached, Scenario: Invalid file, Scenario: Replace and reanalyse

### Community 140 - "ADDED Requirements"
Cohesion: 0.10
Nodes (19): ADDED Requirements, Purpose, Requirement: AI captions are labelled, Requirement: Footer links to the page, Requirement: Operator details come from the City Entry, Requirement: Privacy-and-contact page, Requirement: The feedback board shows how to object, Requirement: The page explains safeguards and rights (+11 more)

### Community 141 - "Requirement: Links to Owner pages"
Cohesion: 0.20
Nodes (9): MODIFIED Requirements, Requirement: Feedback statistics, Requirement: Links to Owner pages, Scenario: Capture is prominent, Scenario: Open Reports, Scenario: Open the capture screen, Scenario: Pending suggestions, Scenario: Work is waiting (+1 more)

### Community 142 - "@city-notes/worker"
Cohesion: 0.33
Nodes (6): Address lookups, @city-notes/worker, Commands, Configuration, Dependencies, Health check

### Community 143 - "suggestion-card.test.tsx"
Cohesion: 0.29
Nodes (5): @testing-library/jest-dom@^8.0.0, @testing-library/react@16.3.3, BoardItem, @testing-library/jest-dom, @testing-library/react

### Community 144 - "Requirement: Text search"
Cohesion: 0.40
Nodes (5): Requirement: Text search, Scenario: Accent-insensitive Greek search, Scenario: English search with filters, Scenario: Street in Greek without accents, Scenario: Street in Latin letters

### Community 145 - "Requirement: Interactive map"
Cohesion: 0.50
Nodes (4): Requirement: Interactive map, Scenario: Attribution shown, Scenario: Clusters split on zoom, Scenario: Opening view

### Community 146 - "owner-account.ts"
Cohesion: 0.10
Nodes (29): input, alive(), auth(), first, signIn(), OwnerAccountError, OwnerAccountResult, setOwnerAccount() (+21 more)

### Community 147 - "Requirement: Photo wall"
Cohesion: 0.33
Nodes (6): Requirement: Photo wall, Scenario: Endless scroll, Scenario: Legendary first, Scenario: No Neighbourhood, Scenario: Photo only, Scenario: Photo stays clear

### Community 149 - "Requirement: Pinned Photos on the map"
Cohesion: 0.50
Nodes (4): Requirement: Pinned Photos on the map, Scenario: A lone marker becomes a photo, Scenario: Photo cannot load, Scenario: The most ridiculous first

### Community 150 - "i18n/index.ts"
Cohesion: 0.24
Nodes (13): siteCopy(), SiteCopy, ADR-0033, built, CATALOGUES, el(), en(), Messages (+5 more)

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

### Community 162 - "Architecture"
Cohesion: 0.22
Nodes (9): Architecture, Browsing and images, Configuration and startup, Feedback board, One city per deployment, Owner authentication, Packages, Reports (+1 more)

### Community 163 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

### Community 165 - "Requirement: The name plate is a Greek street sign"
Cohesion: 0.50
Nodes (4): Requirement: The name plate is a Greek street sign, Scenario: English header, Scenario: Greek header, Scenario: Tilt stays inside the header

### Community 166 - "on"
Cohesion: 0.40
Nodes (5): on, pull_request, push, paths-ignore, branches

### Community 167 - "0026-subtle-control-surfaces-on-a-brown-ground.md"
Cohesion: 0.24
Nodes (5): The public pages use the instant-print look on a pale palette, Controls have subtle surfaces, and the ground is brown, Sign elements look like Greek road signs, in muted colours, The header is one quiet row; the name plate is the only sign, Wide headers drop the view icons, the plate's line is one SVG path, the board is not printed

### Community 168 - "prepare.ts"
Cohesion: 0.13
Nodes (17): globalSetup(), globalSetup(), CityError, appliedCount(), MIGRATION_LOCK_KEY, MigrationSteps, runMigrations(), check() (+9 more)

### Community 169 - "Requirement: Details panel on wide screens"
Cohesion: 0.40
Nodes (5): Requirement: Details panel on wide screens, Scenario: Another City Note, Scenario: Filters while open, Scenario: From the wall, Scenario: Map moves while open

### Community 170 - "src/location.ts"
Cohesion: 0.12
Nodes (17): AreaName, GeocodeResult, transliteratorFor(), Database, hasAreas(), lookups, moveLocation(), namedArea() (+9 more)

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

### Community 175 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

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

### Community 182 - "Requirement: Tags explain themselves"
Cohesion: 0.40
Nodes (5): Requirement: Tags explain themselves, Scenario: Attribute chip, Scenario: Category badge, Scenario: Hovering a fact tag, Scenario: Tags stay out of the tab order

### Community 183 - "Requirement: Captured at for chosen photos"
Cohesion: 0.40
Nodes (5): Requirement: Captured at for chosen photos, Scenario: Future date, Scenario: Owner corrects the date, Scenario: Photo records no time, Scenario: Prefilled from the photo

### Community 184 - "Requirement: Manual coordinates for chosen photos"
Cohesion: 0.33
Nodes (6): Requirement: Manual coordinates for chosen photos, Scenario: Invalid or missing value, Scenario: Pasted pair, Scenario: Pin placed instead, Scenario: Searched and pinned, Scenario: Typed coordinates

### Community 185 - "eval-run.ts"
Cohesion: 0.12
Nodes (15): anthropic, city, env, l1High, l2, labels, labelsPath, maxUsd (+7 more)

### Community 186 - "Requirement: The map key"
Cohesion: 0.67
Nodes (3): Requirement: The map key, Scenario: Key control is named, Scenario: Map on a phone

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

### Community 214 - "Requirement: Every public page matches"
Cohesion: 0.67
Nodes (3): Requirement: Every public page matches, Scenario: Dark theme, Scenario: Feedback board

### Community 224 - "captured-at.ts"
Cohesion: 0.23
Nodes (12): CapturedAtCheck, CapturedAtPrefill, exifToWall(), formats, instantToWall(), offsetMs(), readExifWall(), wallAsUtc() (+4 more)

### Community 225 - "Requirement: Originals are private, variants are public"
Cohesion: 0.18
Nodes (10): ADDED Requirements, MODIFIED Requirements, Requirement: Originals are private, variants are public, Requirement: Withdrawn photos leave the edge, Scenario: Hidden City Note's photo, Scenario: Old URL after a blur, Scenario: Original is not publicly reachable, Scenario: Owner reviews a held City Note (+2 more)

### Community 226 - "Proposal"
Cohesion: 0.22
Nodes (8): Capabilities, Impact, Modified Capabilities, New Capabilities, Open questions, Proposal, What Changes, Why

### Community 227 - "gen-utopia.mjs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 228 - "publish-image.yml"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, env, REGISTRY, jobs, name, permissions (+2 more)

### Community 229 - "owner-review.ts"
Cohesion: 0.14
Nodes (17): ActionResult, blankToNull(), localisedOverride(), LOW_FAMILY_CONFIDENCE, NO_GENERATED, NO_TRIAGE, optionalEnum(), optionalText() (+9 more)

### Community 230 - "filter-dialog.tsx"
Cohesion: 0.23
Nodes (12): Check(), FilterDialog(), Props, byParent(), PlaceFilter(), Checkbox(), ADR-0010, activeFilterCount() (+4 more)

### Community 231 - "review.spec.ts"
Cohesion: 0.15
Nodes (12): { db, pool }, env, geocodeQueue, queue, redis, seeded, storage, sourcePhotos() (+4 more)

### Community 232 - "Requirement: Footer links keep their own row"
Cohesion: 0.33
Nodes (5): MODIFIED Requirements, Requirement: Footer links keep their own row, Scenario: Greek footer at 1440 px, Scenario: Smallest phone, Spec Delta

### Community 233 - "The `athens` city"
Cohesion: 0.67
Nodes (3): Place data and licences, Place names in capitals, The `athens` city

### Community 234 - "mini-map.tsx"
Cohesion: 0.20
Nodes (10): MapLogo(), MiniMap(), Props, subscribe(), usePrefersDark(), ORIGIN_COLORS, maplibre-gl@6.20.0, react-map-gl@8.1.3 (+2 more)

### Community 235 - "adapters.test.ts"
Cohesion: 0.16
Nodes (9): jpeg(), city, env, outDir, root, FIX, jev(), createAnthropicClient() (+1 more)

### Community 236 - "Design"
Cohesion: 0.17
Nodes (11): As built, D2: Covered dots become a preference, not a limit, D3: The toggle is a Radix Toggle around `IconButton`, D4: State lives in `CityMap`, persisted in `localStorage`, D5: Copy, Decisions, Design, Goals / Non-Goals (+3 more)

### Community 237 - "x-common-env"
Cohesion: 0.18
Nodes (11): x-common-env, CITY, DATABASE_URL, REDIS_URL, REVALIDATE_SECRET, S3_ACCESS_KEY_ID, S3_BUCKET_PHOTOS, S3_ENDPOINT (+3 more)

### Community 238 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.22
Nodes (8): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), A read-only queue dashboard behind basic auth, Authentication is delegated to maintained components, Status

### Community 239 - "feedback/actions.ts"
Cohesion: 0.39
Nodes (7): approve(), done(), merge(), reject(), saveRoadmap(), mergeSuggestion(), setRoadmap()

### Community 240 - "promote"
Cohesion: 0.22
Nodes (9): CF_ACCESS_CLIENT_ID, CF_ACCESS_CLIENT_SECRET, COOLIFY_DEPLOY_URLS, COOLIFY_TOKEN, promote, env, if, name (+1 more)

### Community 241 - "browse-view.tsx"
Cohesion: 0.43
Nodes (7): BrowseView(), BrowseViewProps, CityMap, Wall(), serializeFilters(), toQueryString(), WallPage

### Community 242 - "ref_ioredis"
Cohesion: 0.39
Nodes (4): startHealthServer(), checkHealth(), HealthReport, withTimeout()

### Community 243 - "build"
Cohesion: 0.25
Nodes (8): name, needs, runs-on, strategy, build, include, fail-fast, matrix

### Community 244 - "steps"
Cohesion: 0.39
Nodes (8): steps, steps, steps, id, if, name, run, uses

### Community 245 - "Tasks"
Cohesion: 0.25
Nodes (7): 1. Terms and decision, 2. Data model, 4. Viewer: the Report dialog, 6. Docs, 7. Closing checks, Tasks, Workflow follow-up

### Community 246 - "compose.test.ts"
Cohesion: 0.25
Nodes (5): workerEnvSchema, apps, compose, composeText, root

### Community 247 - "matrix"
Cohesion: 0.33
Nodes (6): matrix, if, name, outputs, runs-on, include

## Knowledge Gaps
- **58 isolated node(s):** `ADR-0033`, `ADR-0033`, `ADR-0033`, `ADR-0030`, `ADR-0033` (+53 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1525 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `compose.yaml`, `postgres`, `web`, `worker`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `ADR-0033`, `ADR-0033`, `ADR-0033` to the rest of the system?**
  _58 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Glossary` be split into smaller, more focused modules?**
  _Cohesion score 0.09358974358974359 - nodes in this community are weakly interconnected._
- **Why does `Requirements` connect `Requirements` to `Requirement: Tilt looks hand-pinned and stays put`, `Requirement: Which caption is shown`, `Requirement: The map key`, `Requirement: Details panel on wide screens`, `Requirement: Details are addressable`, `Requirement: Text search`, `Requirement: Interactive map`, `Requirement: Details modal on phones`, `Requirement: Photo wall`, `Requirement: Pinned Photos on the map`, `Requirement: The map stays uncrowded`, `Requirement: City Note detail page`, `Requirement: Filters`, `Requirement: Public visibility rule`, `Requirement: Wall and map together`, `Requirement: Pinned Photo interaction`, `Requirement: Pinned Photos on clusters`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `browse-map-and-list Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._