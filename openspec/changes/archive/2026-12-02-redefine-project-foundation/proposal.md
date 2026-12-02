# Proposal: redefine-project-foundation

## Why

The pre-OpenSpec plan (wayfinder tickets, ADRs 0001–0005, the Analysis contract) was written for a narrower product: one comedic vision-LLM call per photo, an OpenFreeMap basemap, and a strictly read-only public site. The Owner has restarted the project definition with a broader brief. The record is now a **City Note**. Analysis becomes a multi-layer pipeline that starts with cheap typed judgements (Jev). The basemap moves to maptoolkit.org. Cloudflare sits in front of a single Coolify server. Photos live in Hetzner Object Storage. Viewers get their first write surface, a feedback board for the site roadmap. Spatial reports come later. No code exists yet, so this is the cheapest moment to reset the definition and lay the foundation the first features stand on.

## What Changes

- **BREAKING (docs)**: The old plan moves to `docs/archive/`, kept as reference with no binding force: `docs/adr/0001–0005`, `docs/wayfinder/`, `docs/spec/analysis-prompt-contract.md`, the current `GLOSSARY.md` and `docs/prototypes/`. New ADRs restart at 0001. A new `GLOSSARY.md` replaces the old one.
- **BREAKING (domain)**: The core record is renamed from Sighting to **City Note**. The Owner's free text is renamed from Note to **Remark**, which avoids clashing with "City Note".
- New single-server platform: a Next.js PWA (`web`) and a BullMQ `worker`, built from one TypeScript repo, run on Coolify alongside PostGIS Postgres and Redis. Cloudflare proxies and caches everything in front of them. Photos go to Hetzner Object Storage, which is S3-compatible.
- Owner-only capture: an installed PWA takes a photo and a device location (with a manual pin as fallback) plus an optional Remark. An IndexedDB outbox makes uploads safe on bad mobile networks.
- New multi-layer **Analysis** pipeline:
  - **L0** runs deterministic checks.
  - **L1** asks Jev for typed Triage and Attributes.
  - **L2** makes a Sonnet structured call for Category, Severity, Ridiculousness, Caption and Joke.
  - **L3** checks agreement between the layers.
  - Disagreement or low confidence routes the City Note to the Owner's review queue.
  - Every model sits behind a provider-agnostic adapter, with a fallback model.
- Humour is simplified: one Caption and one Joke per language from a single plain prompt. The Tone system and its shortlists are dropped.
- Public browsing: a photo wall ranked by Ridiculousness, plus a MapLibre map on maptoolkit.org tiles. Both share filters on metadata and full-text search in Greek and English.
- New **feedback board**: Viewers suggest and upvote roadmap items anonymously. Cloudflare Turnstile blocks bots, a browser may vote once per Suggestion, and a Suggestion is shown only after the Owner approves it.
- Out of this change, planned as a follow-up: **reports** (observation density, distance to the road network, Neighbourhood and hexagon aggregates). The data model reserves what reports will need: a geometry column, a Neighbourhood link and a road-segment link.

## Capabilities

### New Capabilities

- `platform-infrastructure`: Deployment topology (Coolify, Docker, Cloudflare), environments and secrets, database migrations, backups, health checks, image storage and delivery, and Owner authentication.
- `city-note-capture`: How the Owner creates a City Note from the installed PWA: photo, Location, Remark, the offline outbox, idempotent upload and image variants.
- `city-note-analysis`: The layered Analysis pipeline (L0–L3). It covers the Taxonomy, Severity and Ridiculousness, the Caption and Joke, Attributes, Status transitions, retries and cost caps, the Owner's review queue and Overrides.
- `browse-map-and-list`: The public photo wall, City Note detail page, map, filters and search, and the Greek/English interface.
- `feedback-board`: Suggestions, votes, abuse protection and Owner moderation.

### Modified Capabilities

None. `openspec/specs/` is empty.

## Wayfinder questions this settles or leaves open

- **#12 Coolify pre-deploy migrations**: settled by design. Migrations run in a one-shot step before the new `web` container starts, under a Postgres advisory lock, so the outcome no longer depends on how Coolify's pre-deploy hook behaves (see design.md).
- **#13 Owner review queue screens**: settled at requirement level. The screen design is left to implementation.
- **#14 MVP filters and map visualisations**: settled for the MVP. The filters are Category/Origin, Severity, Ridiculousness, date range, Neighbourhood and text search. Clustering and per-Category styling are in the MVP. Heatmaps and a time slider are left to the reports change.
- **#15 Owner device tests**: still open as a checklist task. The design does not depend on its results; the manual pin covers geolocation failure.
- **"Not yet specified" — duplicate handling**: partly settled. L0 flags near-duplicates by perceptual hash plus distance and never merges them automatically.
- **"Out of scope" — public uploads, accounts and moderation**: still out of scope for City Notes. The feedback board is the only public write path, and the Owner moderates it.
- **Privacy (faces, plates)**: still the Owner's responsibility. L1 reports whether faces or number plates are visible, so the Owner can act on that. Nothing is blurred automatically.

## Impact

- **Docs**: archive the old plan. Write a new `GLOSSARY.md` and new ADRs. Update `CLAUDE.md` (stack, terms, where knowledge lives). Rewrite the context in `openspec/config.yaml` to drop the references to the old plan.
- **Vendored docs**: add LLM-specific docs for Next.js, BullMQ, Coolify, PostGIS, MapLibre GL JS, maptoolkit.org, Jev (TypeSafe), Cloudflare (Turnstile, caching) and Hetzner Object Storage under `docs/vendor/`, and index them in `CLAUDE.md`. The Anthropic docs are already there.
- **New dependencies**: Next.js, React, MapLibre GL JS, BullMQ, ioredis, Drizzle ORM and drizzle-kit, Zod, sharp, the AWS S3 SDK, the Anthropic TypeScript SDK, a Jev client (plain HTTP), and Cloudflare Turnstile.
- **External services and cost**: Claude API (Sonnet 5.5, with Haiku 5.5 as fallback), the Jev API at about $0.04 per million input tokens, Hetzner Object Storage, and Cloudflare's free plan. One Coolify server.
- **First code in the repo**: build the first graphify graph once code lands.
