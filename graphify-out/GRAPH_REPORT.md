# Graph Report - city-notes-run-dev-stack-with-compose  (2026-12-02)

## Corpus Check
- 261 files · ~101,178 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .css 11, (none) 9, .geojson 2)

## Summary
- 1913 nodes · 3861 edges · 107 communities (99 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 65 edges (avg confidence: 0.88)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `c52731ab`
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
- pipeline.int.test.ts
- ADDED Requirements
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
- serverEnv
- Development
- architecture.md
- pipeline.int.test.ts
- Decisions
- schema.ts
- jev.ts
- main.ts
- sign-in/actions.ts
- [lang]/feedback/page.tsx
- anthropic.ts
- image.ts
- adapters.test.ts
- cache-headers.ts
- taxonomy.ts
- capture-screen.test.tsx
- settle.ts
- fallback.ts
- ref_vitest
- sw.ts
- review/[id]/page.tsx
- upload.ts
- privateNoStore
- redis
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- (owner)/layout.tsx
- web
- notes/[id]/page.tsx
- services
- cache-headers.ts
- owner.ts
- image-route.ts
- i18n/index.ts
- suggestions/route.ts
- ref_node_fs
- database
- vote-button.tsx
- context
- s3-buckets
- ~offline/page.tsx
- Architecture
- healthcheck
- suggestion-form.tsx
- downscale.ts
- x-common-env
- migrate
- @ra/web
- s3
- @ra/core
- Rediculous Athens
- Tasks
- exifr-lite.d.ts
- captured-at-field.tsx
- Tasks
- postgres
- Proposal
- Proposal
- suggestion-card.tsx
- worker
- @ra/worker
- x-watch-core
- volumes

## God Nodes (most connected - your core abstractions)
1. `database()` - 37 edges
2. `messages()` - 31 edges
3. `Glossary` - 31 edges
4. `next` - 30 edges
5. `serverEnv()` - 29 edges
6. `react` - 22 edges
7. `environment` - 22 edges
8. `CLAUDE.md project instructions` - 22 edges
9. `cityNote` - 21 edges
10. `Requirements` - 21 edges

## Surprising Connections (you probably didn't know these)
- `D8. The `web` build needs no runtime variables` --references--> `serverEnv()`  [INFERRED]
  openspec/changes/run-dev-stack-with-compose/design.md → apps/web/lib/env.ts
- `D4. Web integration` --references--> `ownerGuard()`  [INFERRED]
  openspec/changes/replace-handmade-auth-with-better-auth/design.md → apps/web/lib/owner.ts
- `D3. Root `.env` holds what the services see; compose lists variables per service` --references--> `parseEnv()`  [INFERRED]
  openspec/changes/run-dev-stack-with-compose/design.md → packages/core/src/env.ts
- `Analysis stages` --references--> `sweep()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/flow.ts
- `Analysis stages` --references--> `ingest()`  [INFERRED]
  apps/worker/README.md → packages/core/src/pipeline/ingest.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]

## Communities (107 total, 8 thin omitted)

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
Cohesion: 0.04
Nodes (44): platform-infrastructure Specification, Purpose, Requirement: Backups, Requirement: Cache policy, Requirement: Cloudflare in front of all public traffic, Requirement: Database migrations before release, Requirement: Health checks, Requirement: Object storage for photos (+36 more)

### Community 4 - "web/package.json"
Cohesion: 0.10
Nodes (20): dependencies, bullmq@6.7.10, exifr@^7.1.3, idb@8.0.4, ioredis@^6.1.0, next@16.4.6, pg@^8.23.1, @ra/core@workspace:* (+12 more)

### Community 5 - "MODIFIED Requirements"
Cohesion: 0.05
Nodes (39): ADDED Requirements, MODIFIED Requirements, Requirement: Authentication relies on maintained components, Requirement: Internal cache refresh is authenticated, Requirement: Local services receive only their own settings, Requirement: Local stack has an Owner account, Requirement: Owner account is provisioned by an operator, Requirement: Owner authentication (+31 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "src/env.ts"
Cohesion: 0.06
Nodes (29): Context, D1. `compose.yaml` at the root, apps in containers, D2. A `dev` target in the root Dockerfile; Compose watch for source, D3. Root `.env` holds what the services see; compose lists variables per service, D4. Host tools translate addresses, D5. Published ports, D6. Keep the production Dockerfile and Coolify's per-app deploy, D7. `.dockerignore` excludes `**/.env` and `**/.env.*` (+21 more)

### Community 8 - "Requirements"
Cohesion: 0.04
Nodes (46): city-note-capture Specification, Purpose, Requirement: Captured at for chosen photos, Requirement: Device location at capture, Requirement: Idempotent upload, Requirement: Image variants, Requirement: Installable PWA, Requirement: Manual coordinates for chosen photos (+38 more)

### Community 9 - "Web TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "core/package.json"
Cohesion: 0.07
Nodes (37): dependencies, @anthropic-ai/sdk@1.16.0, @aws-sdk/client-s3@3.1183.0, bullmq@6.7.10, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1, sharp@^0.35.6 (+29 more)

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
Nodes (31): PinMap, PinMap(), PinMapProps, boundsOf(), Card, CityMap(), CityMapProps, MapLogo() (+23 more)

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
Nodes (31): ANTHROPIC_API_KEY, DATABASE_URL, HEALTH_PORT, IP_HASH_SALT, JEV_API_KEY, JEV_BASE_URL, L1_FALLBACK_MODEL, L1_HIGH_CONFIDENCE (+23 more)

### Community 25 - "pipeline.int.test.ts"
Cohesion: 0.13
Nodes (17): runStage(), attrs, createNote(), ctx(), deps(), goodOutput, revalidated, runAll() (+9 more)

### Community 26 - "ADDED Requirements"
Cohesion: 0.09
Nodes (21): ADDED Requirements, Requirement: Local database is ready before the apps start, Requirement: Local environment files stay out of images, Requirement: Local services receive only their own settings, Requirement: One-command local stack, Requirement: Single local environment file, Requirement: Source changes reach the running stack, Scenario: Changing dependencies (+13 more)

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
Cohesion: 0.15
Nodes (17): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, Redis with AOF and noeviction (+9 more)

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

### Community 42 - "serverEnv"
Cohesion: 0.22
Nodes (12): GET(), register(), g, serverEnv(), feedbackDeps(), VOTER_COOKIE, g, readyRedis() (+4 more)

### Community 43 - "Development"
Cohesion: 0.11
Nodes (18): 1. Start, 2. The local stack, 3. Environment, 4. Sign in as the Owner, A second stack, Checks, Coming from an older checkout, Database migrations (+10 more)

### Community 44 - "architecture.md"
Cohesion: 0.17
Nodes (7): BULL_BOARD_REDIS_URL, fail(), queues-entrypoint.sh script, Utopia fluid design, with Radix Primitives for components, Search is maintained in Postgres by a trigger, A read-only queue dashboard behind basic auth, Local development is one Compose stack with one env file; production stays per app on Coolify

### Community 45 - "pipeline.int.test.ts"
Cohesion: 0.10
Nodes (33): ADR-0003, JudgementResult, neighbourhood, PipelineConfig, StageContext, StageResult, StatusValue, createAnalysisWorker() (+25 more)

### Community 46 - "Decisions"
Cohesion: 0.12
Nodes (15): Context, D1. Better Auth, not basic auth, D2. Email and password, one account, D3. One auth factory in `packages/core`, D4. Web integration, D5. Operator command, D6. Internal route: Hono's bearer-auth middleware, D7. Local stack and tests (+7 more)

### Community 47 - "schema.ts"
Cohesion: 0.07
Nodes (34): { db, pool }, ids, stamp, env, publicSeeder(), seeder, ADR-0004, createDb() (+26 more)

### Community 48 - "jev.ts"
Cohesion: 0.12
Nodes (17): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp() (+9 more)

### Community 49 - "main.ts"
Cohesion: 0.18
Nodes (9): anthropic, { db, pool }, env, health, queue, redis, worker, PRODUCT_NAME (+1 more)

### Community 50 - "sign-in/actions.ts"
Cohesion: 0.05
Nodes (45): POST(), signIn(), SignInState, metadata, SignInPage(), SignInForm(), signInAsOwner(), TINY_JPEG (+37 more)

### Community 51 - "[lang]/feedback/page.tsx"
Cohesion: 0.20
Nodes (16): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), generateMetadata(), one(), Props (+8 more)

### Community 52 - "anthropic.ts"
Cohesion: 0.10
Nodes (24): ADR-0005, createSonnetJudge(), Effort, PRICES, SELF_REPORTED, L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, l2UserText() (+16 more)

### Community 53 - "image.ts"
Cohesion: 0.09
Nodes (36): { db, pool }, env, queue, redis, seeded, seedNote(), storage, setStatus() (+28 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.18
Nodes (9): jpeg(), env, outDir, root, FIX, jev(), createAnthropicClient(), createHaikuTriage() (+1 more)

### Community 55 - "cache-headers.ts"
Cohesion: 0.24
Nodes (12): LocaleSwitch(), Props, Switch(), DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_S, LOCALES, negotiateLocale() (+4 more)

### Community 56 - "taxonomy.ts"
Cohesion: 0.05
Nodes (86): GET(), GET(), GET(), Browse(), BrowseView(), BrowseViewProps, CityMap, Check() (+78 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.22
Nodes (10): chooseLocated(), choosePhoto(), field(), GeoResult, prefill(), renderScreen(), saveButton(), saved() (+2 more)

### Community 58 - "settle.ts"
Cohesion: 0.19
Nodes (12): Analysis stages, judgement, cacheTags(), PipelineDeps, Agreement, decideSettle(), ReviewReason, settle() (+4 more)

### Community 59 - "fallback.ts"
Cohesion: 0.24
Nodes (9): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult, L1_SKIP_MODEL, retryable() (+1 more)

### Community 60 - "ref_vitest"
Cohesion: 0.08
Nodes (24): globalSetup(), storage, envExample, script, valid, core, appliedCount(), main() (+16 more)

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "review/[id]/page.tsx"
Cohesion: 0.08
Nodes (40): Detail(), DONE, ERRORS, Facts(), metadata, pct(), ReviewDetailPage(), SelectField() (+32 more)

### Community 64 - "upload.ts"
Cohesion: 0.13
Nodes (11): Db, OriginalExt, Storage, queued, MAX_REMARK_CHARS, MAX_UPLOAD_BYTES, PHOTO_TYPES, UploadFields (+3 more)

### Community 65 - "privateNoStore"
Cohesion: 0.29
Nodes (10): body, PATCH(), POST(), privateNoStore(), ownerGuard(), analysisQueue(), g, storage() (+2 more)

### Community 66 - "redis"
Cohesion: 0.21
Nodes (13): migrate, redis, s3-buckets, condition, depends_on, condition, condition, depends_on (+5 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.11
Nodes (26): GET(), POST(), readCookie(), voterCookieHeader(), voterId(), ADR-0009, approveSuggestion(), BOARD_SORTS (+18 more)

### Community 70 - "(owner)/layout.tsx"
Cohesion: 0.38
Nodes (4): metadata, RootLayout(), viewport, PwaProvider()

### Community 71 - "web"
Cohesion: 0.17
Nodes (12): watch, web, action, ignore, path, target, command, develop (+4 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.24
Nodes (12): Detail(), generateMetadata(), NotePage(), Props, PreviewCard(), MiniMapLazy, categoryLabel(), imgSrcSet() (+4 more)

### Community 73 - "services"
Cohesion: 0.17
Nodes (12): BULL_BOARD_PASSWORD, BULL_BOARD_USER, REDIS_URL, environment, ports, command, image, ports (+4 more)

### Community 74 - "cache-headers.ts"
Cohesion: 0.21
Nodes (8): CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, nextConfig

### Community 75 - "owner.ts"
Cohesion: 0.17
Nodes (15): CapturePage(), GuardedCapture(), metadata, FeedbackModerationPage(), metadata, Moderation(), NOTICES, isOwner() (+7 more)

### Community 76 - "image-route.ts"
Cohesion: 0.33
Nodes (6): GET(), notFound(), serveVariant(), ADR-0007, variantKeyFor(), isVariantWidth()

### Community 77 - "i18n/index.ts"
Cohesion: 0.23
Nodes (9): ADR-0007, Props, CATALOGUES, Locale, el, en, Messages, WallTile (+1 more)

### Community 78 - "suggestions/route.ts"
Cohesion: 0.36
Nodes (6): POST(), STATUS, clientIp(), ADR-0001, hashIp(), submitSuggestion()

### Community 79 - "ref_node_fs"
Cohesion: 0.25
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 80 - "database"
Cohesion: 0.22
Nodes (19): approve(), done(), merge(), reject(), saveRoadmap(), field(), hide(), publish() (+11 more)

### Community 81 - "vote-button.tsx"
Cohesion: 0.39
Nodes (7): emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted

### Community 82 - "context"
Cohesion: 0.29
Nodes (10): context, target, build, build, build, build, x-dev, build (+2 more)

### Community 83 - "s3-buckets"
Cohesion: 0.20
Nodes (10): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, S3_BUCKET_PHOTOS, depends_on, entrypoint, environment, image (+2 more)

### Community 85 - "Architecture"
Cohesion: 0.22
Nodes (9): Architecture, Browsing and images, Caching, Configuration and startup, Feedback board, Owner authentication, Packages, Services (+1 more)

### Community 86 - "healthcheck"
Cohesion: 0.40
Nodes (10): interval, retries, start_interval, start_period, test, timeout, healthcheck, healthcheck (+2 more)

### Community 87 - "suggestion-form.tsx"
Cohesion: 0.15
Nodes (11): metadata, OwnerHome(), OwnerPage(), State, Turnstile, Window, BODY_MAX, DISPLAY_NAME_MAX (+3 more)

### Community 88 - "downscale.ts"
Cohesion: 0.43
Nodes (5): ACCEPTED_TYPES, downscaleImage(), fitWithin(), isAcceptedImage(), MAX_EDGE_PX

### Community 89 - "x-common-env"
Cohesion: 0.20
Nodes (10): x-common-env, DATABASE_URL, REDIS_URL, REVALIDATE_SECRET, S3_ACCESS_KEY_ID, S3_BUCKET_PHOTOS, S3_ENDPOINT, S3_FORCE_PATH_STYLE (+2 more)

### Community 90 - "migrate"
Cohesion: 0.22
Nodes (9): postgres, command, depends_on, init, pull_policy, restart, working_dir, condition (+1 more)

### Community 91 - "@ra/web"
Cohesion: 0.33
Nodes (6): Commands, Configuration, Dependencies, Layout, @ra/web, Routes

### Community 92 - "s3"
Cohesion: 0.22
Nodes (9): ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY, VGW_REGION, command, environment, image, ports, volumes (+1 more)

### Community 93 - "@ra/core"
Cohesion: 0.33
Nodes (6): Build output, Database, Exports, Layout, @ra/core, Tests

### Community 94 - "Rediculous Athens"
Cohesion: 0.33
Nodes (6): Deployment, Documentation, Quickstart, Rediculous Athens, Repository layout, Services

### Community 95 - "Tasks"
Cohesion: 0.22
Nodes (8): 1. Auth foundation in core, 2. Web app, 3. Internal route, 4. Remove the old code and configure, 5. Documentation, 6. Integration checks, Tasks, Workflow follow-up

### Community 97 - "captured-at-field.tsx"
Cohesion: 0.18
Nodes (11): LocState, NO_COORDINATES, Photo, PIN_REASON, CapturedAtDraft, CapturedAtField(), HINT, PROBLEM (+3 more)

### Community 98 - "Tasks"
Cohesion: 0.22
Nodes (8): 1. Environment file and image, 2. Compose stack, 3. Host tools, 4. Production images, 5. Documentation, 6. Integration checks, Tasks, Workflow follow-up

### Community 99 - "postgres"
Cohesion: 0.25
Nodes (8): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, environment, image, ports, volumes, postgres

### Community 100 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 101 - "Proposal"
Cohesion: 0.25
Nodes (7): Capabilities, Impact, Modified Capabilities, New Capabilities, Proposal, What Changes, Why

### Community 102 - "suggestion-card.tsx"
Cohesion: 0.53
Nodes (3): SuggestionCard(), formatDate(), BoardItem

### Community 103 - "worker"
Cohesion: 0.33
Nodes (6): worker, command, init, ports, pull_policy, working_dir

### Community 104 - "@ra/worker"
Cohesion: 0.40
Nodes (5): Commands, Configuration, Dependencies, Health check, @ra/worker

### Community 105 - "x-watch-core"
Cohesion: 0.40
Nodes (5): x-watch-core, action, ignore, path, target

### Community 106 - "volumes"
Cohesion: 0.50
Nodes (4): volumes, pgdata, redisdata, s3data

## Knowledge Gaps
- **19 isolated node(s):** `ADR-0010`, `ADR-0007`, `ADR-0001`, `ADR-0007`, `../../tsconfig.base.json` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 764 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `services` connect `services` to `postgres`, `web`, `worker`, `architecture.md`, `s3-buckets`, `migrate`, `s3`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **What connects `ADR-0010`, `ADR-0007`, `ADR-0001` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `next` connect `notes/[id]/page.tsx` to `captured-at-field.tsx`, `src/feedback.ts`, `web/package.json`, `(owner)/layout.tsx`, `serverEnv`, `owner.ts`, `cache-headers.ts`, `database`, `sign-in/actions.ts`, `[lang]/feedback/page.tsx`, `cache-headers.ts`, `suggestion-form.tsx`, `taxonomy.ts`, `devDependencies`, `review/[id]/page.tsx`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Requirements` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Why does `city-note-analysis Specification` connect `Requirements` to `architecture.md`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._