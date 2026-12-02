# city-notes

A public, comedic gallery of a city's everyday infrastructure problems. One deployment serves one city, described by a City Entry in [`cities.config.ts`](cities.config.ts): its name and copy, Site Languages, time zone, area, map, place boundaries and the wording given to the Analysis. The shipped `athens` entry is **Ridiculous Athens**: Athens and the rest of Attica, in Greek and English. Another city is [a new entry and its data files](docs/development.md#add-a-city-or-a-language).

The Owner photographs each problem from a phone PWA, recording it as a City Note. A worker runs a layered Analysis on it: deterministic checks, a Triage by the Jev model, a Judgement by Claude Sonnet, and an agreement check. The Analysis sets the Category and writes a Caption and a Joke in each Site Language. Each City Note is also placed in its Municipality, District, Quarter and Neighbourhood and gets a searchable street address. Viewers browse the results as a photo wall and a map, and suggest roadmap items on a moderated feedback board.

**Status:** the foundation is built and runs locally. The site is **not deployed yet**: the deployment steps below have not been carried out and are untested until the go-live change.

## Services

```mermaid
flowchart LR
  phone([Owner phone]) --> cf[Cloudflare<br/>CDN + Tunnel]
  viewers([Viewers]) --> cf
  cf --> web
  cf --> queues
  subgraph server[One Hetzner server, Coolify]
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
| Hetzner Cloud and Object Storage | The server; the private `city-notes-photos` and `city-notes-backups` buckets |
| Coolify | Builds and runs the containers, Postgres, Redis and backups on the server |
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

> **Not yet carried out.** This is the plan for the go-live change, and the deployment is untested until then. The images build from a clean checkout, and `web` and `worker` have turned healthy locally with production-like variables (2026-12-02). The exact settings, the secrets table, backups and restore are in the runbook, [docs/operations.md](docs/operations.md); each step below links to its section there.

**Prerequisites:** a Hetzner Cloud account (server and Object Storage), a domain you can point at Cloudflare, a Cloudflare account, push access to the GitHub repository, a Claude API key, and a Jev key for the thejevai.com gateway.

**Topology:** one Hetzner server runs Coolify, which builds three images from the root `Dockerfile` (targets `web`, `queues` and `worker`; `compose.yaml` is for local development only) on every push to `main` and runs them next to a Postgres + PostGIS resource and a Redis resource. The server's firewall allows only SSH from your IP; all web traffic arrives through a Cloudflare Tunnel run by a `cloudflared` container. Photos and database dumps go to Hetzner Object Storage in the same location (`fsn1`). See [ADR 0001](docs/adr/0001-single-server-on-coolify-behind-cloudflare-tunnel.md).

**Steps, in order:**

1. **Hetzner** ([details](docs/operations.md#1-hetzner)): create the server (4 vCPU / 8 GB, Ubuntu LTS, `fsn1`), a Cloud Firewall allowing only TCP 22 from your IP, and the private buckets `city-notes-photos` and `city-notes-backups` with one S3 key pair.
2. **Coolify** ([details](docs/operations.md#2-coolify)):
   1. Install Coolify and reach its dashboard through an SSH tunnel.
   2. Add Postgres (image `postgis/postgis:17-3.5`) and Redis (`appendonly yes`, `maxmemory-policy noeviction`), neither with a public port.
   3. Add the Hetzner bucket as S3 storage and a daily Postgres backup to `city-notes-backups`, kept 14 days.
   4. Connect the GitHub repository.
   5. Create the `web` app (Dockerfile build pack, target `web`, port 3000, health check `/api/health`, HTTP-to-HTTPS redirect off).
   6. Create the `worker` app (target `worker`, no domain or port; the image's health check on 8081).
   7. Create the `queues` app (target `queues`, port 3000, domain `https://queues.<domain>`, HTTP-to-HTTPS redirect off, the image's own health check).
   `web` and `worker` run the migrator before they start.
3. **Cloudflare** ([details](docs/operations.md#3-cloudflare)): add the domain, create a Tunnel and run its `cloudflared` service in Coolify, route the site hostname and `queues.<domain>` to Coolify's proxy, set SSL/TLS to Full and cache rules that bypass the cache when the `cn.session_token` cookie is present and for the whole of `queues.<domain>`, and create a Turnstile widget.
4. **Variables** ([secrets table](docs/operations.md#secrets)): set them in each Coolify app, marking the secret ones as Secret. Generate long random values with `openssl rand -base64 48`.

   | App | Required | Optional, with defaults |
   |---|---|---|
   | both | `CITY` (the City Entry; for `web` also at build time), `DATABASE_URL`, `REDIS_URL`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_PHOTOS`, `REVALIDATE_SECRET` (same on both) | `S3_FORCE_PATH_STYLE` (`false`, right for Hetzner) |
   | `web` | `BETTER_AUTH_SECRET`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `IP_HASH_SALT`, `SITE_URL` (the public `https://` origin) | `NEXT_PUBLIC_MAP_STYLE_LIGHT`, `NEXT_PUBLIC_MAP_STYLE_DARK` |
   | `worker` | `ANTHROPIC_API_KEY`, `JEV_API_KEY`, `WEB_INTERNAL_URL` (the `web` container's internal URL) | `JEV_BASE_URL`, `L1_MODEL`, `L1_FALLBACK_MODEL`, `L2_MODEL`, `L1_HIGH_CONFIDENCE`, `L1_LOW_CONFIDENCE`, `L2_DAILY_CAP`, `WORKER_CONCURRENCY`, `GEOCODER_URL`, `GEOCODER_USER_AGENT`, `HEALTH_PORT` |
   | `queues` (needs only these) | `REDIS_URL`, `BULL_BOARD_USER`, `BULL_BOARD_PASSWORD` (at least 32 characters) | |

   `SITE_URL` has a default (`http://localhost:3000`) but production needs the real origin: sign-in is accepted only from it. Each app validates its variables at startup and refuses to become healthy if one is missing or malformed.

   Then create the [Owner account](docs/operations.md#owner-account) with the command in the `web` container.

5. **Verify** ([details](docs/operations.md#4-verify-check-on-go-live)): `https://<domain>/api/health` answers 200 through Cloudflare, `https://queues.<domain>/` answers 401 without the dashboard credentials, the server's IP does not answer on 80 or 443, and the first nightly dump appears in `city-notes-backups`. Then run the production smoke test and cache check ([operations.md](docs/operations.md#production-smoke-test-and-cache-safety)).

**Backups and restore:** Coolify dumps Postgres nightly to `city-notes-backups`; photos live only in `city-notes-photos`. The restore procedure and the restore rehearsal are in [docs/operations.md](docs/operations.md#disaster-recovery).

## Documentation

| Document | What it covers |
|---|---|
| [docs/development.md](docs/development.md) | Local setup, checks and tests, generated files, paid scripts, troubleshooting, workflow |
| [docs/architecture.md](docs/architecture.md) | Services, packages, the path of a City Note, browsing, feedback board, caching, Owner authentication |
| [docs/operations.md](docs/operations.md) | Deploy runbook, secrets, backups and restore, device tests, pipeline cost |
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
