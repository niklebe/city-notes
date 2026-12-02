# Graph Report - city-notes-add-queue-dashboard  (2026-12-02)

## Corpus Check
- 252 files · ~93,590 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .css 11, (none) 9, .geojson 2)

## Summary
- 1703 nodes · 3591 edges · 102 communities (94 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `fb155345`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Requirements
- CLAUDE.md project instructions
- Glossary
- Requirements
- web/package.json
- s3-buckets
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
- owner-review.ts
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
- health.int.test.ts
- Development
- architecture.md
- pipeline.int.test.ts
- ADDED Requirements
- schema.ts
- jev.ts
- taxonomy.ts
- sign-in/actions.ts
- [lang]/feedback/page.tsx
- anthropic.ts
- image.ts
- adapters.test.ts
- cache-headers.ts
- filters.ts
- capture-screen.test.tsx
- settle.ts
- fallback.ts
- ref_vitest
- sw.ts
- review/[id]/page.tsx
- upload.ts
- serverEnv
- queues
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- (owner)/layout.tsx
- sign-in/actions.ts
- notes/[id]/page.tsx
- public-data.ts
- cache-headers.ts
- database
- Decisions
- i18n/index.ts
- lib/feedback.ts
- ref_node_fs
- [id]/actions.ts
- vote-button.tsx
- map.spec.ts
- [lang]/layout.tsx
- ~offline/page.tsx
- Architecture
- requireOwnerPage
- suggestion-form.tsx
- downscale.ts
- s3
- ADR 0009 Moderated anonymous feedback board
- @ra/web
- postgres
- @ra/core
- Rediculous Athens
- Proposal
- exifr-lite.d.ts
- captured-at-field.tsx
- services
- healthcheck
- redis
- Tasks

## God Nodes (most connected - your core abstractions)
1. `database()` - 37 edges
2. `messages()` - 31 edges
3. `Glossary` - 31 edges
4. `next` - 30 edges
5. `serverEnv()` - 28 edges
6. `react` - 22 edges
7. `CLAUDE.md project instructions` - 22 edges
8. `Requirements` - 21 edges
9. `cityNote` - 21 edges
10. `ModelError` - 20 edges

## Surprising Connections (you probably didn't know these)
- `The path of a City Note` --references--> `ingest()`  [INFERRED]
  docs/architecture.md → packages/core/src/pipeline/ingest.ts
- `Analysis stages` --references--> `sweep()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/flow.ts
- `Analysis stages` --references--> `ingest()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/ingest.ts
- `Configuration` --references--> `serverEnv()`  [INFERRED]
  apps/web/README.md → apps/web/lib/env.ts
- `The path of a City Note` --references--> `settle()`  [INFERRED]
  docs/architecture.md → packages/core/src/pipeline/settle.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (102 total, 8 thin omitted)

### Community 0 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-analysis Specification, Purpose, Requirement: Append-only Analysis, Requirement: Attributes, Requirement: Caption and Joke, Requirement: Closed, versioned Taxonomy, Requirement: Daily cost cap, Requirement: Hide without deleting (+38 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.17
Nodes (24): Analysis, Attribute, Caption, Captured at, Category, City Note, Glossary, Hidden (+16 more)

### Community 3 - "Requirements"
Cohesion: 0.06
Nodes (32): platform-infrastructure Specification, Purpose, Requirement: Backups, Requirement: Cache policy, Requirement: Cloudflare in front of all public traffic, Requirement: Database migrations before release, Requirement: Health checks, Requirement: Object storage for photos (+24 more)

### Community 4 - "web/package.json"
Cohesion: 0.09
Nodes (23): dependencies, bullmq@6.7.10, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, maplibre-gl@6.20.0, next@16.4.6, pg@^8.23.1 (+15 more)

### Community 5 - "s3-buckets"
Cohesion: 0.22
Nodes (9): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, depends_on, entrypoint, environment, image, restart (+1 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "main.ts"
Cohesion: 0.08
Nodes (24): anthropic, { db, pool }, env, health, queue, redis, worker, CommonEnv (+16 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+38 more)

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
Nodes (31): PinMap(), PinMapProps, boundsOf(), Card, CityMap(), CityMapProps, PreviewCard(), MapLogo() (+23 more)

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

### Community 24 - "owner-review.ts"
Cohesion: 0.14
Nodes (19): ActionResult, baseQuery(), blankToNull(), filterWhere(), getReviewNote(), listReviewQueue(), LOW_FAMILY_CONFIDENCE, NO_GENERATED (+11 more)

### Community 25 - "queries.ts"
Cohesion: 0.13
Nodes (24): ids(), place(), Seed, square(), countWall(), filterConditions(), listNeighbourhoodOptions(), listWall() (+16 more)

### Community 26 - "feedback.spec.ts"
Cohesion: 0.22
Nodes (10): { db, pool }, ids, stamp, signInAsOwner(), TINY_JPEG, storage, envExample, OWNER_COOKIE (+2 more)

### Community 27 - "capture-screen.tsx"
Cohesion: 0.19
Nodes (11): LocState, NO_COORDINATES, Photo, PIN_REASON, PinMap, ACCURACY_LIMIT_M, classifyFix(), DeviceFix (+3 more)

### Community 28 - "Requirements"
Cohesion: 0.09
Nodes (22): feedback-board Specification, Purpose, Requirement: Moderation before publication, Requirement: One vote per browser, Requirement: Owner responses, Requirement: Rate limits, Requirement: Roadmap status, Requirement: Safe rendering (+14 more)

### Community 29 - "devDependencies"
Cohesion: 0.07
Nodes (38): devDependencies, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, fake-indexeddb@^6.2.8, jsdom@31.0.1, @playwright/test@1.65.2 (+30 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.27
Nodes (10): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+2 more)

### Community 31 - "manual-location.tsx"
Cohesion: 0.19
Nodes (15): CoordinateText, FIELDS, ManualLocation(), Point, readPoint(), ATHENS_CENTRE, Axis, Coordinate (+7 more)

### Community 32 - "Postgres with PostGIS, pg_trgm, unaccent"
Cohesion: 0.31
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 33 - "run-sample.ts"
Cohesion: 0.12
Nodes (14): anthropic, BASE, { db, pool }, deps, dotenv, env, files, queue (+6 more)

### Community 34 - "CaptureScreen"
Cohesion: 0.26
Nodes (15): CaptureScreen(), addToOutbox(), discardEntry(), flushOutbox(), installOutboxTriggers(), listOutbox(), openOutbox(), OutboxDB (+7 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.48
Nodes (7): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter

### Community 36 - "captured-at.ts"
Cohesion: 0.30
Nodes (10): athensOffsetMs(), athensWallToIso(), checkCapturedAt(), exifToAthensWall(), instantToAthensWall(), readCapturedAt(), readExifWall(), FILE_DATE (+2 more)

### Community 37 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.25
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

### Community 42 - "health.int.test.ts"
Cohesion: 0.21
Nodes (9): GET(), g, readyRedis(), redis(), probe(), startHealthServer(), checkHealth(), HealthReport (+1 more)

### Community 43 - "Development"
Cohesion: 0.13
Nodes (15): 1. Install, 2. Start the local services, 3. Environment, 4. Migrate and seed the database, 5. Run web and worker, 6. Sign in as the Owner, Checks, Database scripts (+7 more)

### Community 44 - "architecture.md"
Cohesion: 0.19
Nodes (6): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth

### Community 45 - "pipeline.int.test.ts"
Cohesion: 0.07
Nodes (51): ADR-0003, JudgementResult, neighbourhood, PipelineConfig, PipelineDeps, StageContext, StatusValue, createAnalysisWorker() (+43 more)

### Community 46 - "ADDED Requirements"
Cohesion: 0.11
Nodes (17): ADDED Requirements, MODIFIED Requirements, Requirement: Queue dashboard, Requirement: Queue dashboard authentication, Requirement: Queue dashboard is read-only, Requirement: Queue dashboard refuses to run unprotected, Requirement: Single-server service topology, Scenario: Credentials not configured (+9 more)

### Community 47 - "schema.ts"
Cohesion: 0.08
Nodes (28): body, PATCH(), env, publicSeeder(), seeder, ADR-0004, createDb(), categoryName (+20 more)

### Community 48 - "jev.ts"
Cohesion: 0.12
Nodes (17): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp() (+9 more)

### Community 49 - "taxonomy.ts"
Cohesion: 0.11
Nodes (24): ADR-0006, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, taxonomyText, CAPTION_MAX_CHARS, JOKE_MAX_CHARS, JudgeInput, ATTRIBUTE_IDS (+16 more)

### Community 50 - "sign-in/actions.ts"
Cohesion: 0.15
Nodes (17): hmac(), OWNER_SESSION_MAX_AGE_S, secretMatches(), SessionPayload, sha256(), signOwnerSession(), KEY, verifyOwnerSession() (+9 more)

### Community 51 - "[lang]/feedback/page.tsx"
Cohesion: 0.20
Nodes (15): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+7 more)

### Community 52 - "anthropic.ts"
Cohesion: 0.13
Nodes (15): ADR-0005, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), JudgementOutput, judgementOutputSchema (+7 more)

### Community 53 - "image.ts"
Cohesion: 0.10
Nodes (25): { db, pool }, env, queue, redis, seeded, storage, retryDelay(), ANALYSIS_MAX_SIDE (+17 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.15
Nodes (9): jpeg(), env, outDir, root, FIX, jev(), createAnthropicClient(), createHaikuTriage() (+1 more)

### Community 55 - "cache-headers.ts"
Cohesion: 0.24
Nodes (10): Props, DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_S, negotiateLocale(), preferredLanguages(), switchLocalePath(), config (+2 more)

### Community 56 - "filters.ts"
Cohesion: 0.10
Nodes (40): GET(), Browse(), Home(), BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog() (+32 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.22
Nodes (10): chooseLocated(), choosePhoto(), field(), GeoResult, prefill(), renderScreen(), saveButton(), saved() (+2 more)

### Community 58 - "settle.ts"
Cohesion: 0.13
Nodes (17): Analysis stages, Commands, Configuration, Dependencies, Health check, @ra/worker, The path of a City Note, cacheTags() (+9 more)

### Community 59 - "fallback.ts"
Cohesion: 0.32
Nodes (6): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult

### Community 60 - "ref_vitest"
Cohesion: 0.09
Nodes (19): globalSetup(), script, valid, core, appliedCount(), main(), CLI, TSX (+11 more)

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "review/[id]/page.tsx"
Cohesion: 0.16
Nodes (19): Detail(), DONE, ERRORS, Facts(), metadata, pct(), ReviewDetailPage(), SelectField() (+11 more)

### Community 64 - "upload.ts"
Cohesion: 0.08
Nodes (32): GET(), seedNote(), notFound(), serveVariant(), ADR-0007, variantKeyFor(), Db, setStatus() (+24 more)

### Community 65 - "serverEnv"
Cohesion: 0.19
Nodes (17): POST(), POST(), register(), privateNoStore(), serverEnv(), isOwner(), isOwnerToken(), ownerGuard() (+9 more)

### Community 66 - "queues"
Cohesion: 0.15
Nodes (13): context, target, redis, BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, build, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.12
Nodes (24): ADR-0009, suggestion, approveSuggestion(), clean(), hashIp(), approved(), deps(), freshIp() (+16 more)

### Community 70 - "(owner)/layout.tsx"
Cohesion: 0.38
Nodes (4): metadata, RootLayout(), viewport, PwaProvider()

### Community 71 - "sign-in/actions.ts"
Cohesion: 0.36
Nodes (6): signIn(), SignInState, metadata, SignInPage(), SignInForm(), setOwnerCookie()

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.23
Nodes (14): Detail(), generateMetadata(), NotePage(), Props, categoryLabel(), imgSrcSet(), placeName(), Tile() (+6 more)

### Community 73 - "public-data.ts"
Cohesion: 0.32
Nodes (9): GET(), GET(), publicShortLived(), cachedMapFeed(), cachedPublicNote(), LIST_TAG, noteTag(), withoutBBox() (+1 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.21
Nodes (8): CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, nextConfig

### Community 75 - "database"
Cohesion: 0.24
Nodes (13): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), metadata, Moderation() (+5 more)

### Community 76 - "Decisions"
Cohesion: 0.15
Nodes (12): Context, D1. A separate service from the official image, D2. Basic auth through an entrypoint that fails closed, D3. Read-only is fixed in the entrypoint, D4. Own hostname, no cache, D5. Local use, D6. ADR 0012, Decisions (+4 more)

### Community 77 - "i18n/index.ts"
Cohesion: 0.27
Nodes (7): SuggestionCard(), CATALOGUES, formatDate(), el, en, Messages, BoardItem

### Community 78 - "lib/feedback.ts"
Cohesion: 0.19
Nodes (18): POST(), STATUS, GET(), POST(), clientIp(), feedbackDeps(), readCookie(), SUGGESTIONS_TAG (+10 more)

### Community 79 - "ref_node_fs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 80 - "[id]/actions.ts"
Cohesion: 0.40
Nodes (10): field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), requireOwner(), applyOverrides() (+2 more)

### Community 81 - "vote-button.tsx"
Cohesion: 0.39
Nodes (7): emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted

### Community 82 - "map.spec.ts"
Cohesion: 0.29
Nodes (5): CENTRE, feature(), PNG_1PX, Point, stubMap()

### Community 83 - "[lang]/layout.tsx"
Cohesion: 0.25
Nodes (6): generateMetadata(), PublicLayout(), viewport, LocaleSwitch(), Switch(), LOCALES

### Community 85 - "Architecture"
Cohesion: 0.25
Nodes (8): Architecture, Browsing and images, Caching, Configuration and startup, Feedback board, Owner authentication, Packages, Services

### Community 86 - "requireOwnerPage"
Cohesion: 0.33
Nodes (7): CapturePage(), GuardedCapture(), metadata, metadata, OwnerHome(), OwnerPage(), requireOwnerPage()

### Community 87 - "suggestion-form.tsx"
Cohesion: 0.22
Nodes (7): State, Turnstile, Window, BODY_MAX, DISPLAY_NAME_MAX, TITLE_MAX, TITLE_MIN

### Community 88 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 89 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 90 - "ADR 0009 Moderated anonymous feedback board"
Cohesion: 0.25
Nodes (8): Redis with AOF and noeviction, Daily L2 cap Redis counter, ADR 0009 Moderated anonymous feedback board, Feedback board, Redis sliding-window rate limit (3 submissions, 60 votes per IP/hour), Cloudflare Turnstile server-side check, voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Vote

### Community 91 - "@ra/web"
Cohesion: 0.33
Nodes (6): Commands, Configuration, Dependencies, Layout, @ra/web, Routes

### Community 92 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 93 - "@ra/core"
Cohesion: 0.33
Nodes (6): Build output, Database, Exports, Layout, @ra/core, Tests

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): Deployment, Documentation, Quickstart, Rediculous Athens, Repository layout, Services

### Community 95 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 97 - "captured-at-field.tsx"
Cohesion: 0.29
Nodes (6): CapturedAtDraft, CapturedAtField(), HINT, PROBLEM, CapturedAtCheck, CapturedAtPrefill

### Community 98 - "services"
Cohesion: 0.33
Nodes (5): services, volumes, pgdata, redisdata, s3data

### Community 99 - "healthcheck"
Cohesion: 0.60
Nodes (5): interval, retries, test, healthcheck, healthcheck

### Community 100 - "redis"
Cohesion: 0.40
Nodes (5): command, image, ports, volumes, redis

### Community 101 - "Tasks"
Cohesion: 0.40
Nodes (4): 1. Dashboard image, 2. Documentation, 3. Integration checks, Tasks

## Knowledge Gaps
- **19 isolated node(s):** `BULL_BOARD_REDIS_URL`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `ADR-0003`, `ADR-0004` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 634 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `cache-headers.ts` to `web/package.json`, `city-map.tsx`, `capture-screen.tsx`, `devDependencies`, `health.int.test.ts`, `[lang]/feedback/page.tsx`, `filters.ts`, `review/[id]/page.tsx`, `serverEnv`, `(owner)/layout.tsx`, `sign-in/actions.ts`, `notes/[id]/page.tsx`, `public-data.ts`, `cache-headers.ts`, `database`, `lib/feedback.ts`, `[id]/actions.ts`, `[lang]/layout.tsx`, `requireOwnerPage`, `suggestion-form.tsx`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `BULL_BOARD_REDIS_URL`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `city-note-capture Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Should `Lint And Build Tooling` be split into smaller, more focused modules?**
  _Cohesion score 0.05142857142857143 - nodes in this community are weakly interconnected._