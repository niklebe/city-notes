# Graph Report - city-notes  (2026-12-02)

## Corpus Check
- 253 files · ~94,054 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .css 11, (none) 8, .geojson 2)

## Summary
- 1694 nodes · 3577 edges · 98 communities (87 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 66 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `d1e32cb7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- Local Dev Services
- Lint And Build Tooling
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
- Requirement: Captured at for chosen photos
- queries.ts
- feedback.spec.ts
- capture-screen.tsx
- Requirements
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- manual-location.tsx
- Postgres with PostGIS, pg_trgm, unaccent
- run-sample.ts
- CaptureScreen
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- captured-at.ts
- ADR 0003 Postgres status is truth; staged disposable jobs
- Operations
- scripts
- layout.tsx
- ADR 0007 Photos in private Hetzner bucket served through web app
- pipeline.int.test.ts
- Development
- architecture.md
- pipeline.int.test.ts
- context.ts
- schema.ts
- jev.ts
- taxonomy.ts
- sign-in/actions.ts
- review.spec.ts
- anthropic.ts
- image.ts
- adapters.test.ts
- cache-headers.ts
- messages
- capture-screen.test.tsx
- settle.ts
- types.ts
- migrate.int.test.ts
- sw.ts
- owner-review.ts
- upload.ts
- owner.ts
- places-seed.ts
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- (owner)/layout.tsx
- sign-in/actions.ts
- notes/[id]/page.tsx
- filters.ts
- cache-headers.ts
- database
- Design
- i18n/index.ts
- lib/feedback.ts
- ref_node_fs
- feedback.int.test.ts
- vote-button.tsx
- map.spec.ts
- publicSeeder
- ~offline/page.tsx
- Architecture
- Proposal
- Proposal
- downscale.ts
- Tasks
- Tasks
- @ra/web
- Design
- @ra/core
- Rediculous Athens
- @ra/worker
- exifr-lite.d.ts
- vitest@^5.1.2

## God Nodes (most connected - your core abstractions)
1. `database()` - 37 edges
2. `messages()` - 31 edges
3. `Glossary` - 31 edges
4. `next` - 30 edges
5. `serverEnv()` - 29 edges
6. `react` - 22 edges
7. `CLAUDE.md project instructions` - 22 edges
8. `cityNote` - 21 edges
9. `Requirements` - 21 edges
10. `CaptureScreen()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Context` --references--> `serverEnv()`  [INFERRED]
  openspec/changes/add-developer-docs/design.md → apps/web/lib/env.ts
- `Context` --references--> `downscaleImage()`  [INFERRED]
  openspec/changes/add-gallery-upload-with-manual-location/design.md → apps/web/lib/capture/downscale.ts
- `Context` --references--> `isInAthensArea()`  [INFERRED]
  openspec/changes/add-gallery-upload-with-manual-location/design.md → packages/core/src/geo.ts
- `Analysis stages` --references--> `sweep()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/flow.ts
- `Context` --references--> `acceptUpload()`  [INFERRED]
  openspec/changes/add-gallery-upload-with-manual-location/design.md → packages/core/src/upload.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (98 total, 11 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+38 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.16
Nodes (24): Analysis, Attribute, Caption, Captured at, Category, City Note, Glossary, Hidden (+16 more)

### Community 3 - "Requirements"
Cohesion: 0.06
Nodes (32): platform-infrastructure Specification, Purpose, Requirement: Backups, Requirement: Cache policy, Requirement: Cloudflare in front of all public traffic, Requirement: Database migrations before release, Requirement: Health checks, Requirement: Object storage for photos (+24 more)

### Community 4 - "web/package.json"
Cohesion: 0.11
Nodes (19): dependencies, bullmq@6.7.10, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, next@16.4.6, pg@^8.23.1, @ra/core@workspace:* (+11 more)

### Community 5 - "Local Dev Services"
Cohesion: 0.05
Nodes (41): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY (+33 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "main.ts"
Cohesion: 0.06
Nodes (32): POST(), register(), probe(), startHealthServer(), anthropic, { db, pool }, env, health (+24 more)

### Community 8 - "Requirements"
Cohesion: 0.06
Nodes (31): city-note-capture Specification, Purpose, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual pin fallback, Requirement: Offline-safe outbox (+23 more)

### Community 9 - "Web TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "core/package.json"
Cohesion: 0.07
Nodes (35): dependencies, @anthropic-ai/sdk@1.16.0, @aws-sdk/client-s3@3.1183.0, bullmq@6.7.10, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1, sharp@^0.35.6 (+27 more)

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
Nodes (30): PinMap(), boundsOf(), Card, CityMap(), CityMapProps, PreviewCard(), MapLogo(), MiniMap() (+22 more)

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

### Community 24 - "Requirement: Captured at for chosen photos"
Cohesion: 0.07
Nodes (26): ADDED Requirements, MODIFIED Requirements, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Manual coordinates for chosen photos, Requirement: Manual pin fallback, Requirement: Out-of-area warning for manual coordinates, Requirement: Photo capture (+18 more)

### Community 25 - "queries.ts"
Cohesion: 0.11
Nodes (29): GET(), cachedPublicNote(), LIST_TAG, noteTag(), ids(), place(), Seed, square() (+21 more)

### Community 26 - "feedback.spec.ts"
Cohesion: 0.22
Nodes (10): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, storage, envExample, suggestion (+2 more)

### Community 27 - "capture-screen.tsx"
Cohesion: 0.11
Nodes (20): LocState, NO_COORDINATES, Photo, PIN_REASON, PinMap, CapturedAtDraft, CapturedAtField(), HINT (+12 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.07
Nodes (38): devDependencies, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2 (+30 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.15
Nodes (17): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+9 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.23
Nodes (14): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), Axis, Coordinate, formatCoordinate() (+6 more)

### Community 32 - "Postgres with PostGIS, pg_trgm, unaccent"
Cohesion: 0.27
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 33 - "run-sample.ts"
Cohesion: 0.11
Nodes (15): anthropic, BASE, { db, pool }, deps, dotenv, env, files, queue (+7 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.29
Nodes (14): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+6 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (8): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Status

### Community 36 - "captured-at.ts"
Cohesion: 0.30
Nodes (10): athensOffsetMs(), athensWallToIso(), checkCapturedAt(), exifToAthensWall(), instantToAthensWall(), readCapturedAt(), readExifWall(), FILE_DATE (+2 more)

### Community 37 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.33
Nodes (9): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core (+1 more)

### Community 38 - "Operations"
Cohesion: 0.17
Nodes (12): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. Verify (_check on go-live_), Deploy, Disaster recovery, Operations, Owner device tests (+4 more)

### Community 39 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, gen:icons, gen:tokens, lint, start, test:e2e (+1 more)

### Community 40 - "layout.tsx"
Cohesion: 0.25
Nodes (7): dynamic, dynamicParams, generateStaticParams, GET, revalidate, @serwist/turbopack@9.6.0, @serwist/turbopack

### Community 41 - "ADR 0007 Photos in private Hetzner bucket served through web app"
Cohesion: 0.31
Nodes (8): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket, Fixed WebP variants 320/800/1600 (EXIF stripped), District, Location, Neighbourhood

### Community 42 - "pipeline.int.test.ts"
Cohesion: 0.14
Nodes (17): JudgeModel, attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll() (+9 more)

### Community 43 - "Development"
Cohesion: 0.14
Nodes (14): 1. Install, 2. Start the local services, 3. Environment, 4. Migrate and seed the database, 5. Run web and worker, 6. Sign in as the Owner, Checks, Database scripts (+6 more)

### Community 45 - "pipeline.int.test.ts"
Cohesion: 0.15
Nodes (22): ADR-0003, createAnalysisWorker(), HANDLERS, LIVE_STATES, pendingStage(), runStage(), stageContext(), STUCK_AFTER_MS (+14 more)

### Community 46 - "context.ts"
Cohesion: 0.22
Nodes (11): neighbourhood, StageContext, judge(), l2CapKey(), nextUtcDay(), reserveL2Call(), L1_SKIP_MODEL, retryable() (+3 more)

### Community 47 - "schema.ts"
Cohesion: 0.10
Nodes (24): env, ADR-0004, createDb(), Db, categoryName, cityNote, cityNoteStatus, district (+16 more)

### Community 48 - "jev.ts"
Cohesion: 0.11
Nodes (18): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp() (+10 more)

### Community 49 - "taxonomy.ts"
Cohesion: 0.14
Nodes (20): ADR-0006, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, taxonomyText, CAPTION_MAX_CHARS, JOKE_MAX_CHARS, JudgeInput, ATTRIBUTE_IDS (+12 more)

### Community 50 - "sign-in/actions.ts"
Cohesion: 0.15
Nodes (18): hmac(), OWNER_SESSION_MAX_AGE_S, secretMatches(), SessionPayload, sha256(), signOwnerSession(), KEY, verifyOwnerSession() (+10 more)

### Community 51 - "review.spec.ts"
Cohesion: 0.15
Nodes (18): { db, pool }, env, queue, redis, seeded, seedNote(), storage, TriageModel (+10 more)

### Community 52 - "anthropic.ts"
Cohesion: 0.18
Nodes (9): createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), judgementOutputSchema, judgementRuleViolation(), triageOutputSchemaForLlm (+1 more)

### Community 53 - "image.ts"
Cohesion: 0.16
Nodes (16): retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised() (+8 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.16
Nodes (8): env, outDir, root, FIX, jev(), createAnthropicClient(), createHaikuTriage(), createJevTriage()

### Community 55 - "cache-headers.ts"
Cohesion: 0.16
Nodes (15): PublicLayout(), viewport, LocaleSwitch(), Props, Switch(), DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_S (+7 more)

### Community 56 - "messages"
Cohesion: 0.12
Nodes (27): FeedbackPage(), Form(), generateMetadata(), generateMetadata(), Browse(), Home(), SuggestionForm(), BrowseView() (+19 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.20
Nodes (11): chooseLocated(), choosePhoto(), field(), GeoResult, jpeg(), prefill(), renderScreen(), saveButton() (+3 more)

### Community 58 - "settle.ts"
Cohesion: 0.16
Nodes (18): Analysis stages, The path of a City Note, cacheTags(), PipelineConfig, PipelineDeps, setStatus(), StageResult, StatusValue (+10 more)

### Community 59 - "types.ts"
Cohesion: 0.15
Nodes (13): ADR-0005, sleep(), TriageOutcome, triageWithFallback(), JudgementOutput, JudgementResult, ModelErrorKind, ModelImage (+5 more)

### Community 60 - "migrate.int.test.ts"
Cohesion: 0.21
Nodes (7): globalSetup(), appliedCount(), CLI, TSX, MIGRATION_LOCK_KEY, runMigrations(), MIGRATIONS_DIR

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "owner-review.ts"
Cohesion: 0.06
Nodes (57): CapturePage(), GuardedCapture(), metadata, metadata, OwnerHome(), OwnerPage(), field(), hide() (+49 more)

### Community 64 - "upload.ts"
Cohesion: 0.09
Nodes (24): POST(), GET(), CACHE_IMMUTABLE, notFound(), serveVariant(), ADR-0007, variantKeyFor(), analysisQueue() (+16 more)

### Community 65 - "owner.ts"
Cohesion: 0.29
Nodes (8): body, PATCH(), isOwner(), isOwnerToken(), ownerGuard(), server-only@^0.0.1, OWNER_COOKIE, server-only

### Community 66 - "places-seed.ts"
Cohesion: 0.24
Nodes (9): main(), Collection, DEFAULT_SEED_DIR, Feature, load(), ordinalEn(), seedPlaces(), slugify() (+1 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.08
Nodes (35): Board(), boardHref(), cachedBoard(), one(), Props, SuggestionCard(), State, Turnstile (+27 more)

### Community 70 - "(owner)/layout.tsx"
Cohesion: 0.38
Nodes (4): metadata, RootLayout(), viewport, PwaProvider()

### Community 71 - "sign-in/actions.ts"
Cohesion: 0.23
Nodes (10): GET(), signIn(), SignInState, metadata, SignInPage(), SignInForm(), setOwnerCookie(), g (+2 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.19
Nodes (17): Detail(), generateMetadata(), NotePage(), Props, MiniMapLazy, categoryLabel(), imgSrcSet(), placeName() (+9 more)

### Community 73 - "filters.ts"
Cohesion: 0.13
Nodes (25): GET(), GET(), publicShortLived(), cachedMapFeed(), cachedWallPage(), activeFilterCount(), BBox, EMPTY_FILTERS (+17 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.23
Nodes (7): CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, nextConfig

### Community 75 - "database"
Cohesion: 0.22
Nodes (16): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), metadata, Moderation() (+8 more)

### Community 76 - "Design"
Cohesion: 0.18
Nodes (10): Context, D1. The photo carries its origin; each path has its own Location state, D2. Reuse the `manual-pin` source, D3. Two text fields plus the existing pin map, D4. Captured at: exifr for the prefill, Athens wall time for editing, Decisions, Design, Goals / Non-Goals (+2 more)

### Community 77 - "i18n/index.ts"
Cohesion: 0.52
Nodes (4): CATALOGUES, el, en, Messages

### Community 78 - "lib/feedback.ts"
Cohesion: 0.22
Nodes (17): POST(), STATUS, GET(), POST(), privateNoStore(), clientIp(), feedbackDeps(), readCookie() (+9 more)

### Community 79 - "ref_node_fs"
Cohesion: 0.22
Nodes (6): CONFIG, lines, space, type, violations, core

### Community 80 - "feedback.int.test.ts"
Cohesion: 0.29
Nodes (7): approved(), deps(), freshIp(), vote(), votesOf(), listModeration(), TurnstileVerifier

### Community 81 - "vote-button.tsx"
Cohesion: 0.39
Nodes (7): emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted

### Community 82 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 85 - "Architecture"
Cohesion: 0.25
Nodes (8): Architecture, Browsing and images, Caching, Configuration and startup, Feedback board, Owner authentication, Packages, Services

### Community 86 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 87 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 88 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 89 - "Tasks"
Cohesion: 0.29
Nodes (6): 1. Development guide, 2. Architecture, 3. Directory READMEs, 4. README and deployment, 5. Integration checks, Tasks

### Community 90 - "Tasks"
Cohesion: 0.29
Nodes (6): 1. Coordinate entry, 2. Captured at prefill, 3. Capture screen, 4. Docs, 5. Checks, Tasks

### Community 91 - "@ra/web"
Cohesion: 0.33
Nodes (6): Commands, Configuration, Dependencies, Layout, @ra/web, Routes

### Community 92 - "Design"
Cohesion: 0.33
Nodes (5): Context, Decisions, Design, Goals / Non-Goals, Risks / Trade-offs

### Community 93 - "@ra/core"
Cohesion: 0.33
Nodes (6): Build output, Database, Exports, Layout, @ra/core, Tests

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): Deployment, Documentation, Quickstart, Rediculous Athens, Repository layout, Services

### Community 95 - "@ra/worker"
Cohesion: 0.40
Nodes (5): Commands, Configuration, Dependencies, Health check, @ra/worker

## Knowledge Gaps
- **18 isolated node(s):** `ADR-0010`, `ADR-0007`, `ADR-0001`, `ADR-0007`, `../../tsconfig.base.json` (+13 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 634 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `cache-headers.ts` to `owner.ts`, `src/feedback.ts`, `web/package.json`, `(owner)/layout.tsx`, `main.ts`, `notes/[id]/page.tsx`, `sign-in/actions.ts`, `cache-headers.ts`, `database`, `lib/feedback.ts`, `messages`, `queries.ts`, `capture-screen.tsx`, `devDependencies`, `owner-review.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **What connects `ADR-0010`, `ADR-0007`, `ADR-0001` to the rest of the system?**
  _18 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `city-note-analysis Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Should `Local Dev Services` be split into smaller, more focused modules?**
  _Cohesion score 0.05110336817653891 - nodes in this community are weakly interconnected._