# Graph Report - city-notes  (2026-12-02)

## Corpus Check
- 188 files · ~63,372 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 8, .css 5, .geojson 2)

## Summary
- 1187 nodes · 2379 edges · 71 communities (62 shown, 9 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 97 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `cd4ab1f3`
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
- main.ts
- Images Feedback And Freshness
- Web TypeScript Config
- core/package.json
- Shared TypeScript Base
- Worker Package Manifest
- OpenSpec Config
- schema.ts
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
- run-sample.ts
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
- ref_vitest
- jev.ts
- taxonomy.ts
- sign-in/actions.ts
- src/storage.ts
- anthropic.ts
- review.spec.ts
- adapters.test.ts
- ref_vitest
- [id]/page.tsx
- capture-screen.test.tsx
- settle.ts
- types.ts
- [id]/actions.ts
- sw.ts
- ~offline/page.tsx
- serverEnv
- capture/page.tsx
- prompts.ts
- rehearse-restore.sh script
- fallback.ts
- backup.sh
- layout.tsx

## God Nodes (most connected - your core abstractions)
1. `Glossary` - 28 edges
2. `ModelError` - 20 edges
3. `CLAUDE.md project instructions` - 20 edges
4. `City Note Analysis Spec Delta` - 20 edges
5. `cityNote` - 19 edges
6. `database()` - 18 edges
7. `serverEnv()` - 18 edges
8. `originalKey()` - 16 edges
9. `compilerOptions` - 16 edges
10. `next` - 15 edges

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

## Communities (71 total, 9 thin omitted)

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
Cohesion: 0.09
Nodes (22): dependencies, bullmq@6.7.10, idb@8.0.4, ioredis@^6.1.0, maplibre-gl@6.20.0, next@16.4.6, pg@^8.23.1, @ra/core@workspace:* (+14 more)

### Community 5 - "Local Dev Services"
Cohesion: 0.05
Nodes (41): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY (+33 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.05
Nodes (43): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2 (+35 more)

### Community 7 - "main.ts"
Cohesion: 0.07
Nodes (25): anthropic, { db, pool }, env, health, queue, redis, worker, CommonEnv (+17 more)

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

### Community 14 - "schema.ts"
Cohesion: 0.12
Nodes (14): ADR-0004, cityNoteStatus, district, judgementConfidence, locationSource, multiPolygon, publicCityNote, ridiculousness (+6 more)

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
Cohesion: 0.12
Nodes (24): isFilter(), metadata, Queue(), ReviewPage(), ActionResult, baseQuery(), blankToNull(), countReviewQueue() (+16 more)

### Community 25 - "run-sample.ts"
Cohesion: 0.11
Nodes (15): anthropic, BASE, { db, pool }, deps, dotenv, env, files, queue (+7 more)

### Community 26 - "migrate.int.test.ts"
Cohesion: 0.07
Nodes (29): globalSetup(), signInAsOwner(), TINY_JPEG, storage, nextConfig, envExample, CONFIG, lines (+21 more)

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
Cohesion: 0.10
Nodes (31): ATHENS_CENTRE, CaptureScreen(), LocState, PIN_REASON, PinMap, PinMapProps, ACCEPTED_TYPES, downscaleImage() (+23 more)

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
Cohesion: 0.13
Nodes (14): 1. Hetzner, 2. Coolify, 3. Cloudflare, 4. Verify (_check on go-live_), Deploy, Disaster recovery, Operations, Owner device tests (+6 more)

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
Cohesion: 0.20
Nodes (13): runStage(), attrs, ctx(), deps(), goodOutput, revalidated, runAll(), Script (+5 more)

### Community 43 - "Public visibility rule"
Cohesion: 0.40
Nodes (3): Hide without deleting, Status lifecycle (uploaded/analysing/published/needs-review/failed), Upload creates a City Note and queues processing

### Community 45 - "pipeline.int.test.ts"
Cohesion: 0.15
Nodes (21): ADR-0003, createAnalysisWorker(), HANDLERS, LIVE_STATES, pendingStage(), stageContext(), STUCK_AFTER_MS, sweep() (+13 more)

### Community 46 - "context.ts"
Cohesion: 0.23
Nodes (13): neighbourhood, StageContext, judge(), l2CapKey(), nextUtcDay(), reserveL2Call(), L1_SKIP_MODEL, retryable() (+5 more)

### Community 47 - "ref_vitest"
Cohesion: 0.15
Nodes (13): createDb(), Db, judgement, triage, ATHENS_BBOX, isInAthensArea(), moveLocation(), recomputePlace() (+5 more)

### Community 48 - "jev.ts"
Cohesion: 0.14
Nodes (15): classifyAnthropicError(), Answer, ATTRIBUTE_NO, ATTRIBUTE_YES, certainty(), classifyHttp(), call(), JEV_MAX_SIDE (+7 more)

### Community 49 - "taxonomy.ts"
Cohesion: 0.14
Nodes (17): ADR-0006, ATTRIBUTE_IDS, ATTRIBUTE_VALUES, BY_ID, CATEGORIES, categoriesOfOrigin(), Category, CategoryDef (+9 more)

### Community 50 - "sign-in/actions.ts"
Cohesion: 0.08
Nodes (31): signIn(), SignInState, metadata, SignInPage(), SignInForm(), clientIp(), setOwnerCookie(), probe() (+23 more)

### Community 51 - "src/storage.ts"
Cohesion: 0.06
Nodes (46): GET(), seedNote(), notFound(), serveVariant(), ADR-0007, variantKeyFor(), retryDelay(), ANALYSIS_MAX_SIDE (+38 more)

### Community 52 - "anthropic.ts"
Cohesion: 0.18
Nodes (9): createSonnetJudge(), Effort, PRICES, SELF_REPORTED, l2UserText(), judgementRuleViolation(), triageOutputSchemaForLlm, AttributeId (+1 more)

### Community 53 - "review.spec.ts"
Cohesion: 0.22
Nodes (6): { db, pool }, env, queue, redis, seeded, storage

### Community 54 - "adapters.test.ts"
Cohesion: 0.19
Nodes (8): env, outDir, root, FIX, jev(), createAnthropicClient(), createHaikuTriage(), createJevTriage()

### Community 55 - "ref_vitest"
Cohesion: 0.16
Nodes (14): body, PATCH(), CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders() (+6 more)

### Community 56 - "[id]/page.tsx"
Cohesion: 0.21
Nodes (14): Detail(), DONE, ERRORS, Facts(), metadata, pct(), ReviewDetailPage(), SelectField() (+6 more)

### Community 57 - "capture-screen.test.tsx"
Cohesion: 0.18
Nodes (8): GeoResult, jpeg(), fake-indexeddb@^6.2.8, @testing-library/jest-dom@^8.0.0, @testing-library/react@16.3.3, fake-indexeddb, @testing-library/jest-dom, @testing-library/react

### Community 58 - "settle.ts"
Cohesion: 0.17
Nodes (17): cityNote, cacheTags(), PipelineConfig, PipelineDeps, setStatus(), StageResult, StatusValue, DUPLICATE_RADIUS_M (+9 more)

### Community 59 - "types.ts"
Cohesion: 0.18
Nodes (9): ADR-0005, JudgementOutput, judgementOutputSchema, JudgementResult, JudgeModel, ModelErrorKind, Usage, CATEGORY_IDS (+1 more)

### Community 60 - "[id]/actions.ts"
Cohesion: 0.41
Nodes (11): field(), hide(), publish(), refreshPublic(), retry(), saveOverrides(), database(), requireOwner() (+3 more)

### Community 61 - "sw.ts"
Cohesion: 0.40
Nodes (4): serwist, WorkerGlobalScope, serwist@9.6.0, serwist

### Community 64 - "serverEnv"
Cohesion: 0.15
Nodes (16): GET(), POST(), POST(), register(), g, serverEnv(), analysisQueue(), g (+8 more)

### Community 65 - "capture/page.tsx"
Cohesion: 0.31
Nodes (8): CapturePage(), GuardedCapture(), metadata, metadata, OwnerHome(), OwnerPage(), requireOwnerPage(), react

### Community 66 - "prompts.ts"
Cohesion: 0.20
Nodes (9): L1_FALLBACK_SYSTEM_PROMPT, L2_SYSTEM_PROMPT, taxonomyText, CAPTION_MAX_CHARS, JOKE_MAX_CHARS, JudgeInput, ATTRIBUTES, FAMILY_DESCRIPTIONS (+1 more)

### Community 67 - "rehearse-restore.sh script"
Cohesion: 0.53
Nodes (4): counts(), psql(), rehearse-restore.sh script, restore.sh script

### Community 68 - "fallback.ts"
Cohesion: 0.32
Nodes (6): sleep(), TriageOutcome, triageWithFallback(), ModelImage, TriageModel, TriageResult

### Community 70 - "layout.tsx"
Cohesion: 0.38
Nodes (4): metadata, RootLayout(), viewport, PwaProvider()

## Knowledge Gaps
- **32 isolated node(s):** `ADR-0004`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `ADR-0003`, `ADR-0006` (+27 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 409 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `serverEnv` to `capture/page.tsx`, `capture-screen.tsx`, `web/package.json`, `layout.tsx`, `sign-in/actions.ts`, `ref_vitest`, `[id]/page.tsx`, `owner-review.ts`, `migrate.int.test.ts`, `[id]/actions.ts`, `devDependencies`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **What connects `ADR-0004`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _32 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Foundation Design Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.05587808417997097 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `migrate.int.test.ts` to `devDependencies`, `review.spec.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `prepareJevImage()` connect `jev.ts` to `adapters.test.ts`, `Operations`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `Local Dev Services` be split into smaller, more focused modules?**
  _Cohesion score 0.05110336817653891 - nodes in this community are weakly interconnected._