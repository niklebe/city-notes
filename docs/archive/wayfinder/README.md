# Wayfinder record: the pre-OpenSpec planning

Before the repo moved to OpenSpec (2026-12-01), planning ran as a "wayfinder" map on GitHub Issues: one map issue (#1) and one ticket per research, grilling, prototype or task question. Every ticket is copied here verbatim so the knowledge lives in the repo. Treat it as the input for OpenSpec changes, not as specs: the source of truth for behaviour is `openspec/specs/` once changes are archived, and lasting decisions are in `docs/adr/`.

## Tickets

| # | Ticket | State |
|---|---|---|
| 2 | [Research: vision LLM for classify + caption + joke](02-research-vision-llm-for-classify-caption-joke.md) | closed |
| 3 | [Research: PWA photo capture and geolocation on phone](03-research-pwa-photo-capture-and-geolocation-on-phone.md) | closed |
| 4 | [Research: Coolify hosting for Next.js, BullMQ worker, Postgres, Redis, image storage](04-research-coolify-hosting-for-next-js-bullmq-worker-postgres.md) | closed |
| 5 | [Research: map stack and basemap for Athens visualisations](05-research-map-stack-and-basemap-for-athens-visualisations.md) | closed |
| 6 | [Grilling: domain model, taxonomy and glossary](06-grilling-domain-model-taxonomy-and-glossary.md) | closed |
| 7 | [Grilling: system architecture and data model](07-grilling-system-architecture-and-data-model.md) | closed |
| 8 | [Grilling: humour voice and analysis prompt contract](08-grilling-humour-voice-and-analysis-prompt-contract.md) | closed |
| 9 | [Prototype: list and map UI direction](09-prototype-list-and-map-ui-direction.md) | closed |
| 10 | [Research: DeepInfra open vision models and cascade cost optimisation](10-research-deepinfra-open-vision-models-and-cascade-cost-optim.md) | closed |
| 11 | [Task: run the blind model bake-off](11-task-run-the-blind-model-bake-off.md) | closed |
| 12 | [Research: Coolify pre-deploy command behaviour for DB migrations](12-research-coolify-pre-deploy-command-behaviour-for-db-migrati.md) | open |
| 13 | [Prototype: owner review queue and Override/Hide/Retry screens](13-prototype-owner-review-queue-and-override-hide-retry-screens.md) | open |
| 14 | [Grilling: MVP filter set and map visualisation experiments](14-grilling-mvp-filter-set-and-map-visualisation-experiments.md) | open |
| 15 | [Task: owner device tests (iOS geolocation, Android EXIF, iOS marker scaling)](15-task-owner-device-tests-ios-geolocation-android-exif-ios-mar.md) | open |

The open tickets (12–15) are unresolved questions. Pick them up with `openspec-explore` (or as part of a proposal) rather than on GitHub. All tickets, the map included, were closed on GitHub on 2026-12-01; this folder is the record.

The UI prototype the tickets refer to on branch `prototype/ui-direction` now lives at [docs/prototypes/ui-direction.html](../prototypes/ui-direction.html); the branch is deleted.

---

## The map (issue #1, copied verbatim)

## Destination

A **build-ready spec plus ADRs** for "Rediculous Athens": a self-hosted (Coolify/Docker) Next.js PWA where one uploader (the owner) posts geolocated phone photos of everyday Athens infrastructure problems; a BullMQ pipeline classifies each with a hosted vision LLM (using the owner's optional description) and writes results to Postgres; the public read-only site shows them as a list and a filterable map with a photo-forward UI and funny generated descriptions. Implementation is a separate effort after this map.

## Notes

- Domain: urban infrastructure complaints (sidewalks, potholes, crumbling infra) in Athens city centre; comedic tone. Owner is a web dev + cartographer — map/visualisation quality is a first-class goal, and the project is a playground for urban-viz experiments.
- Single uploader (owner), public viewers, no accounts. Hosted vision LLM API for analysis (provider/model still to be researched).
- Domain terms and decisions go in `CONTEXT.md` and `docs/adr/` (single-context repo) via `/domain-modeling`.
- Standing preference: for every dev tool, library or service used (Next.js, MapLibre, BullMQ, Coolify, PostGIS, the vision LLM API, etc.), always search for its LLM-specific docs (`llms.txt` / `llms-full.txt`, "docs for AI" pages, MCP docs servers) before relying on memory. Download what you find into the repo (`docs/vendor/<tool>/`, recording source URL and fetch date) and point to it from `CLAUDE.md`, so implementation sessions read local, version-matched docs.
- Product name is spelled "Rediculous Athens" by the owner — treat as intentional unless told otherwise.

## Decisions so far

<!-- one line per closed ticket -->

- [Research: vision LLM for classify + caption + joke](https://github.com/niklebe/city-notes/issues/2) — one sync structured-output call per photo via a provider-agnostic adapter; model is the Claude API: `claude-sonnet-5-5` (Owner decision, supersedes the provisional `gemini-3.8-flash`), `claude-haiku-5-5` as budget fallback; bake-off deferred post-MVP; <$0.01/image.
- [Research: PWA photo capture and geolocation on phone](https://github.com/niklebe/city-notes/issues/3) — file input with `capture` + separate `getCurrentPosition` fields (lat/lng/accuracy/timestamp) + manual pin fallback; EXIF GPS is not trusted.
- [Research: Coolify hosting for Next.js, BullMQ worker, Postgres, Redis, image storage](https://github.com/niklebe/city-notes/issues/4) — web + worker as two Dockerfile apps, PostGIS Postgres with S3 backups, Redis with AOF + noeviction, images in an external S3-compatible bucket.
- [Research: map stack and basemap for Athens visualisations](https://github.com/niklebe/city-notes/issues/5) — MapLibre GL via react-map-gl, OpenFreeMap v1, Protomaps PMTiles later, deck.gl only for experiments; OSM + City of Athens polygons.
- [Research: DeepInfra open vision models and cascade cost optimisation](https://github.com/niklebe/city-notes/issues/10) — no cascade or CLIP pre-filter in v1 (saves <$3.50/500 photos); open models join the blind bake-off as arms with a concrete protocol; duplicate detection is a separate product call.
- [Grilling: domain model, taxonomy and glossary](https://github.com/niklebe/city-notes/issues/6) — Sighting (one photo), closed versioned 19-category Taxonomy grouped by Origin incl. municipal-made, separate Severity and Ridiculousness enums, bilingual Caption + Joke, Owner Overrides keep the original; `needs-review` status; see `CONTEXT.md` and ADR 0001.
- [Grilling: system architecture and data model](https://github.com/niklebe/city-notes/issues/7) — PostGIS Postgres is the single system of record (MongoDB rejected) with disposable BullMQ jobs and a sweeper; server-proxied upload with client idempotency key and IndexedDB outbox; append-only Analysis plus Override columns; shared-secret cookie auth; fixed image variants; one 2 vCPU/4 GB Coolify server; ADRs 0002–0004.
- [Grilling: humour voice and analysis prompt contract](https://github.com/niklebe/city-notes/issues/8) — no fixed voice: per-language Tone picked by the model from a worker-drawn shortlist (10-Tone closed list, `gentle` tag); 7 guardrails; Note is context only; output schema, failure mapping and `prompt_version` in `docs/spec/analysis-prompt-contract.md`; ADR 0005.
- [Prototype: list and map UI direction](https://github.com/niklebe/city-notes/issues/9) — Wall-of-shame photo mosaic (ranked by Ridiculousness, joke over the photo) as the list, map in a vertical panel on a 50/50 split; prototype on branch `prototype/ui-direction`.

## Not yet specified

- Duplicate handling: whether it matters, and lat/lng proximity vs CLIP + pgvector.
- Which LLM-specific docs to vendor for the chosen stack, and the `docs/vendor/` layout and refresh policy (follows the stack decisions; feeds final spec assembly).
- Final assembly of the build-ready spec from the resolved tickets and ADRs (the UI prototype ticket is done; the vision model is `claude-sonnet-5-5`, revisitable post-MVP per the bake-off line in Out of scope).

## Out of scope

- Privacy/legal handling of photos of public streets (face/plate blurring, EXIF scrubbing policy, defamation guardrails) — owner will handle this themselves.
- Public/anonymous uploads, user accounts and moderation.
- [Task: run the blind model bake-off](https://github.com/niklebe/city-notes/issues/11) — deferred to post-MVP calibration with real photos; the MVP ships on `claude-sonnet-5-5` via the Claude API behind the adapter (swap is a config change). Protocol is in the DeepInfra research ticket and the rating flags in `docs/spec/analysis-prompt-contract.md`, so it can be rerun later as a fresh effort.
