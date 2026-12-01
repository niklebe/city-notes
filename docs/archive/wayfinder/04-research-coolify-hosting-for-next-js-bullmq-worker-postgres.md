<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/4 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #4 Research: Coolify hosting for Next.js, BullMQ worker, Postgres, Redis, image storage [CLOSED]

## Body

Part of #1

## Question

On Coolify with Docker: how are a Next.js app, a separate BullMQ worker, Redis and Postgres (with PostGIS) best deployed? Options for image storage (volume vs S3-compatible/MinIO) and serving/resizing images. Note constraints, backups, and gotchas.


## Comment (2026-10-11T11:00:48Z)

## Research findings: Coolify hosting for Next.js, BullMQ worker, Postgres, Redis, image storage

Researched 2026-10-11 against primary docs only (Coolify, BullMQ, Next.js 16.4 docs, PostGIS). Where a page is silent, that is stated as "not documented" rather than guessed.

### TL;DR

1. **Everything in the stack is hostable on one Coolify server.** Web and worker are two Coolify Applications from the same repo, Postgres is a Coolify database resource using the PostGIS image, Redis is a Coolify database resource.
2. **Image storage should be an external S3-compatible bucket, not a Coolify-hosted store.** Coolify's S3 integration is for backups only, and the MinIO one-click service has been removed from its catalog. A persistent volume on the web container is the fallback for a single-instance start.
3. **Redis needs a custom config** (`appendonly yes`, `maxmemory-policy noeviction`). Coolify does not set these for you, and Coolify has no scheduled backups for Redis.
4. **The worker needs a Dockerfile-based Application with its own health check and graceful `SIGTERM` handling.** Compose build pack apps do not get rolling updates.

---

### 1. Next.js web app on Coolify

- Two build packs are documented: Nixpacks and Dockerfile. Dockerfile is recommended "if Nixpacks causes problems or you want more control"; set **Ports Exposes** to `3000` and base the Dockerfile on the official Next.js example. ([Coolify: Next.js](https://coolify.io/docs/applications/nextjs))
- The process must listen on `0.0.0.0`, not only `127.0.0.1`, or the Coolify proxy cannot reach it. ([Coolify: Dockerfile build pack](https://coolify.io/docs/builds/packs/dockerfile))
- `output: 'standalone'` produces `.next/standalone` with a minimal `server.js`. It does **not** copy `public/` or `.next/static` by default; copy them manually into `standalone/public` and `standalone/.next/static`. `PORT` and `HOSTNAME` env vars control the listener (e.g. `HOSTNAME=0.0.0.0`). ([Next.js: output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output))
- Env vars: server-only by default; `NEXT_PUBLIC_*` values are inlined at `next build`, so they must be build-time variables in Coolify. Server-side vars are read at runtime during dynamic rendering. ([Next.js: self-hosting](https://nextjs.org/docs/app/guides/self-hosting#environment-variables))
- `next/image` optimization works with `next start` with zero config. On glibc Linux, sharp may need extra memory-allocator configuration (the Next.js page links sharp's Linux memory-allocator note; not read in detail here). Optimized images can be disabled with `unoptimized` or served via a custom loader. ([Next.js: self-hosting, Image Optimization](https://nextjs.org/docs/app/guides/self-hosting#image-optimization))
- Reverse proxy: Next.js recommends fronting it with a reverse proxy; Coolify's built-in proxy fills this role. If streaming/Suspense is used, the proxy must not buffer responses. ([Next.js: self-hosting](https://nextjs.org/docs/app/guides/self-hosting#streaming-and-suspense))
- Single instance is the supported default: ISR/data cache lives on the instance's local disk and memory. A custom `cacheHandler` is only needed for multiple instances. ([Next.js: Caching and ISR](https://nextjs.org/docs/app/guides/self-hosting#caching-and-isr))
- Graceful stop: send `SIGINT`/`SIGTERM`; Next.js finishes in-flight requests and pending `after()` callbacks. Recommended drain period is 10-30 s. ([Next.js: after](https://nextjs.org/docs/app/guides/self-hosting#after))

### 2. BullMQ worker on Coolify

**How to run it.** The Coolify docs do not describe a dedicated "worker" resource type. Documented options:

| Option | Fit | Notes |
|---|---|---|
| Second **Dockerfile** Application, same repo, different Dockerfile location (or same Dockerfile with a different `CMD`) | Recommended | Base Directory sets the build context; Dockerfile Location is relative to it. Rolling updates supported. ([Dockerfile pack](https://coolify.io/docs/builds/packs/dockerfile), [Rolling updates](https://coolify.io/docs/knowledge-base/rolling-updates)) |
| Second **Nixpacks** Application with the **Start Command** overridden | Works | Install/Build/Start commands are overridable under General. ([Nixpacks](https://coolify.io/docs/builds/packs/nixpacks)) |
| One **Docker Compose** Application with `web` + `worker` services | Works, with a cost | Services reach each other by name; magic vars like `SERVICE_PASSWORD_*` share secrets. But "Rolling updates are not supported for Docker Compose applications". ([Compose pack](https://coolify.io/docs/builds/packs/docker-compose), [Rolling updates](https://coolify.io/docs/knowledge-base/rolling-updates)) |

Not documented on the pages read: a build-target (multi-stage `--target`) setting and a start-command field for the Dockerfile pack. Use separate Dockerfiles or a different `CMD` instead.

**Health check for a process with no HTTP port.** Coolify offers HTTP and CMD check types; HTTP needs `curl`/`wget` in the final image and a reachable port. The docs do not discuss workers explicitly; CMD (or a Dockerfile `HEALTHCHECK`, which Coolify detects and then skips its own dashboard check) is the natural fit. Interval/timeout/retries defaults are not documented on that page. ([Coolify: Health checks](https://coolify.io/docs/knowledge-base/health-checks))

**Shutdown / rolling update.**
- Coolify's **Stop Grace Period** (Advanced > Operations) defaults to 30 s (range 1-3600); "the app itself must handle the termination signal". Old and new containers overlap briefly, so queue consumers and job payloads must be compatible across two versions. ([Rolling updates](https://coolify.io/docs/knowledge-base/rolling-updates))
- BullMQ: call `await worker.close()` on `SIGINT`/`SIGTERM`; it stops taking new jobs and waits for current ones, with **no built-in timeout**. If it cannot complete, jobs are marked stalled and picked up by other workers. Vision-LLM jobs can be slow, so the grace period should exceed the longest expected job, or jobs must be idempotent. ([BullMQ: Graceful shutdown](https://docs.bullmq.io/guide/workers/graceful-shutdown), [Going to production](https://docs.bullmq.io/guide/going-to-production))

**BullMQ production requirements** ([Going to production](https://docs.bullmq.io/guide/going-to-production), [Connections](https://docs.bullmq.io/guide/connections)):
- Redis `maxmemory-policy` = `noeviction` (the only setting that guarantees correct queue behavior).
- Enable AOF persistence (manual setup; benchmark the impact).
- Worker's ioredis connection: `maxRetriesPerRequest: null`. Queue used from HTTP handlers should fail fast (default 20, or lower such as 1).
- Attach `error` handlers on Workers and Queues; handle `uncaughtException`/`unhandledRejection`.
- Configure job auto-removal (`removeOnComplete`/`removeOnFail`); by default jobs are kept forever.
- Redis must be 6.2.0 or newer. Dragonfly is officially listed; Valkey is not mentioned on that page; "not all the alternatives are going to work properly". ([BullMQ: Redis compatibility](https://docs.bullmq.io/guide/redis-tm-compatibility))

### 3. Postgres + PostGIS on Coolify

- Coolify's Postgres selector offers PostgreSQL 18/17/16 plus **Supabase PostgreSQL, PostGIS, and PGVector** image variants; default is `postgres:18-alpine`. Pick the PostGIS variant. ([Coolify: PostgreSQL](https://coolify.io/docs/databases/postgresql))
- The PostGIS image on Docker Hub is `postgis/postgis` (linked from the PostGIS Docker install page). Enable with `CREATE EXTENSION postgis;` as a superuser; check with `SELECT PostGIS_Full_Version();`. ([PostGIS: Docker install](https://postgis.net/documentation/getting_started/install_docker/), [PostGIS: getting started](https://postgis.net/documentation/getting_started/))
- Data volume mount path is `/var/lib/postgresql/data` for PG 17 and earlier, `/var/lib/postgresql` for 18+. Persistent by default, but "persistent storage is not a backup". ([Coolify: PostgreSQL](https://coolify.io/docs/databases/postgresql), [Persistent storage](https://coolify.io/docs/knowledge-base/persistent-storage))
- Backups: scheduled `pg_dump` (custom format) or `pg_dumpall` (gzip), with local retention and S3 destinations; there is an Import Backup form for restores. ([Coolify: PostgreSQL](https://coolify.io/docs/databases/postgresql))
- Network: private by default; the app connects over the internal URL on the same destination network. Do not expose 5432 publicly unless an external client needs it.
- Open point: whether the PostGIS variant's tag follows a given PG major, and which PostGIS version it ships, is not stated on the Coolify page. Check the image tag shown in the resource's General tab at provisioning time.

### 4. Redis on Coolify

- Default image `redis:7.2` (satisfies BullMQ's 6.2.0 minimum), changeable under General. Valkey is not mentioned. ([Coolify: Redis](https://coolify.io/docs/databases/redis))
- Volume at `/data`. **Scheduled database backups are not supported for Redis**; you must configure persistence yourself and take snapshots/AOF copies. ([Coolify: Redis](https://coolify.io/docs/databases/redis))
- **Custom Redis configuration** field: Coolify writes it as the config file and starts Redis with it. It injects the password only if the file lacks `requirepass`. So include at least:
  ```
  appendonly yes
  maxmemory-policy noeviction
  ```
  (derived from BullMQ's requirements above; the Coolify page itself says nothing about maxmemory.)
- Internal URL format: `redis://:<password>@<database-container>:6379/0` (`rediss://` on 6380 with SSL).

### 5. Image storage

Constraints from the docs:
- Container filesystems are disposable; only data under a mounted destination path survives redeploys, and "adding a mount later does not recover data from a container that Docker has already removed". ([Coolify: Persistent storage](https://coolify.io/docs/knowledge-base/persistent-storage))
- Storage is local to each server; multi-server applications cannot use persistent storage; avoid one writable path mounted into several containers unless the app handles concurrent access. Coolify can run scheduled backups of application volumes with optional S3. (same page)
- Coolify's S3 integration is documented **only as a backup destination**; the page does not say applications can use it as runtime storage. Listed providers include AWS S3, Cloudflare R2, Backblaze B2, Hetzner, Wasabi, DigitalOcean Spaces, Scaleway and MinIO. ([Coolify: S3](https://coolify.io/docs/knowledge-base/s3/introduction))
- The MinIO one-click service "has been removed from Coolify's one-click service catalog" (unmaintained). ([Coolify: MinIO](https://coolify.io/docs/services/minio))

Options:

| Option | Pros | Cons |
|---|---|---|
| **External S3-compatible bucket** (R2, B2, Hetzner, etc.), accessed by SDK from web (presigned upload) and worker (read) | Survives server loss; web and worker both reach it without sharing a volume; decouples from Coolify | Not self-hosted; extra credentials; egress/pricing to check per provider (not covered here) |
| **Shared Coolify volume** mounted into both web and worker | Fully self-hosted, simplest to start | Same server only; both containers writing the same path needs care; ties images to one disk; web must serve files itself; rolling updates overlap two containers on the same volume |
| Self-hosted MinIO via own Compose/Docker Image resource | Self-hosted S3 API | No longer a one-click service; MinIO needs HTTPS with a non-self-signed cert for logins (per Coolify's MinIO page); you maintain it |

Recommendation for the map: **external S3-compatible bucket** as the default, because the worker and web are separate containers and the images are the irreplaceable data. If the owner insists on fully self-hosted, a single shared volume is workable for one server provided volume backups to S3 are scheduled.

Next.js side: with images in a bucket, `next/image` needs the bucket host in `images.remotePatterns` (not re-verified here; see the `next/image` reference) or a custom loader; `unoptimized` is also an option. Since the web app is single-instance, the default on-disk image cache is fine; the optimization cache directory is lost on redeploy unless persisted.

### 6. Suggested deployment shape (input for the spec ticket)

- Coolify resource set: `web` (Dockerfile app, port 3000, HTTP health check), `worker` (Dockerfile app, no domain, CMD/`HEALTHCHECK`, grace period > longest job), `postgres` (PostGIS variant), `redis` (custom config), plus an external S3 bucket.
- All resources on the same Coolify destination network; web and worker use the internal Postgres and Redis URLs, injected as env vars.
- Schedule Postgres backups to S3 from day one. Redis is a queue, not a system of record: define the Postgres row as source of truth so lost queue state can be rebuilt by re-enqueueing unprocessed uploads.
- Migrations: Coolify offers pre/post-deployment commands on Dockerfile apps, but the page was not read in detail; whether to run migrations there or from the worker start is a design call for the architecture ticket.

### 7. Gaps and unverified items

- Coolify health check defaults (interval/timeout/retries/start period) are not documented on the page read.
- Dockerfile pack docs do not describe a multi-stage build target or a start-command override; use separate Dockerfiles.
- Coolify's Redis page does not mention Valkey; BullMQ's page does not mention Valkey either. Stay on `redis:7.2` unless tested.
- Postgres PostGIS-variant exact tags and versions not documented on the Coolify page.
- Hosted-LLM provider choice, bucket provider pricing, and sharp memory tuning are out of scope here.
- Server sizing (RAM for sharp + PostGIS + Redis + worker on one host) was not researched; none of the primary docs give numbers.


## Comment (2026-10-11T11:19:26Z)

**Resolved.** One Coolify server: `web` and `worker` as two Dockerfile Applications from the same repo (worker with CMD/HEALTHCHECK, `worker.close()` on SIGTERM, grace period > longest job), Postgres via the PostGIS variant with scheduled backups to S3, Redis `redis:7.2` with custom config (`appendonly yes`, `maxmemory-policy noeviction`) and no Coolify backups (Postgres row is source of truth; re-enqueue unprocessed uploads). Image storage: external S3-compatible bucket by default; shared volume only as single-server fallback. Open: migration step placement (architecture ticket), server sizing, PostGIS tag. Detail in the findings comment above.

