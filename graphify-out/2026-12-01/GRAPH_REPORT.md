# Graph Report - city-notes  (2026-12-01)

## Corpus Check
- Corpus is ~17,070 words - fits in a single context window. You may not need a graph.

## Summary
- 479 nodes · 662 edges · 24 communities (19 shown, 5 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 88 edges (avg confidence: 0.89)
- Token cost: 214,200 input · 0 output

## Community Hubs (Navigation)
- Foundation Design Decisions
- Project Workflow And Conventions
- Layered Analysis And Overrides
- Public Wall And Map
- Next.js Web App Shell
- Local Dev Services
- Lint And Build Tooling
- Env Validation And Entrypoints
- Images Feedback And Freshness
- Web TypeScript Config
- Core Package Manifest
- Shared TypeScript Base
- Worker Package Manifest
- OpenSpec Config
- Root Workspace Scripts
- Basemap Decision
- Worker TS Config
- Core TS Config
- Prettier Config
- Graphify Nudge Hook
- Web Entrypoint
- Worker Entrypoint
- Workspace Packages
- Internationalisation

## God Nodes (most connected - your core abstractions)
1. `Glossary` - 28 edges
2. `CLAUDE.md project instructions` - 20 edges
3. `City Note Analysis Spec Delta` - 20 edges
4. `compilerOptions` - 16 edges
5. `compilerOptions` - 14 edges
6. `Proposal: redefine-project-foundation` - 13 edges
7. `City Note Capture Spec Delta` - 12 edges
8. `Platform Infrastructure Spec Delta` - 12 edges
9. `Browse Map and List Spec Delta` - 11 edges
10. `scripts` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Next.js version has breaking changes; read node_modules/next/dist/docs` --semantically_similar_to--> `Vendored LLM-specific tool docs (docs/vendor)`  [INFERRED] [semantically similar]
  apps/web/AGENTS.md → CLAUDE.md
- `Closed versioned Taxonomy decision` --rationale_for--> `Origin`  [INFERRED]
  docs/adr/0006-closed-versioned-taxonomy-and-attributes.md → GLOSSARY.md
- `Nullable Override columns on city_note` --implements--> `Override`  [INFERRED]
  docs/adr/0004-append-only-triage-and-judgement-with-override-columns.md → GLOSSARY.md
- `Staged BullMQ jobs ingest→triage→judge→settle` --implements--> `Analysis`  [INFERRED]
  docs/adr/0003-postgres-status-is-truth-staged-disposable-jobs.md → GLOSSARY.md
- `Attributes v1 (9 yes/no/unsure)` --implements--> `Attribute`  [INFERRED]
  docs/adr/0006-closed-versioned-taxonomy-and-attributes.md → GLOSSARY.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Layered Analysis pipeline L0-L3** — docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l0_deterministic_checks, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_jev_l1, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_claude_sonnet_l2, docs_adr_0005_layered_analysis_jev_second_opinion_sonnet_owns_category_l3_agreement_check, glossary_triage, glossary_judgement [EXTRACTED 1.00]
- **Single-server Coolify stack components** — docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_hetzner_server, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_coolify, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_cloudflare_tunnel, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_web_app, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_worker, docs_adr_0001_single_server_on_coolify_behind_cloudflare_tunnel_redis_aof_noeviction, docs_adr_0002_postgis_postgres_as_single_system_of_record_postgres_postgis [EXTRACTED 1.00]
- **Generated fields overridable by the Owner** — glossary_override, glossary_category, glossary_severity, glossary_ridiculousness, glossary_caption, glossary_joke, glossary_attribute [EXTRACTED 1.00]
- **Staged Analysis flow ingest-triage-judge-settle** — openspec_changes_redefine_project_foundation_design_d6_staged_pipeline, openspec_changes_redefine_project_foundation_design_jev_l1_adapter, openspec_changes_redefine_project_foundation_design_sonnet_l2_judgement, openspec_changes_redefine_project_foundation_design_d8_taxonomy_v1, openspec_changes_redefine_project_foundation_design_sweep_job, openspec_changes_redefine_project_foundation_design_daily_l2_cap [EXTRACTED 1.00]
- **Five new capabilities of redefine-project-foundation** — openspec_changes_redefine_project_foundation_proposal_platform_infrastructure, openspec_changes_redefine_project_foundation_proposal_city_note_capture, openspec_changes_redefine_project_foundation_proposal_city_note_analysis, openspec_changes_redefine_project_foundation_proposal_browse_map_and_list, openspec_changes_redefine_project_foundation_proposal_feedback_board [EXTRACTED 1.00]
- **Cloudflare edge caching and privacy safety** — openspec_changes_redefine_project_foundation_design_cloudflare_tunnel, openspec_changes_redefine_project_foundation_design_d4_private_bucket_images, openspec_changes_redefine_project_foundation_design_d12_caching, openspec_changes_redefine_project_foundation_design_d13_owner_auth [INFERRED 0.85]
- **Layered Analysis L0-L3 flow** — openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l0_deterministic_checks, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l1_triage, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l2_detailed_judgement, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_l3_agreement_check [EXTRACTED 1.00]
- **City Note upload to publication flow** — openspec_changes_redefine_project_foundation_specs_city_note_capture_spec_upload_creates_city_note, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_status_lifecycle, openspec_changes_redefine_project_foundation_specs_city_note_analysis_spec_layered_analysis_pipeline, openspec_changes_redefine_project_foundation_specs_browse_map_and_list_spec_public_visibility_rule [INFERRED 0.85]
- **Image storage and delivery** — openspec_changes_redefine_project_foundation_specs_city_note_capture_spec_image_variants, openspec_changes_redefine_project_foundation_specs_platform_infrastructure_spec_object_storage, openspec_changes_redefine_project_foundation_specs_platform_infrastructure_spec_originals_private_variants_public, openspec_changes_redefine_project_foundation_specs_platform_infrastructure_spec_cache_policy [INFERRED 0.85]

## Communities (24 total, 5 thin omitted)

### Community 0 - "Foundation Design Decisions"
Cohesion: 0.06
Nodes (40): Design: redefine-project-foundation, Cloudflare Tunnel, D13 Owner authentication (OWNER_SECRET, HMAC cookie, rate limit), D14 Feedback board abuse controls (Turnstile, voter_id cookie), D17 New ADR set 0001-0009, D8 Taxonomy v1, families and Attributes v1, D9 Data model (city_note, triage, judgement, suggestion tables), Daily L2 cap (Redis counter, next-day delay) (+32 more)

### Community 1 - "Project Workflow And Conventions"
Cohesion: 0.06
Nodes (38): Next.js agent rules (apps/web AGENTS.md), CLAUDE.md project instructions, docs/archive pre-OpenSpec plan (reference only), Commit directly to main git workflow, pnpm workspace (apps/web, apps/worker, packages/core), OpenSpec change redefine-project-foundation, Rediculous Athens, CF-Connecting-IP header (+30 more)

### Community 2 - "Layered Analysis And Overrides"
Cohesion: 0.08
Nodes (44): public_city_note view, coalesce(override, generated) public reads, ADR 0004 Append-only Triage and Judgement with Override columns, Nullable Override columns on city_note, claude-haiku-5-5 (L1 fallback), claude-sonnet-5-5 (L2 Judgement model), ADR 0005 Layered Analysis: Jev second opinion, Sonnet owns Category, Jev jev-1.14.0 (L1 Triage model) (+36 more)

### Community 3 - "Public Wall And Map"
Cohesion: 0.07
Nodes (28): Interactive map (MapLibre, maptoolkit.org tiles, clustering), maptoolkit.org vector tiles, Browse Map and List Spec Delta, Attributes (closed, versioned yes/no/unsure set), Caption and Joke (bilingual, natively written), Hide without deleting, L0 deterministic checks, L1 triage (+20 more)

### Community 4 - "Next.js Web App Shell"
Cohesion: 0.06
Nodes (36): metadata, nextConfig, dependencies, next@16.4.6, @ra/core@workspace:*, react@19.3.0, react-dom@19.3.0, server-only@^0.0.1 (+28 more)

### Community 5 - "Local Dev Services"
Cohesion: 0.05
Nodes (41): AWS_ACCESS_KEY_ID, AWS_DEFAULT_REGION, AWS_SECRET_ACCESS_KEY, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, ROOT_ACCESS_KEY_ID, ROOT_SECRET_ACCESS_KEY (+33 more)

### Community 6 - "Lint And Build Tooling"
Cohesion: 0.08
Nodes (26): eslintConfig, devDependencies, eslint@^9, eslint-config-prettier@^10.1.9, @eslint/js@^9, prettier@^3.10.1, tsup@^9.0.0, tsx@^4.23.15 (+18 more)

### Community 7 - "Env Validation And Entrypoints"
Cohesion: 0.11
Nodes (16): register(), serverEnv(), env, vitest@^5.1.2, CommonEnv, commonEnvSchema, EnvError, parseEnv() (+8 more)

### Community 8 - "Images Feedback And Freshness"
Cohesion: 0.10
Nodes (18): Image variants (WebP 320/800/1600, EXIF stripped), Cloudflare Turnstile, Moderation before publication, Owner responses, Roadmap status, Feedback Board Spec Delta, Submit a Suggestion, Upvoting (+10 more)

### Community 9 - "Web TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Core Package Manifest"
Cohesion: 0.15
Nodes (14): dependencies, zod@^4.6.7, devDependencies, @types/node@^22, exports, @types/node, name, private (+6 more)

### Community 11 - "Shared TypeScript Base"
Cohesion: 0.13
Nodes (14): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noEmit, noImplicitOverride (+6 more)

### Community 12 - "Worker Package Manifest"
Cohesion: 0.15
Nodes (13): dependencies, @ra/core@workspace:*, @ra/core, name, private, scripts, build, dev (+5 more)

### Community 13 - "OpenSpec Config"
Cohesion: 0.20
Nodes (9): guidance, context, operations, apply, rules, design, proposal, tasks (+1 more)

### Community 14 - "Root Workspace Scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, format, format:check, lint, test, test:all (+2 more)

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

## Knowledge Gaps
- **25 isolated node(s):** `../../tsconfig.base.json`, `../../tsconfig.base.json`, `Next.js agent rules (apps/web AGENTS.md)`, `Commit directly to main git workflow`, `docs/archive pre-OpenSpec plan (reference only)` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 174 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CLAUDE.md project instructions` connect `Project Workflow And Conventions` to `Layered Analysis And Overrides`, `Basemap Decision`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `../../tsconfig.base.json`, `Next.js agent rules (apps/web AGENTS.md)` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Foundation Design Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.05587808417997097 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Env Validation And Entrypoints` to `Lint And Build Tooling`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `Project Workflow And Conventions` be split into smaller, more focused modules?**
  _Cohesion score 0.06294326241134751 - nodes in this community are weakly interconnected._
- **Why does `server-only` connect `Next.js Web App Shell` to `Env Validation And Entrypoints`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Layered Analysis And Overrides` be split into smaller, more focused modules?**
  _Cohesion score 0.0841813135985199 - nodes in this community are weakly interconnected._