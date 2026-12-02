# Graph Report - city-notes  (2026-12-02)

## Corpus Check
- 235 files · ~84,415 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .css 11, (none) 8, .geojson 2)

## Summary
- 1474 nodes · 3294 edges · 86 communities (75 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 106 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `56e3c4b4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Foundation Design Decisions
- CLAUDE.md project instructions
- Glossary
- City Note Analysis Spec Delta
- web/package.json
- Local Dev Services
- Lint And Build Tooling
- src/env.ts
- Images Feedback And Freshness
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
- Internationalisation
- owner-review.ts
- queries.ts
- migrate.int.test.ts
- City Note Capture Spec Delta
- Feedback Board Spec Delta
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- Browse Map and List Spec Delta
- Postgres with PostGIS, pg_trgm, unaccent
- ADR 0009 Moderated anonymous feedback board
- capture-screen.tsx
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- ADR 0006 Closed versioned Taxonomy and Attributes
- ADR 0003 Postgres status is truth; staged disposable jobs
- Operations
- scripts
- layout.tsx
- ADR 0007 Photos in private Hetzner bucket served through web app
- pipeline.int.test.ts
- Public visibility rule
- 0010-utopia-fluid-design-with-radix-primitives.md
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
- [id]/actions.ts
- sw.ts
- review/[id]/page.tsx
- serverEnv
- next
- prompts.ts
- rehearse-restore.sh script
- src/feedback.ts
- backup.sh
- (owner)/layout.tsx
- sign-in/actions.ts
- notes/[id]/page.tsx
- filters.ts
- public-data.ts
- database
- [lang]/feedback/page.tsx
- i18n/index.ts
- lib/feedback.ts
- main.ts
- feedback.int.test.ts
- vote-button.tsx
- suggestion-card.tsx
- publicSeeder
- ~offline/page.tsx
- 0011-search-maintained-in-postgres-by-trigger.md

## God Nodes (most connected - your core abstractions)
1. `database()` - 37 edges
2. `messages()` - 31 edges
3. `next` - 30 edges
4. `Glossary` - 28 edges
5. `serverEnv()` - 27 edges
6. `cityNote` - 21 edges
7. `react` - 20 edges
8. `ModelError` - 20 edges
9. `CLAUDE.md project instructions` - 20 edges
10. `City Note Analysis Spec Delta` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Run 1: 2026-12-02, 20 stock photos` --references--> `prepareJevImage()`  [INFERRED]
  docs/operations.md → packages/core/src/analysis/jev.ts
- `Next.js version has breaking changes; read node_modules/next/dist/docs` --semantically_similar_to--> `Vendored LLM-specific tool docs (docs/vendor)`  [INFERRED] [semantically similar]
  apps/web/AGENTS.md → CLAUDE.md
- `Nullable Override columns on city_note` --implements--> `Override`  [INFERRED]
  docs/adr/0004-append-only-triage-and-judgement-with-override-columns.md → GLOSSARY.md
- `Cached GeoJSON feed with MapLibre clustering coloured by Origin` --references--> `Origin`  [INFERRED]
  docs/adr/0008-maptoolkit-basemap-behind-configurable-style-url.md → GLOSSARY.md
- `Staged BullMQ jobs ingest→triage→judge→settle` --implements--> `Analysis`  [INFERRED]
  docs/adr/0003-postgres-status-is-truth-staged-disposable-jobs.md → GLOSSARY.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Layered Analysis L0-L3 flow** — openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l0_deterministic_checks, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l1_triage, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l2_detailed_judgement, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l3_agreement_check [EXTRACTED 1.00]
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Five new capabilities of redefine-project-foundation** — openspec_changes_redefine_project_foundation_proposal_platform_infrastructure, openspec_changes_redefine_project_foundation_proposal_city_note_capture, openspec_changes_redefine_project_foundation_proposal_city_note_analysis, openspec_changes_redefine_project_foundation_proposal_browse_map_and_list, openspec_changes_redefine_project_foundation_proposal_feedback_board [EXTRACTED 1.00]
- **Staged Analysis flow ingest-triage-judge-settle** — openspec_changes_redefine_project_foundation_design_d6_staged_pipeline, openspec_changes_redefine_project_foundation_design_jev_l1_adapter, openspec_changes_redefine_project_foundation_design_sonnet_l2_judgement, openspec_changes_redefine_project_foundation_design_d8_taxonomy_v1, openspec_changes_redefine_project_foundation_design_sweep_job, openspec_changes_redefine_project_foundation_design_daily_l2_cap [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]
- **City Note upload to publication flow** — openspec_changes_redefine_project_foundation_specs_city_note_capture_spec_upload_creates_city_note, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_status_lifecycle, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_layered_analysis_pipeline, openspec_changes_redefine_project_foundation_specs_browse_map_and_list_spec_public_visibility_rule [INFERRED 0.85]
- **Image storage and delivery** — openspec_changes_redefine_project_foundation_specs_city_note_capture_spec_image_variants, openspec_changes_redefine_project_foundation_specs_platform_infrastructure_spec_object_storage, openspec_changes_redefine_project_foundation_specs_platform_infrastructure_spec_originals_private_variants_public, openspec_changes_redefine_project_foundation_specs_platform_infrastructure_spec_cache_policy [INFERRED 0.85]
- **Cloudflare edge caching and privacy safety** — openspec_changes_redefine_project_foundation_design_cloudflare_tunnel, openspec_changes_redefine_project_foundation_design_d4_private_bucket_images, openspec_changes_redefine_project_foundation_design_d12_caching, openspec_changes_redefine_project_foundation_design_d13_owner_auth [INFERRED 0.85]

## Communities (86 total, 11 thin omitted)

### Community 0 - "Foundation Design Decisions"
Cohesion: 0.06
Nodes (40): Design: redefine-project-foundation, Cloudflare Tunnel, D13 Owner authentication (OWNER_SECRET, HMAC cookie, rate limit), D14 Feedback board abuse controls (Turnstile, voter_id cookie), D17 New ADR set 0001-0009, D8 Taxonomy v1, families and Attributes v1, D9 Data model (city_note, triage, judgement, suggestion tables), Daily L2 cap (Redis counter, next-day delay) (+32 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.17
Nodes (22): Analysis, Attribute, Caption, Captured at, City Note, Glossary, Hidden, Joke (+14 more)

### Community 3 - "City Note Analysis Spec Delta"
Cohesion: 0.22
Nodes (12): Attributes (closed, versioned yes/no/unsure set), Caption and Joke (bilingual, natively written), L1 triage, L2 detailed judgement, L3 agreement check, Layered Analysis pipeline (L0-L3), Owner Overrides, Owner review queue (+4 more)

### Community 4 - "web/package.json"
Cohesion: 0.11
Nodes (19): dependencies, bullmq@6.7.10, idb@8.0.4, ioredis@^6.1.0, next@16.4.6, pg@^8.23.1, @ra/core@workspace:*, radix-ui@1.8.1 (+11 more)

### Community 5 - "Local Dev Services"
Cohesion: 0.05
Nodes (41): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY (+33 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "src/env.ts"
Cohesion: 0.19
Nodes (10): CommonEnv, commonEnvSchema, EnvError, parseEnv(), common, url, WebEnv, webEnvSchema (+2 more)

### Community 8 - "Images Feedback And Freshness"
Cohesion: 0.18
Nodes (10): Image variants (WebP 320/800/1600, EXIF stripped), Backups (daily, 14-day retention), Cache policy, Health checks, Database migrations before release, Object storage for photos (Hetzner Object Storage), Owner authentication (shared secret, signed cookie), Owner sessions can be revoked (+2 more)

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
Cohesion: 0.09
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

### Community 24 - "owner-review.ts"
Cohesion: 0.14
Nodes (19): ActionResult, baseQuery(), blankToNull(), countReviewQueue(), filterWhere(), getReviewNote(), listReviewQueue(), LOW_FAMILY_CONFIDENCE (+11 more)

### Community 25 - "queries.ts"
Cohesion: 0.13
Nodes (24): ids(), place(), Seed, square(), countWall(), filterConditions(), getPublicCityNote(), listWall() (+16 more)

### Community 26 - "migrate.int.test.ts"
Cohesion: 0.05
Nodes (36): { db, pool }, ids, stamp, globalSetup(), signInAsOwner(), TINY_JPEG, CENTRE, feature() (+28 more)

### Community 27 - "City Note Capture Spec Delta"
Cohesion: 0.21
Nodes (10): L0 deterministic checks, Device location at capture, Installable PWA, Manual pin fallback, Optional Remark, Owner can correct Location, Photo capture, Photo downscaled on the phone (2048 px) (+2 more)

### Community 28 - "Feedback Board Spec Delta"
Cohesion: 0.21
Nodes (8): Cloudflare Turnstile, Moderation before publication, Owner responses, Roadmap status, Feedback Board Spec Delta, Submit a Suggestion, Upvoting, Cloudflare in front of all public traffic

### Community 29 - "devDependencies"
Cohesion: 0.08
Nodes (34): devDependencies, drizzle-orm@0.45.4, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, jsdom@31.0.1, @playwright/test@1.65.2, sharp@^0.35.6 (+26 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.27
Nodes (10): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+2 more)

### Community 31 - "Browse Map and List Spec Delta"
Cohesion: 0.24
Nodes (3): Interactive map (MapLibre, maptoolkit.org tiles, clustering), maptoolkit.org vector tiles, Browse Map and List Spec Delta

### Community 32 - "Postgres with PostGIS, pg_trgm, unaccent"
Cohesion: 0.31
Nodes (8): ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note

### Community 33 - "ADR 0009 Moderated anonymous feedback board"
Cohesion: 0.29
Nodes (7): Redis with AOF and noeviction, Daily L2 cap Redis counter, ADR 0009 Moderated anonymous feedback board, Feedback board, Redis sliding-window rate limit (3 submissions, 60 votes per IP/hour), Cloudflare Turnstile server-side check, voter_id HTTP-only cookie, PK (suggestion_id, voter_id)

### Community 34 - "capture-screen.tsx"
Cohesion: 0.11
Nodes (30): ATHENS_CENTRE, CaptureScreen(), LocState, PIN_REASON, PinMap, ACCEPTED_TYPES, downscaleImage(), fitWithin() (+22 more)

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.48
Nodes (7): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter

### Community 36 - "ADR 0006 Closed versioned Taxonomy and Attributes"
Cohesion: 0.39
Nodes (7): Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core, Taxonomy v1 (20 Categories + other, unclassifiable), Category, Origin, Taxonomy

### Community 37 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.47
Nodes (5): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min)

### Community 38 - "Operations"
Cohesion: 0.15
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
Cohesion: 0.17
Nodes (14): JudgeModel, runStage(), attrs, ctx(), deps(), goodOutput, revalidated, runAll() (+6 more)

### Community 43 - "Public visibility rule"
Cohesion: 0.40
Nodes (3): Hide without deleting, Status lifecycle (uploaded/analysing/published/needs-review/failed), Upload creates a City Note and queues processing

### Community 45 - "pipeline.int.test.ts"
Cohesion: 0.08
Nodes (36): ADR-0003, anthropic, BASE, { db, pool }, deps, dotenv, env, files (+28 more)

### Community 46 - "context.ts"
Cohesion: 0.14
Nodes (19): triageWithFallback(), JudgementResult, ModelError, TriageModel, neighbourhood, PipelineConfig, PipelineDeps, StageContext (+11 more)

### Community 47 - "schema.ts"
Cohesion: 0.07
Nodes (36): env, ADR-0004, createDb(), Db, categoryName, cityNote, cityNoteStatus, district (+28 more)

### Community 48 - "jev.ts"
Cohesion: 0.14
Nodes (12): Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp(), call(), JEV_MAX_SIDE, JEV_MIN_SIDE (+4 more)

### Community 49 - "taxonomy.ts"
Cohesion: 0.17
Nodes (14): ADR-0006, ATTRIBUTE_IDS, ATTRIBUTE_VALUES, BY_ID, CATEGORIES, categoriesOfOrigin(), CATEGORY_IDS, CategoryDef (+6 more)

### Community 50 - "sign-in/actions.ts"
Cohesion: 0.08
Nodes (29): probe(), startHealthServer(), hmac(), OWNER_COOKIE, OWNER_SESSION_MAX_AGE_S, secretMatches(), SessionPayload, sha256() (+21 more)

### Community 51 - "review.spec.ts"
Cohesion: 0.10
Nodes (30): GET(), storage, { db, pool }, env, queue, redis, seeded, seedNote() (+22 more)

### Community 52 - "anthropic.ts"
Cohesion: 0.20
Nodes (8): classifyAnthropicError(), createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), judgementRuleViolation(), AttributeId

### Community 53 - "image.ts"
Cohesion: 0.12
Nodes (19): retryDelay(), ANALYSIS_MAX_SIDE, BLUR_LAPLACIAN_STDEV, COS, DARK_MEAN, hammingDistance(), IngestImages, normalised() (+11 more)

### Community 54 - "adapters.test.ts"
Cohesion: 0.15
Nodes (11): Pipeline cost and disagreement, Run 1: 2026-12-02, 20 stock photos, env, outDir, root, FIX, jev(), createAnthropicClient() (+3 more)

### Community 55 - "cache-headers.ts"
Cohesion: 0.13
Nodes (18): Props, Switch(), CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders() (+10 more)

### Community 56 - "messages"
Cohesion: 0.17
Nodes (20): BrowseView(), BrowseViewProps, CityMap, Check(), FilterDialog(), Props, useMediaQuery(), Wall() (+12 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.18
Nodes (8): GeoResult, jpeg(), fake-indexeddb@^6.2.8, @testing-library/jest-dom@^8.0.0, @testing-library/react@16.3.3, fake-indexeddb, @testing-library/jest-dom, @testing-library/react

### Community 58 - "settle.ts"
Cohesion: 0.23
Nodes (11): cacheTags(), setStatus(), Agreement, decideSettle(), ReviewReason, settle(), SettleDecision, SettleInput (+3 more)

### Community 59 - "types.ts"
Cohesion: 0.18
Nodes (11): ADR-0005, sleep(), TriageOutcome, JudgementOutput, judgementOutputSchema, ModelErrorKind, ModelImage, triageOutputSchemaForLlm (+3 more)

### Community 60 - "[id]/actions.ts"
Cohesion: 0.40
Nodes (10): field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), requireOwner(), applyOverrides() (+2 more)

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 62 - "review/[id]/page.tsx"
Cohesion: 0.16
Nodes (19): Detail(), DONE, ERRORS, Facts(), metadata, pct(), ReviewDetailPage(), SelectField() (+11 more)

### Community 64 - "serverEnv"
Cohesion: 0.16
Nodes (18): GET(), POST(), body, PATCH(), POST(), register(), privateNoStore(), g (+10 more)

### Community 65 - "next"
Cohesion: 0.19
Nodes (12): CapturePage(), GuardedCapture(), metadata, metadata, OwnerHome(), OwnerPage(), isOwner(), isOwnerToken() (+4 more)

### Community 66 - "prompts.ts"
Cohesion: 0.20
Nodes (9): L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, taxonomyText, CAPTION_MAX_CHARS, JOKE_MAX_CHARS, JudgeInput, ATTRIBUTES, FAMILY_DESCRIPTIONS (+1 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "src/feedback.ts"
Cohesion: 0.12
Nodes (19): State, Turnstile, Window, ADR-0009, BODY_MAX, clean(), DISPLAY_NAME_MAX, ModerationItem (+11 more)

### Community 70 - "(owner)/layout.tsx"
Cohesion: 0.38
Nodes (4): metadata, RootLayout(), viewport, PwaProvider()

### Community 71 - "sign-in/actions.ts"
Cohesion: 0.18
Nodes (14): POST(), STATUS, signIn(), SignInState, metadata, SignInPage(), SignInForm(), clientIp() (+6 more)

### Community 72 - "notes/[id]/page.tsx"
Cohesion: 0.22
Nodes (15): Detail(), generateMetadata(), NotePage(), Props, categoryLabel(), imgSrcSet(), placeName(), Tile() (+7 more)

### Community 73 - "filters.ts"
Cohesion: 0.18
Nodes (17): GET(), cachedMapFeed(), BBox, first(), oneOf(), PARAM, ParamSource, parseBBox() (+9 more)

### Community 74 - "public-data.ts"
Cohesion: 0.21
Nodes (15): GET(), GET(), generateMetadata(), Browse(), Home(), publicShortLived(), isLocale(), cachedNeighbourhoods() (+7 more)

### Community 75 - "database"
Cohesion: 0.28
Nodes (13): approve(), done(), merge(), reject(), saveRoadmap(), FeedbackModerationPage(), metadata, Moderation() (+5 more)

### Community 76 - "[lang]/feedback/page.tsx"
Cohesion: 0.20
Nodes (13): Board(), boardHref(), cachedBoard(), FeedbackPage(), Form(), one(), Props, SuggestionForm() (+5 more)

### Community 77 - "i18n/index.ts"
Cohesion: 0.19
Nodes (9): generateMetadata(), PublicLayout(), viewport, LocaleSwitch(), CATALOGUES, LOCALES, el, en (+1 more)

### Community 78 - "lib/feedback.ts"
Cohesion: 0.31
Nodes (11): GET(), POST(), readCookie(), SUGGESTIONS_TAG, VOTER_COOKIE, voterCookieHeader(), voterId(), createTurnstileVerifier() (+3 more)

### Community 79 - "main.ts"
Cohesion: 0.18
Nodes (9): anthropic, { db, pool }, env, health, queue, redis, worker, PRODUCT_NAME (+1 more)

### Community 80 - "feedback.int.test.ts"
Cohesion: 0.24
Nodes (9): approveSuggestion(), approved(), deps(), freshIp(), vote(), votesOf(), listModeration(), setStatus() (+1 more)

### Community 81 - "vote-button.tsx"
Cohesion: 0.33
Nodes (7): emit(), listeners, loadVotes(), useVoted(), VoteButton(), toggle(), voted

### Community 82 - "suggestion-card.tsx"
Cohesion: 0.53
Nodes (3): SuggestionCard(), formatDate(), BoardItem

## Knowledge Gaps
- **35 isolated node(s):** `ADR-0010`, `ADR-0007`, `ADR-0001`, `ADR-0007`, `../../tsconfig.base.json` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 468 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `serverEnv`, `capture-screen.tsx`, `src/feedback.ts`, `web/package.json`, `(owner)/layout.tsx`, `sign-in/actions.ts`, `notes/[id]/page.tsx`, `public-data.ts`, `database`, `[lang]/feedback/page.tsx`, `i18n/index.ts`, `lib/feedback.ts`, `city-map.tsx`, `cache-headers.ts`, `messages`, `[id]/actions.ts`, `devDependencies`, `review/[id]/page.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **What connects `ADR-0010`, `ADR-0007`, `ADR-0001` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Foundation Design Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.05587808417997097 - nodes in this community are weakly interconnected._
- **Why does `react` connect `next` to `capture-screen.tsx`, `src/feedback.ts`, `web/package.json`, `(owner)/layout.tsx`, `sign-in/actions.ts`, `notes/[id]/page.tsx`, `public-data.ts`, `database`, `[lang]/feedback/page.tsx`, `city-map.tsx`, `vote-button.tsx`, `cache-headers.ts`, `messages`, `devDependencies`, `review/[id]/page.tsx`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `migrate.int.test.ts` to `publicSeeder`, `review.spec.ts`, `devDependencies`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `Local Dev Services` be split into smaller, more focused modules?**
  _Cohesion score 0.05110336817653891 - nodes in this community are weakly interconnected._