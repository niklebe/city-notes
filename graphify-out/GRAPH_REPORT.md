# Graph Report - city-notes  (2026-12-01)

## Corpus Check
- 110 files · ~32,433 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 8, .css 3, .example 1)

## Summary
- 739 nodes · 1206 edges · 45 communities (39 shown, 6 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 89 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Graph Freshness
- Built from commit: `215f7bad`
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
- Env Validation And Entrypoints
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
- owner.ts
- actions.ts
- cache-headers.ts
- City Note Capture Spec Delta
- Feedback Board Spec Delta
- devDependencies
- ADR 0001 Single server on Coolify behind Cloudflare Tunnel
- Browse Map and List Spec Delta
- Postgres with PostGIS, pg_trgm, unaccent
- ADR 0009 Moderated anonymous feedback board
- gen-utopia.mjs
- ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category
- ADR 0006 Closed versioned Taxonomy and Attributes
- ADR 0003 Postgres status is truth; staged disposable jobs
- Operations
- scripts
- next
- ADR 0007 Photos in private Hetzner bucket served through web app
- web/eslint.config.mjs
- Public visibility rule
- 0010-utopia-fluid-design-with-radix-primitives.md

## God Nodes (most connected - your core abstractions)
1. `Glossary` - 28 edges
2. `CLAUDE.md project instructions` - 20 edges
3. `City Note Analysis Spec Delta` - 20 edges
4. `vitest` - 17 edges
5. `compilerOptions` - 16 edges
6. `serverEnv()` - 14 edges
7. `compilerOptions` - 14 edges
8. `Proposal: redefine-project-foundation` - 13 edges
9. `City Note Capture Spec Delta` - 12 edges
10. `Platform Infrastructure Spec Delta` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Next.js version has breaking changes; read node_modules/next/dist/docs` --semantically_similar_to--> `Vendored LLM-specific tool docs (docs/vendor)`  [INFERRED] [semantically similar]
  apps/web/AGENTS.md → CLAUDE.md
- `Nullable Override columns on city_note` --implements--> `Override`  [INFERRED]
  docs/adr/0004-append-only-triage-and-judgement-with-override-columns.md → GLOSSARY.md
- `Versioned constants in packages/core` --conceptually_related_to--> `pnpm workspace (apps/web, apps/worker, packages/core)`  [INFERRED]
  docs/adr/0006-closed-versioned-taxonomy-and-attributes.md → CLAUDE.md
- `Postgres with PostGIS, pg_trgm, unaccent` --shares_data_with--> `Neighbourhood`  [INFERRED]
  docs/adr/0002-postgis-postgres-as-single-system-of-record.md → GLOSSARY.md
- `Postgres with PostGIS, pg_trgm, unaccent` --shares_data_with--> `Suggestion`  [INFERRED]
  docs/adr/0002-postgis-postgres-as-single-system-of-record.md → GLOSSARY.md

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

## Communities (45 total, 6 thin omitted)

### Community 0 - "Foundation Design Decisions"
Cohesion: 0.06
Nodes (40): Design: redefine-project-foundation, Cloudflare Tunnel, D13 Owner authentication (OWNER_SECRET, HMAC cookie, rate limit), D14 Feedback board abuse controls (Turnstile, voter_id cookie), D17 New ADR set 0001-0009, D8 Taxonomy v1, families and Attributes v1, D9 Data model (city_note, triage, judgement, suggestion tables), Daily L2 cap (Redis counter, next-day delay) (+32 more)

### Community 1 - "CLAUDE.md project instructions"
Cohesion: 0.18
Nodes (8): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, OpenSpec change redefine-project-foundation, Rediculous Athens, Athens unwalkable sidewalks / robots pitch, Landing page copy

### Community 2 - "Glossary"
Cohesion: 0.22
Nodes (18): Caption, Captured at, Category, City Note, District, Glossary, Hidden, Joke (+10 more)

### Community 3 - "City Note Analysis Spec Delta"
Cohesion: 0.22
Nodes (12): Attributes (closed, versioned yes/no/unsure set), Caption and Joke (bilingual, natively written), L1 triage, L2 detailed judgement, L3 agreement check, Layered Analysis pipeline (L0-L3), Owner Overrides, Owner review queue (+4 more)

### Community 4 - "web/package.json"
Cohesion: 0.13
Nodes (20): dependencies, bullmq@6.7.10, ioredis@^6.1.0, pg@^8.23.1, @ra/core@workspace:*, react@19.3.0, react-dom@19.3.0, server-only@^0.0.1 (+12 more)

### Community 5 - "Local Dev Services"
Cohesion: 0.05
Nodes (41): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY (+33 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.06
Nodes (40): devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, testcontainers@12.2.2, @testcontainers/postgresql@12.2.2, tsup@^9.0.0 (+32 more)

### Community 7 - "Env Validation And Entrypoints"
Cohesion: 0.09
Nodes (19): probe(), startHealthServer(), env, health, { pool }, redis, CommonEnv, commonEnvSchema (+11 more)

### Community 8 - "Images Feedback And Freshness"
Cohesion: 0.18
Nodes (10): Image variants (WebP 320/800/1600, EXIF stripped), Backups (daily, 14-day retention), Cache policy, Health checks, Database migrations before release, Object storage for photos (Hetzner Object Storage), Owner authentication (shared secret, signed cookie), Owner sessions can be revoked (+2 more)

### Community 9 - "Web TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "core/package.json"
Cohesion: 0.08
Nodes (28): dependencies, bullmq@6.7.10, drizzle-orm@0.45.4, ioredis@^6.1.0, pg@^8.23.1, zod@^4.6.7, devDependencies, drizzle-kit@0.31.11 (+20 more)

### Community 11 - "Shared TypeScript Base"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noEmit, noImplicitOverride (+6 more)

### Community 12 - "Worker Package Manifest"
Cohesion: 0.11
Nodes (20): dependencies, ioredis@^6.1.0, pg@^8.23.1, @ra/core@workspace:*, devDependencies, @types/pg@^8.23.1, ioredis, pg (+12 more)

### Community 13 - "OpenSpec Config"
Cohesion: 0.20
Nodes (9): guidance, context, operations, apply, rules, design, proposal, tasks (+1 more)

### Community 14 - "schema.ts"
Cohesion: 0.05
Nodes (54): ADR-0004, ADR-0007, @aws-sdk/client-s3@3.1183.0, createDb(), Db, cityNote, cityNoteStatus, district (+46 more)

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

### Community 24 - "owner.ts"
Cohesion: 0.08
Nodes (41): GET(), body, PATCH(), POST(), metadata, OwnerHome(), OwnerPage(), register() (+33 more)

### Community 25 - "actions.ts"
Cohesion: 0.10
Nodes (26): signIn(), SignInState, metadata, SignInPage(), SignInForm(), clientIp(), setOwnerCookie(), ADR-0001 (+18 more)

### Community 26 - "cache-headers.ts"
Cohesion: 0.09
Nodes (14): CACHE_IMMUTABLE, CACHE_PRIVATE, CACHE_PUBLIC, CACHE_RULES, CacheRule, nextHeaders(), OWNER_AND_WRITE_PATHS, nextConfig (+6 more)

### Community 27 - "City Note Capture Spec Delta"
Cohesion: 0.21
Nodes (10): L0 deterministic checks, Device location at capture, Installable PWA, Manual pin fallback, Optional Remark, Owner can correct Location, Photo capture, Photo downscaled on the phone (2048 px) (+2 more)

### Community 28 - "Feedback Board Spec Delta"
Cohesion: 0.21
Nodes (8): Cloudflare Turnstile, Moderation before publication, Owner responses, Roadmap status, Feedback Board Spec Delta, Submit a Suggestion, Upvoting, Cloudflare in front of all public traffic

### Community 29 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint@^9, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, eslint, @types/node (+3 more)

### Community 30 - "ADR 0001 Single server on Coolify behind Cloudflare Tunnel"
Cohesion: 0.27
Nodes (10): pnpm workspace (apps/web, apps/worker, packages/core), CF-Connecting-IP header, Cloudflare Tunnel, Coolify, ADR 0001 Single server on Coolify behind Cloudflare Tunnel, One Dockerfile with web and worker targets, Single Hetzner server, web (Next.js app) (+2 more)

### Community 31 - "Browse Map and List Spec Delta"
Cohesion: 0.24
Nodes (3): Interactive map (MapLibre, maptoolkit.org tiles, clustering), maptoolkit.org vector tiles, Browse Map and List Spec Delta

### Community 32 - "Postgres with PostGIS, pg_trgm, unaccent"
Cohesion: 0.27
Nodes (9): Redis with AOF and noeviction, ADR 0002 PostGIS Postgres as single system of record, Drizzle ORM, Greek search via snowball stemmer + trigram, Postgres with PostGIS, pg_trgm, unaccent, public_city_note view, Daily L2 cap Redis counter, coalesce(override, generated) public reads (+1 more)

### Community 33 - "ADR 0009 Moderated anonymous feedback board"
Cohesion: 0.27
Nodes (9): ADR 0009 Moderated anonymous feedback board, Feedback board, Cloudflare Turnstile server-side check, voter_id HTTP-only cookie, PK (suggestion_id, voter_id), Owner, Roadmap status, Suggestion, Viewer (+1 more)

### Community 34 - "gen-utopia.mjs"
Cohesion: 0.22
Nodes (7): utopia-core@1.6.0, CONFIG, lines, space, type, violations, utopia-core

### Community 35 - "ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category"
Cohesion: 0.33
Nodes (8): claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model), L3 agreement check, 10 L1 problem families, Provider-agnostic model adapter, Status

### Community 36 - "ADR 0006 Closed versioned Taxonomy and Attributes"
Cohesion: 0.28
Nodes (8): ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, Attributes v1 (9 yes/no/unsure), ADR 0006 Closed versioned Taxonomy and Attributes, Versioned constants in packages/core, Taxonomy v1 (20 Categories + other, unclassifiable), Attribute, Triage

### Community 37 - "ADR 0003 Postgres status is truth; staged disposable jobs"
Cohesion: 0.32
Nodes (7): Deterministic job id {noteId}:{stage}:{promptVersion}:{taxonomyVersion}, ADR 0003 Postgres status is truth; staged disposable jobs, Retry policy: 5 transient attempts, 1 content retry, Staged BullMQ jobs ingest→triage→judge→settle, Repeatable sweep job (requeue stuck >15 min), Analysis, Retired terms (Sighting, Note, Tone)

### Community 38 - "Operations"
Cohesion: 0.25
Nodes (7): Deploy, Disaster recovery, Operations, Owner device tests, Pipeline cost and disagreement, Production smoke test and cache safety, Secrets

### Community 39 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, gen:tokens, lint, start, typecheck

### Community 40 - "next"
Cohesion: 0.33
Nodes (3): metadata, next@16.4.6, next

### Community 41 - "ADR 0007 Photos in private Hetzner bucket served through web app"
Cohesion: 0.53
Nodes (5): L0 deterministic checks (variants, perceptual hash, quality, Neighbourhood), ADR 0007 Photos in private Hetzner bucket served through web app, /img/{id}/{w}.webp route with immutable Cache-Control, Private Hetzner Object Storage bucket, Fixed WebP variants 320/800/1600 (EXIF stripped)

### Community 42 - "web/eslint.config.mjs"
Cohesion: 0.40
Nodes (3): eslintConfig, eslint-config-next@16.4.6, eslint-config-next

### Community 43 - "Public visibility rule"
Cohesion: 0.40
Nodes (3): Hide without deleting, Status lifecycle (uploaded/analysing/published/needs-review/failed), Upload creates a City Note and queues processing

## Knowledge Gaps
- **29 isolated node(s):** `ADR-0001`, `../../tsconfig.base.json`, `ADR-0004`, `ADR-0003`, `ADR-0007` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 266 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `schema.ts` to `Lint And Build Tooling`, `Env Validation And Entrypoints`, `owner.ts`, `actions.ts`, `cache-headers.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `ADR-0001`, `../../tsconfig.base.json`, `ADR-0004` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Foundation Design Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.05587808417997097 - nodes in this community are weakly interconnected._
- **Why does `server-only` connect `owner.ts` to `web/package.json`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._
- **Why does `drizzle-orm` connect `schema.ts` to `core/package.json`, `cache-headers.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Local Dev Services` be split into smaller, more focused modules?**
  _Cohesion score 0.05110336817653891 - nodes in this community are weakly interconnected._