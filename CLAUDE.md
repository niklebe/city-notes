# city-notes

A public, comedic gallery of a city's everyday infrastructure problems. One deployment serves one City Entry of `cities.config.ts`; the shipped `athens` entry is ParoAdy, in Greek ΠαρΟδία (Athens and Attica, Greek and English). The Owner records each problem as a City Note from a phone PWA. A worker runs a layered Analysis (L0 checks, L1 Jev Triage, L2 Sonnet Judgement, L3 agreement) that sets the Category and writes a short Caption in each Site Language; the Owner's Remark takes its place when there is one (ADR 0025). Viewers browse the results as a photo wall and a map, and suggest roadmap items on a moderated feedback board. Map and visualisation quality is a first-class goal.

**Status: foundation being built.** The OpenSpec change `redefine-project-foundation` resets the definition and lays the first code. The pre-OpenSpec plan is archived in `docs/archive/` (reference only).

## Stack
Decided in `docs/adr/` and `openspec/changes/redefine-project-foundation/design.md`.
- **Repo**: one pnpm workspace: `apps/web`, `apps/worker`, `packages/core` (ADR 0001)
- **Cities**: nothing in product code names a city or a language; both come from `cities.config.ts`, `cities/<id>/` and the language packs, selected by the required `CITY` setting (ADR 0018). Core functions take the City as a parameter; only entry points read `CITY`
- **Local**: `docker compose up --watch` runs the whole system from `compose.yaml`, configured only by the root `.env` (copy `.env.example`); a new variable goes into the env schema, its compose service and `.env.example` (ADR 0013)
- **Web**: Next.js PWA (Owner capture and review, public wall/map, feedback board), self-hosted on a shared Hetzner app server behind a Cloudflare Tunnel, managed by Coolify on its own small server, with images built by GitHub Actions and promoted from `staging` to `main` (ADR 0001, 0020, 0021, 0022)
- **Worker**: BullMQ on Redis (AOF, `noeviction`); staged jobs `ingest → triage → judge → settle`; Postgres status is the truth (ADR 0003)
- **Database**: Postgres + PostGIS via Drizzle ORM, single system of record (ADR 0002); append-only Triage/Judgement plus Override columns (ADR 0004)
- **Images**: private Hetzner Object Storage bucket, fixed WebP variants served through `/img/{id}/{w}.webp` (ADR 0007)
- **Map**: MapLibre GL via react-map-gl, maptoolkit.org basemap behind a configurable style URL (ADR 0008)
- **Analysis**: L1 Jev `jev-1.14.0` (fallback `claude-haiku-5-5`), L2 `claude-sonnet-5-5` structured output, all behind provider-agnostic adapters (ADR 0005); closed, versioned Taxonomy and Attributes (ADR 0006)
- **Feedback board**: anonymous Suggestions and Votes, Turnstile, Owner moderation (ADR 0009)
- **Auth**: nothing home-grown (ADR 0014): Better Auth for the one Owner account (email and password, sessions in Postgres, created by an operator command), Hono's bearer-auth on the internal route
- **Design**: Utopia fluid type/space scales (`apps/web/app/styles/utopia.css`, generated) for all layout and style; Radix Primitives for interactive components (ADR 0010)

## Where knowledge lives
- `GLOSSARY.md`: domain terms (City Note, Remark, Triage, Judgement, ...). Use them, and avoid the synonyms each entry lists. "Sighting", "Note" and "Tone" are retired.
- `docs/adr/`: lasting decisions. Flag any contradiction explicitly instead of overriding silently.
- `openspec/specs/`: how the app behaves (the source of truth once changes are archived). Artifact rules live in `openspec/config.yaml`.
- `README.md`: what the project is, its services, quickstart, deployment summary and the docs index. Each of `apps/web/`, `apps/worker/` and `packages/core/` has a `README.md` covering that directory's role, layout, configuration and commands.
- `docs/development.md`: local setup, checks and tests, generated files, paid scripts, troubleshooting and workflow. Update it when a command, env variable or setup step changes.
- `TESTING.md`: the Evaluation of the Analysis (Evaluation Set, `pnpm eval:export` / `eval:run`, reading the report and the Captions). Run one before shipping a prompt, model or Taxonomy change.
- `docs/architecture.md`: how the services and packages fit together and the path of a City Note. Update it when that flow changes.
- `DEPLOYMENT.md`: the Owner's step-by-step deploy guide (Hetzner, Coolify, Cloudflare, GitHub, promotion, rollback).
- `docs/operations.md`: sizing, secrets, Owner account, restore and device-test checklists.
- `cities.config.ts`: the City Entries and the language definitions. `cities/<id>/`: each city's data files; `cities/athens/README.md` covers the boundary sources and licences, `cities/athens/landing-page-copy.md` holds the Owner's draft landing text.
- `docs/archive/`: the pre-OpenSpec plan (old ADRs, wayfinder tickets, the old Analysis contract and glossary, the UI prototype `prototypes/ui-direction.html`, variant C chosen). Reference only, never binding.

## Code navigation: graphify first
Once `graphify-out/` exists, it holds a knowledge graph of the repo. Use it to keep token use low.
- Start every codebase question with `graphify query "<question>"`, then narrow with `graphify explain "<concept>"`, `graphify path "<A>" "<B>"`, or `graphify section "<heading>"` for a Markdown section. Read raw files only at the lines the graph located. Put this rule in every subagent prompt that explores code.
- Read `graphify-out/GRAPH_REPORT.md` only for architecture review.
- After changing code, run `graphify update .`. The large `graph.json` diff it produces is expected.
- No graph yet (docs-only repo): build the first one with `/graphify .` once code lands. Until then, use plain search.

## Development workflow: OpenSpec
All new or changed behaviour starts as a change under `openspec/changes/`:
1. **Shape**: `openspec-explore` to think through an open question, then `openspec-propose` to write the proposal, design, delta specs and tasks. Revise with `openspec-update-change`. For a visual change, `design-propose <goal>` comes first: it mocks the change up in FigCraft from the running app, revises it from the Owner's comments, and runs `openspec-propose` with the approved mockups.
2. **Build**: `openspec-apply-change`.
3. **Check**: `openspec-verify-change`.
4. **Close**: `openspec-archive-change` folds the delta specs into `openspec/specs/`. Use `openspec-sync-specs` to sync without archiving.

Use the `openspec` skill when unsure where a change stands or what comes next. Once `openspec-verify-change` passes, archive the change and commit the archive and synced specs without waiting to be asked.

A decision that outlives one change also gets an ADR in `docs/adr/` (short, numbered, one paragraph: the decision, the alternatives rejected, the cost). A new domain term goes in `GLOSSARY.md`.

## Testing
**Never more than 100 tests.** This is a standing limit from the Owner, for every change and every session. A test is one executed case, so each `it.each` row counts. Caps: unit 44, integration 44, e2e 12 (100 together). `scripts/check-test-budget.mjs` runs as part of `pnpm test` and as `pnpm test:budget`; only the Owner may raise a cap or the total.

Writing tests:
- Write none by default. Verify a change by running a command or observing the app.
- A test must protect against one of: (1) data loss, corruption or a bad migration; (2) private or unpublished data shown, or an auth bypass; (3) paid API calls repeated or unbounded; (4) a main journey broken (capture, browse wall and details, map, review, feedback, sign-in).
- Not tested: wording and translations, styling and layout, input validation case by case, behaviour of libraries, dashboard counters, one test per spec scenario.
- At most 3 new tests per change. When a group is full, a new test replaces one.
- Never fold cases into one test body to stay under a cap. The exception is a table that states one rule (such as the settle decision, or "every Owner route refuses").

Running tests (2 workers at most, one heavy process at a time):
- While working: only the affected files.
- Before a commit: `pnpm lint`, `pnpm typecheck`, `pnpm run test --maxWorkers=2`; the affected integration or e2e files only if the change touches what they cover.
- Before `staging:main`: everything.

## Git workflow
- Commit directly to `staging`, the default branch: OpenSpec planning, implementation and archives alike. Never commit to `main`, and don't open pull requests unless asked. CI builds the images on `staging` (ADR 0022).
- Promotion to production is `git push origin staging:main`, a fast-forward that CI then deploys. Do it only when the Owner asks.
- Every `openspec-apply-change` runs in its own worktree (`git worktree add ../city-notes-<change> -b <change> staging`), never in the main checkout, because other sessions may be working there at the same time. Merge it back into `staging` locally and remove the worktree afterwards.
- To run the app from a worktree, or beside another session, start [a second stack](docs/development.md#a-second-stack) (own `.env`, project name and ports) and remove it with `down -v` afterwards. Never stop a stack you did not start.

## Finishing a task
Always, without waiting to be asked:
- Commit the work with a clear message.
- Check the `@feature` tags on every file the task touched.
- Update `DEPLOYMENT.md` when a deploy step, service, image or variable changes.
- Delete temp files, merged or throwaway local and remote branches (including `research/*`) and stale worktrees.
- Recommend the next step: the next OpenSpec skill for the open change, or the open question to explore next.

## Feature tags
Every code file you create or edit carries one `@feature` comment line per feature it serves, so all code for a feature is one grep away (`grep -rn "@feature City Note Capture" .`).
- Format, in the file's top comment: `// @feature City Note Capture (city-note-capture)`. The name is a Title Case feature name: reuse an existing one (grep `@feature` first), use `GLOSSARY.md` terms, and follow it with the OpenSpec capability (the folder under `openspec/specs/`).
- Shared code lists every feature that uses it. When new work reuses a file, add that work's tag to the file.
- Files that cannot hold comments (JSON, generated) are exempt.

## Tool docs
- For every dev tool, library or service you use (Next.js, MapLibre, BullMQ, Coolify, PostGIS, the vision LLM API, etc.), search for its LLM-specific docs (`llms.txt` / `llms-full.txt`, "docs for AI" pages, MCP docs servers) before relying on memory.
- Download what you find into `docs/vendor/<tool>/`, with the source URL and fetch date at the top of each file, and add a pointer to it in the index below.
- Read the local copy first when working with that tool.

### Vendored docs index

<!-- one line per tool: - [<tool>](docs/vendor/<tool>/) — what it covers, version -->

All fetched 2026-12-01 unless noted. Each folder holds the tool's `llms.txt` (as `llms-index.md`, listing further pages to fetch on demand) plus the pages this project uses.

- [Anthropic Claude API](docs/vendor/anthropic/): vision, structured outputs, multilingual support, models (incl. `model-sonnet-5-5.md`, `model-haiku-5-5.md`), pricing, errors, rate limits, batch, TypeScript SDK; from platform.claude.com
- [Next.js](docs/vendor/nextjs/): v16.4. Installation, project structure, route handlers, mutating data (Server Actions), caching and `revalidateTag`, cookies/headers, metadata and OG images, manifest, parallel and intercepting routes and `default.js` (fetched 2026-12-09), `after` (fetched 2026-12-16; best-effort, runs even after `redirect`), `proxy` (formerly middleware), standalone output, PWA, self-hosting, i18n, env vars, Vitest/Playwright, v16 upgrade guide
- [Better Auth](docs/vendor/better-auth/) (fetched 2026-12-02, 1.7.x): installation, Next.js integration, email and password, rate limiting and client IP, sessions, cookies, database and Drizzle adapter, CLI, server API, options, security, plugins (admin, test utils, passkey, 2FA)
- [Hono](docs/vendor/hono/) (fetched 2026-12-02): the bearer-auth middleware and running Hono inside Next.js; only used to guard the internal revalidation route
- [BullMQ](docs/vendor/bullmq/): connections, queues, workers, concurrency, rate limiting (fetched 2026-12-02), graceful shutdown, stalled jobs, job ids, delayed jobs, job schedulers (repeatable), retries/backoff, auto-removal, going to production, idempotent and process-step patterns
- [Bull Board](docs/vendor/bull-board/) (fetched 2026-12-02): the official Docker image, the standalone CLI and its variables, read-only mode, basic auth, production checklist
- [Drizzle ORM](docs/vendor/drizzle/): Postgres get-started, schema declaration, pg column types, custom types, PostGIS geometry guide, extensions, indexes, views, migrations and drizzle-kit generate/migrate/custom, `sql` operator, select/insert/update/transactions, dynamic queries, drizzle-zod. Note: the `/docs/pg/*` links in `llms-index.md` are dead; the live pages are unprefixed (`/docs/select`)
- [PostGIS and Postgres search](docs/vendor/postgis/): ST_Contains/Intersects/DWithin/Distance/MakeEnvelope/MakePoint/SetSRID/AsGeoJSON, data management and spatial queries (no llms.txt; HTML converted), plus Postgres text-search controls and indexes, `unaccent`, `pg_trgm`, and admin functions (advisory locks)
- [MapLibre GL JS and react-map-gl](docs/vendor/maplibre/): Map, GeoJSONSource, AttributionControl, clustering examples, large-data guide; react-map-gl (maplibre) Map, Source, Layer, Popup, Marker (fetched 2026-12-02), what's new; installation and `setWorkerUrl` (fetched 2026-12-02: MapLibre 6 under a bundler must set the worker URL, see `apps/web/lib/maplibre-worker.ts`)
- [maptoolkit.org](docs/vendor/maptoolkit/): the LLM-written `llms-index.md` (styles, endpoints, mandatory attribution, no proxying allowed), quick start, MapLibre integration, vector tiles, data privacy
- [Jev (TypeSafe)](docs/vendor/jev/): official TypeSafe docs (introduction, quickstart, System One, state, primitives Choice/Noul, images with the `TypeSafe-Danger-Zone-Images: true` opt-in and PNG/JPEG only, models, errors, probability routing, parallel questions) the independent jevmodel.org notes (`jevmodel-*`: 1.14 release, API docs, pricing), and the thejevai.com gateway used for L1 until its credit runs out (`thejevai-*` docs, pricing, models; **`thejevai-gateway-notes.md`** has the verified image request format)
- [Cloudflare](docs/vendor/cloudflare/): Tunnel (get started, routing, run parameters, tokens), Turnstile (get started, client rendering, server-side validation, testing keys), Cache (Cache-Control, CDN-Cache-Control, default behaviour, cache rules incl. bypass on cookie), HTTP headers (`CF-Connecting-IP`), Access service tokens (fetched 2026-12-09), cache purge by prefix and by URL plus the purge API (`api-cache-purge-notes.md`, fetched 2026-12-15)
- [Hetzner Object Storage](docs/vendor/hetzner-object-storage/): overview, supported S3 actions, FAQs (general, buckets/objects, credentials), creating buckets and keys, using S3 libraries, lifecycle rules (no llms.txt for this section; pages from docs.hetzner.com)
- [Coolify](docs/vendor/coolify/): Dockerfile build pack, env vars, health checks, rolling updates, GitHub auto-deploy and app, Postgres, Redis, database backups, Cloudflare Tunnels, S3, servers; destinations (overview, create, manage), adding a remote server, the build and deployment model, Docker Image apps (`docs-deploy-your-first-app-docker-image.md`), deploy webhooks and the deploy API (POST `/api/v1/deploy`), API tokens (fetched 2026-12-09)
- [Serwist](docs/vendor/serwist/): Next.js PWA service worker: getting started (webpack), Turbopack guide, configuring, core `Serwist` class (no llms.txt; HTML converted)
- [Utopia](docs/vendor/utopia/): fluid type scales, fluid space palette (designing and painting with it), modular scales, the type/space/grid calculators, and the `utopia-core` README (the generator behind `utopia.css`) (no llms.txt; HTML converted)
- [Radix Primitives](docs/vendor/radix/): introduction, getting started, styling, animation, accessibility; Dialog, Toggle Group, Select, Toast, Popover, Tabs, Checkbox, Slider, Dropdown Menu, Tooltip, Collapsible, Toggle (the last four fetched 2026-12-15) (no llms.txt; HTML converted)
- [exifr](docs/vendor/exifr/): the library README (no llms.txt), fetched 2026-12-02: bundles (`lite`), supported formats (no WebP), `pick` and `reviveValues` options
- [Docker Compose](docs/vendor/docker-compose/): file watch, startup order, variable interpolation and `.env` syntax, `develop` and `services` reference
- [Nominatim](docs/vendor/nominatim/) (fetched 2026-12-02): reverse API, output formats, the public server's usage policy (1 request/s, identifying User-Agent, attribution, no autocomplete or systematic queries) and OSMF's geocoding guideline on storing results (no llms.txt; HTML converted)
- [Docker](docs/vendor/docker/): `docker buildx imagetools create`, which adds the `main` tag to an existing image without rebuilding (fetched 2026-12-09)
- [GitHub](docs/vendor/github/): working with the Container registry (GHCR) for the published images (fetched 2026-12-09)
- [FigCraft](docs/vendor/figcraft/) (fetched 2026-12-10, 0.20.0; no llms.txt): the MCP server reference (`mcp.md`: tools, confining file access, visual verification with `compare_design`), the CLI reference (`cli.md`), and `commands-design-review.md`, the `design.audit`, `inspect.compare`, `inspect.contrast`, import and variable commands; the design-propose skill (`.claude/skills/design-propose/`) has its own verified steps in `reference/figcraft.md`
- [axe-core](docs/vendor/axe-core/) (fetched 2026-12-10; no llms.txt): the `@axe-core/playwright` README (`AxeBuilder`, `withTags`, `include`/`exclude`, `analyze`), used by the design review capture
- [Photon](docs/vendor/photon/) (fetched 2026-12-15; no llms.txt): komoot's OpenStreetMap geocoder used for the Owner's place search: the README (public server terms), the API reference (`api-v1.md`: `q`, `lat`/`lon` bias, `bbox`, `limit`, `lang`, `layer`) and `public-server-notes.md` (observed: CORS, `lang` only `default`/`de`/`en`/`fr`)
- [Lucide](docs/vendor/lucide/) (fetched 2026-12-15): `llms-index.md` (the llms.txt) and the `lucide-react` guide; the icon set for the header, menu, toolbar, tags and taxonomy icons
- [Next.js fonts](docs/vendor/nextjs/docs-app-api-reference-components-font.md) (fetched 2026-12-15): `next/font` self-hosting, subsets, `variable` (for the plate's condensed face)
- [sharp](docs/vendor/sharp/) (fetched 2026-12-16, 0.35; no llms.txt, HTML converted): `api-resize.md` (resize kernels incl. `nearest`, `extract`), `api-composite.md` (operations such as rotate and extract run before composite, so compose in a second pipeline), `api-output.md` (`jpeg`, `webp`, metadata), `api-operation.md` (`rotate`); used by the photo pipeline and Blur
