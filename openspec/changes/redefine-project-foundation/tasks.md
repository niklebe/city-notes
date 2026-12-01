# Tasks

Feature tags for code files: `@feature Platform Infrastructure (platform-infrastructure)`, `@feature City Note Capture (city-note-capture)`, `@feature City Note Analysis (city-note-analysis)`, `@feature Map And List Browsing (browse-map-and-list)`, `@feature Feedback Board (feedback-board)`.

## 1. Reset the project definition

- [x] 1.1 Move `docs/adr/0001–0005`, `docs/wayfinder/`, `docs/spec/`, `docs/prototypes/` and `GLOSSARY.md` into `docs/archive/` with `git mv`, and add `docs/archive/README.md` saying they are reference only. Verify: `git status` shows renames only, and no file outside `docs/archive/` links to the old paths (`grep -rn "docs/wayfinder\|docs/adr/000[1-5]" --exclude-dir=archive .` returns nothing).
- [x] 1.2 Write the new `GLOSSARY.md`. Terms: City Note, Remark, Owner, Viewer, Analysis, Triage (L1), Judgement (L2), Attribute, Category, Taxonomy, Origin, Severity, Ridiculousness, Caption, Joke, Override, Hidden, Location, Neighbourhood, District, Captured at, Uploaded at, Status, Suggestion, Vote, Roadmap status. Each term gets its _Avoid_ synonyms; "Sighting" and "Note" are listed as retired. Verify: every term used in the five spec files has an entry.
- [x] 1.3 Write ADRs 0001–0009 as listed in design.md D17, one paragraph each covering the decision, the rejected alternatives and the cost. Verify: `ls docs/adr` shows 9 files and each has those three parts.
- [x] 1.4 Update `CLAUDE.md` (status, stack, Where knowledge lives, terms) and the `context` in `openspec/config.yaml` and its proposal rule, so they point at the new glossary, ADRs and specs instead of the archived plan. Verify: `grep -n "Sighting\|wayfinder\|OpenFreeMap\|Tone" CLAUDE.md openspec/config.yaml` finds only intended references to the archive.

## 2. Vendor LLM-specific docs

- [x] 2.1 Find and download the LLM-specific docs (`llms.txt`, `llms-full.txt`, docs-for-AI pages) into `docs/vendor/<tool>/` for: Next.js, BullMQ, Coolify, PostGIS, Drizzle ORM, MapLibre GL JS and react-map-gl, maptoolkit.org, Jev (TypeSafe; `jevmodel.org/llms.txt` plus the 1.14 image-input docs), Cloudflare (Tunnel, cache rules, Turnstile), Hetzner Object Storage, and Serwist or the chosen PWA service-worker library. Put the source URL and fetch date at the top of each file. Verify: every directory exists and each file starts with its source and date.
- [x] 2.2 Refresh `docs/vendor/anthropic/` for structured outputs and vision with `claude-sonnet-5-5` and `claude-haiku-5-5`, and add every new directory to the vendored-docs index in `CLAUDE.md`. Verify: the index lists every `docs/vendor/*` directory.

## 3. Workspace scaffold

- [x] 3.1 Create the pnpm workspace (`apps/web`, `apps/worker`, `packages/core`) with TypeScript strict mode, ESLint, Prettier and Vitest, following the vendored Next.js docs for the current stable version. Verify: `pnpm lint`, `pnpm typecheck` and `pnpm test` pass on the empty scaffold.
- [x] 3.2 Add a multi-target Dockerfile (`web`, `worker`) and a `compose.dev.yml` with `postgis/postgis`, Redis (AOF, noeviction) and MinIO standing in for the bucket. Verify: `docker compose -f compose.dev.yml up` starts everything, and both images build.
- [x] 3.3 Add the env schema in `packages/core` (Zod-validated; the app fails fast when a variable is missing) and `.env.example`. Verify: a unit test shows that a missing `DATABASE_URL` throws at startup.
- [x] 3.4 Build the first graphify graph with `/graphify .` now that code exists. Verify: `graphify-out/` exists and `graphify query "workspace layout"` answers.

## 4. Platform infrastructure

- [x] 4.1 Drizzle schema and the first migration: extensions (`postgis`, `pg_trgm`, `unaccent`), the tables from design.md D9 and the `public_city_note` view. Verify: an integration test against a Postgres test container applies the migration and asserts that the view hides `needs-review` and Hidden rows.
- [x] 4.2 `migrate.js` with the advisory lock, wired into both image entrypoints. Verify: an integration test starts two migrators at once, exactly one applies the migrations, and a failing migration exits non-zero.
- [x] 4.3 Storage client in `packages/core` (S3 SDK, Hetzner endpoint, keys derived only from the City Note id). Verify: unit tests for key derivation, and an integration test of put/get against MinIO.
- [x] 4.4 Owner auth: sign-in page, HMAC cookie carrying the secret version, Redis sliding-window rate limit, and a guard helper for Owner routes and actions. Verify: tests cover a correct secret, a wrong secret, the 6th attempt being throttled, and a version bump revoking old cookies.
- [x] 4.5 Health checks for web and worker (the worker's checks Redis and Postgres). Verify: the worker's check fails in a test when Redis is unreachable.
- [x] 4.6 Cache-header helpers (`public, s-maxage=60, stale-while-revalidate=300`, `private, no-store`, immutable for images) applied to the route groups. Verify: a test asserts that Owner and write routes never send a public `Cache-Control`.
- [x] 4.7 Deploy configuration, written and tested locally (no cloud accounts; the live deploy moves to a later go-live change): the Coolify setup (Hetzner server and firewall, Postgres (PostGIS) and Redis resources, `web` and `worker` apps from `main`, Cloudflare Tunnel to `web`, proxied DNS, photos and backups buckets) as a runbook, with daily Postgres backups as Coolify's scheduled S3 backup (design D3: `pg_dump --format=custom`, 14-day S3 retention), plus `scripts/db/backup.sh` making the same dump by hand. Verify: running the backup script against the local compose stack puts a custom-format dump in the local backups bucket.
- [x] 4.8 Document the deploy, the secrets and a disaster-recovery restore in `docs/operations.md`, and rehearse one restore locally: from the dump in the local backups bucket into a scratch database. Verify: the restored database has the same row counts as the source.

## 5. City Note capture

- [x] 5.1 PWA manifest, icons and service worker; the capture screen is the start URL for the signed-in Owner. Verify: the browser reports the app as installable (no installability errors). Opening it standalone on real Android and iOS phones is a manual check listed in `docs/operations.md`, not a blocker for this change.
- [x] 5.2 Capture screen: file input (camera or library), downscaling on the phone to 2048 px, geolocation started on tap with `enableHighAccuracy`, a manual pin map when location is denied, times out or is worse than 50 m, and a Remark field of up to 500 characters. Verify: component tests for each location branch, and a Playwright test with mocked geolocation.
- [x] 5.3 IndexedDB outbox with retry on `visibilitychange` and `online`, plus the pending/failed list with retry and discard. Verify: a Playwright test with the network turned off queues a capture and uploads it once the network returns.
- [x] 5.4 Upload route handler: auth, validation (photo present, at most 15 MB, Location present, out-of-area flag), stream to storage, idempotent insert by the id generated on the phone, queue `ingest`. Verify: integration tests for success, missing Location, a duplicate id returning the existing City Note, and an out-of-area City Note being flagged.
- [x] 5.5 Owner Location correction that keeps the device Location and triggers Neighbourhood recomputation. Verify: an integration test moves a pin across a Neighbourhood boundary and asserts the new Neighbourhood.
- [x] 5.6 Write the owner device-test checklist (archived ticket #15: iOS standalone geolocation prompt persistence, Android EXIF on camera captures, iOS map performance) into `docs/operations.md` for the Owner to run. Verify: the checklist exists, with a place to record results.

## 6. City Note Analysis

- [x] 6.1 Taxonomy v1, families, Attributes v1 and the Category→family mapping as versioned constants in `packages/core` (design.md D8). Verify: unit tests show every Category maps to an Origin and at least one family, and that `other` and `unclassifiable` exist.
- [x] 6.2 Seed Neighbourhood and District polygons, recording the source and version (see design.md Open Questions). Verify: a test shows a point in Exarchia resolves to the expected Neighbourhood and a point in Piraeus resolves to none.
- [x] 6.3 Queue definitions and the staged flow `ingest → triage → judge → settle` with deterministic job ids, plus the repeatable `sweep`. Verify: an integration test adds the same job twice and gets one job, and a City Note stuck in `analysing` is requeued by the sweep.
- [x] 6.4 `ingest` (L0): WebP variants at 320/800/1600 with EXIF stripped, perceptual hash, near-duplicate within 30 m, quality flags, Neighbourhood lookup. Verify: tests check variant sizes, absence of EXIF, and that two near-identical photos 5 m apart get `duplicate_of` set.
- [x] 6.5 Model adapter interface plus a Jev L1 adapter (pinned `jev-1.14.0`, image opt-in, typed questions) and a Haiku L1 fallback adapter. Verify: contract tests with recorded responses for both adapters, and a fallback test where Jev fails and Haiku answers.
- [x] 6.6 `triage` job (L1), including skipping L2 when "no problem" comes back with high confidence. Verify: tests show a high-confidence "no problem" sends the City Note to `needs-review` with `no_problem_visible` without calling L2, and a low-confidence answer proceeds to L2.
- [x] 6.7 Sonnet L2 adapter and prompt (Taxonomy definitions, guardrails, native Greek and English writing, Caption and Joke limits) with structured output and Zod re-validation. Verify: contract tests with recorded responses; an invalid output is retried once and then goes to `needs-review` with `invalid_output`.
- [x] 6.8 `settle` (L3): agreement rules, `remark_conflict` and `unclassifiable` routing, status update, `revalidateTag` call. Verify: table-driven tests for agree, disagree, low confidence, `not_checked` and Remark conflict.
- [x] 6.9 Retry classes, backoff, the `failed` status and the daily L2 cap using a Redis counter with next-day delay. Verify: tests show a rate-limit error stays `analysing`, 5 transient failures lead to `failed`, and a City Note over the cap is delayed.
- [x] 6.10 Owner review queue (phone-first): `needs-review`, `failed` and low-confidence filters, each item with its reason, plus Override (Category, Severity, Ridiculousness, Captions, Jokes, Attributes), Hide/Unhide, Retry and Publish. Verify: Playwright tests: overriding the Category publishes and keeps the generated value; Hide removes the City Note from public views and Unhide restores it; Retry creates a new Judgement.
- [x] 6.11 Run the pipeline end to end on 20 sample Athens photos against the real APIs, and record cost per City Note and the disagreement rate in `docs/operations.md`. Verify: the numbers are written down, and the average cost is under $0.02 per City Note.

## 7. Map and list browsing

- [ ] 7.1 Locale routing (`/el`, `/en`, detected from Accept-Language, remembered in a cookie) and message catalogues. Verify: a test shows a Greek browser lands on `/el`, and the switch persists.
- [ ] 7.2 Shared filter model (Category, Origin, Severity, Ridiculousness, Attributes, date range, Neighbourhood, text query, bbox) encoded in the URL, plus the query builder over `public_city_note`. Verify: unit tests encode and decode filters, and an integration test runs a combined filter query.
- [ ] 7.3 Search: `search_doc` maintenance, the GIN and trigram indexes, and ranked query. Verify: tests show "λακουβα" matches "λακούβα", and "scooter" with Severity `hazard` returns only hazard-level matches.
- [ ] 7.4 Photo wall: mosaic, Joke overlay, default ordering by Ridiculousness then recency, alternative orderings, endless scroll, responsive variants. Verify: Playwright tests check `legendary` comes first and the next page loads on scroll.
- [ ] 7.5 City Note detail page with social preview metadata and a mini map. Verify: a test asserts the `og:image` and `og:description` tags are present.
- [ ] 7.6 Map: react-map-gl/maplibre, configurable maptoolkit.org light and dark styles, attribution, the `/api/map` GeoJSON endpoint, clustering, layers coloured by Origin, preview card, "only this area" linked to the wall, a side-by-side desktop layout and a phone toggle. Verify: Playwright tests check clusters split on zoom, a marker opens its card, attribution is visible, and the dark theme switches style; a 2,000-point fixture renders without errors.
- [x] 7.7 Image route `/img/{id}/{w}.webp` (variant keys only, immutable caching) and on-demand revalidation by tag. Verify: tests show a request for an original key returns 404, and a variant response carries the immutable header.

## 8. Feedback board

- [ ] 8.1 Suggestion submission form with Turnstile and server-side siteverify, plus validation of lengths and plain-text storage. Verify: tests cover a valid submission becoming `pending` and a failed Turnstile check being rejected.
- [ ] 8.2 Voting with the `voter_id` cookie, toggle on and off, and rate limits for submissions (3/hour) and votes (60/hour). Verify: tests show a double vote counts once, removing a vote decrements, and a fourth submission is refused.
- [ ] 8.3 Public board: only approved Suggestions, roadmap status filter, sort by votes or newest, Owner responses, plain-text rendering. Verify: tests show pending items are not listed and a `<script>` body is shown as text.
- [ ] 8.4 Owner moderation: approve, reject, merge (adding votes and counting each voter once), roadmap status, response. Verify: an integration test merges two Suggestions with an overlapping voter and checks the count.

## 9. Integration checks and wrap-up

- [ ] 9.3 Run `pnpm lint`, `pnpm typecheck` and `pnpm test` (unit, integration and Playwright). Verify: all pass.
- [ ] 9.4 Check that every code file touched carries the right `@feature` tag lines. Verify: `grep -rLn "@feature" apps packages --include=*.ts --include=*.tsx` lists only exempt files.
- [ ] 9.5 Update `GLOSSARY.md` and `docs/adr/` with any term or lasting decision introduced during implementation, then run `graphify update .`. Verify: no new domain term in the code is missing from the glossary.

## Workflow follow-up

- Moved out of this change, into a later go-live change run when the Owner deploys: the live Coolify/Hetzner/Cloudflare deploy and its HTTPS and origin checks (from 4.7), the production smoke test (was 9.1) and the Cloudflare cache safety check (was 9.2).

- Run `openspec-verify-change`, then archive the change and commit the archive and synced specs.
- Next change: reports (observation density, road-network snapping, Neighbourhood and hexagon aggregates, `h3-pg`).
