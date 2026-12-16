# city-notes

A public, comedic gallery of a city's everyday infrastructure problems. One deployment serves one city, described by a City Entry in [`cities.config.ts`](cities.config.ts): its name and copy, Site Languages, time zone, area, map, place boundaries and the wording given to the Analysis. The shipped `athens` entry is **ΠαρΟδία** (English: **ParoAdy**): Athens and the rest of Attica, in Greek and English. Another city is [a new entry and its data files](docs/development.md#add-a-city-or-a-language).

The Owner photographs each problem from a phone PWA, recording it as a City Note. A worker runs a layered Analysis on it: deterministic checks, a Triage by the Jev model, a Judgement by Claude Sonnet, and an agreement check. The Analysis sets the Category and writes a short Caption in each Site Language. Where the Owner wrote a Remark, that is shown as the caption instead. Each City Note is also placed in its Municipality, District, Quarter and Neighbourhood and gets a searchable street address. Viewers browse the results as a photo wall and a map, and suggest roadmap items on a moderated feedback board.

**Status:** the foundation is built and runs locally. The site is **not deployed yet**: the deployment steps below have not been carried out and are untested until the go-live change.

## Services

```mermaid
flowchart LR
  phone([Owner phone]) --> cf[Cloudflare<br/>CDN + Tunnel]
  viewers([Viewers]) --> cf
  cf --> web
  cf --> queues
  subgraph server[Hetzner app server]
    queues[queues<br/>read-only dashboard] --> redis
    web[web] --> pg[(Postgres + PostGIS)]
    web --> redis[(Redis)]
    worker[worker] --> pg
    worker --> redis
    worker -- revalidate --> web
  end
  web --> s3[(Object Storage)]
  worker --> s3
  worker --> models[Jev, Claude API]
  worker --> geo[Nominatim]
```

| Service | What it does | Code |
|---|---|---|
| `web` | Next.js PWA: Owner capture and review, public wall, map and detail pages, feedback board, photo variants at `/img/{id}/{w}.webp`, health check | [`apps/web`](apps/web/README.md) |
| `worker` | BullMQ worker running the Analysis stages `ingest → triage → judge → settle` and the address lookups; health check on port 8081, no public port | [`apps/worker`](apps/worker/README.md) |
| `queues` | Read-only Bull Board dashboard of the queues, on its own hostname behind basic auth | [`Dockerfile`](Dockerfile) target `queues`, [`docker/queues-entrypoint.sh`](docker/queues-entrypoint.sh) |
| Postgres + PostGIS | The single system of record | schema in [`packages/core`](packages/core/README.md) |
| Redis | Queue state and feedback rate limits only (AOF, `noeviction`) | |

External services:

| Service | Used for |
|---|---|
| Hetzner Cloud and Object Storage | The app server and the Coolify server; the private `city-notes-photos` and `city-notes-backups` buckets |
| Coolify | Runs the containers CI built, Postgres, Redis and backups on the app server, from its own small server |
| GitHub Actions and GHCR | Build the images on `staging` and hold them; promotion to `main` tags them for production |
| Cloudflare | DNS, the Tunnel (the only way in), CDN cache, Turnstile on the feedback board |
| Jev via the thejevai.com gateway | L1 Triage |
| Claude API | L2 Judgement (Sonnet) and the L1 fallback (Haiku) |
| maptoolkit.org | The basemap, loaded by the browser |
| nominatim.openstreetmap.org | Street addresses (© OpenStreetMap contributors), under its usage policy; configurable |
| Each city's boundary sources | The committed place boundaries; for `athens`, City of Athens geodata and ELSTAT ([sources and licences](cities/athens/README.md#place-data-and-licences)) |

How a City Note travels through all this: [docs/architecture.md](docs/architecture.md).

## Repository layout

```
apps/web/          Next.js web app (PWA)                     → apps/web/README.md
apps/worker/       Analysis worker                           → apps/worker/README.md
packages/core/     shared domain code, schema, migrations    → packages/core/README.md
cities.config.ts   the City Entries and their languages
cities/            the data files of each city               → cities/athens/README.md
docker/            image entrypoints (migrate or check credentials, then start)
scripts/db/        backup, restore and restore rehearsal
Dockerfile         production images (web, queues, worker) and the local dev target
compose.yaml       the whole local system, one command
.env.example       every variable, commented; copy to .env
docs/              guides, ADRs, runbook, vendored library docs
openspec/          behaviour specs and changes
GLOSSARY.md        domain terms
```

It is one pnpm workspace: `@city-notes/web`, `@city-notes/worker` and `@city-notes/core`.

## Quickstart

Needs Docker. The full guide, with what each service does and how to check it: [docs/development.md](docs/development.md).

```sh
cp .env.example .env     # works unchanged and serves the athens city; put real model keys in to run Analysis
docker compose up --watch
```

That starts Postgres, Redis, an S3 stand-in, the migrator, `web`, `worker` and the queue dashboard, and copies your source edits into the running containers.

| Address | What |
|---|---|
| http://localhost:3000 | The site |
| http://localhost:3000/owner/sign-in | Owner sign-in, with `OWNER_EMAIL` and `OWNER_PASSWORD` from `.env` |
| http://127.0.0.1:3010 | The [queue dashboard](docs/development.md#queue-dashboard) |

Lint, type checks and tests run on your machine and also need Node.js 22 and pnpm 9.15 (`corepack enable && pnpm install`).

## Deployment

> **Not yet carried out.** This is the plan for the go-live change; the deployment is untested until then.

Two Hetzner servers: an app server shared with other projects, and a small one that runs Coolify. GitHub Actions builds the images (`web` per city, `worker`, `queues`) to GHCR on every push to `staging`; promoting `staging` to `main` (`git push origin staging:main`) tags the same images and has Coolify redeploy. All web traffic arrives through Cloudflare Tunnels, so no server opens a web port. Photos and database dumps go to Hetzner Object Storage. See [ADR 0020](docs/adr/0020-one-app-server-shared-with-other-projects.md), [ADR 0021](docs/adr/0021-coolify-on-its-own-small-server.md) and [ADR 0022](docs/adr/0022-images-built-in-ci-promoted-from-staging.md).

**Prerequisites:** a Hetzner Cloud account (servers and Object Storage), a domain you can point at Cloudflare, a Cloudflare account, push access to the GitHub repository, a Claude API key, and a Jev key for the thejevai.com gateway.

The step-by-step guide is **[DEPLOYMENT.md](DEPLOYMENT.md)**. Variables are in the [secrets table](docs/operations.md#secrets); backups and restore are in [docs/operations.md](docs/operations.md#disaster-recovery).

## Documentation

| Document | What it covers |
|---|---|
| [TESTING.md](TESTING.md) | The test suite in brief, and the paid Evaluation of the Analysis: building a set, running it, reading the report, deciding |
| [docs/development.md](docs/development.md) | Local setup, checks and tests, generated files, paid scripts, troubleshooting, workflow |
| [docs/architecture.md](docs/architecture.md) | Services, packages, the path of a City Note, browsing, feedback board, caching, Owner authentication |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Step-by-step deploy guide: Hetzner, Coolify, Cloudflare, GitHub, promotion, rollback |
| [docs/operations.md](docs/operations.md) | Sizing, secrets, Owner account, backups and restore, device tests, pipeline cost |
| [apps/web/README.md](apps/web/README.md) | The web app: routes, layout, configuration, commands |
| [apps/worker/README.md](apps/worker/README.md) | The worker: stages, health check, configuration, commands |
| [packages/core/README.md](packages/core/README.md) | The shared package: layout, exports, database, migrator |
| [GLOSSARY.md](GLOSSARY.md) | Domain terms (City Note, Remark, Triage, Judgement, Override, ...) |
| [docs/adr/](docs/adr/) | Architecture decisions and why they were made |
| [openspec/specs/](openspec/specs/) | How the app behaves: the source of truth for behaviour |
| [cities/athens/README.md](cities/athens/README.md) | The `athens` city's boundary data, sources and licences |
| [cities/athens/landing-page-copy.md](cities/athens/landing-page-copy.md) | The draft landing page text of the `athens` city |
| [docs/vendor/](docs/vendor/) | Library and service docs fetched for LLM use (index in [CLAUDE.md](CLAUDE.md)) |
| [CLAUDE.md](CLAUDE.md) | Instructions for coding agents: stack, workflow, conventions |

The repository has no licence file yet.
