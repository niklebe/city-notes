# Design

## Context

See proposal.md (Why) for the motivation. The current state that shapes the approach:

- The app reaches storage only through `packages/core/src/storage.ts`: one `S3Client` built from `S3_ENDPOINT`, `S3_REGION`, `S3_FORCE_PATH_STYLE` and a key pair. The runbook already targets Hetzner Object Storage in `fsn1` with virtual-host addressing, so storage needs no change.
- Coolify puts every resource on its default `coolify` Docker network unless it is given another destination. Resources on one network can reach each other by container name (`docs/vendor/coolify/docs-core-networking-destinations-overview.md`). Coolify connects its proxy to every destination network it creates (`...-create.md`).
- Coolify manages remote servers over SSH, so it does not have to run on the server it manages (`docs/vendor/coolify/docs-knowledge-base-server-introduction.md`).
- Coolify's scheduled backups, deploys (including the deploy call CI makes) and health-check handling all run inside the Coolify instance, so they only work while it is online.
- Hetzner sells infrastructure only: servers, volumes, load balancers, firewalls and Object Storage. It has no PaaS, managed Postgres or managed Redis, so Coolify is the platform layer (checked 2026-12-09 against several 2026 provider comparisons).
- The repository has no GitHub workflows. Coolify was to build the `web`, `worker` and `queues` Dockerfile targets on the server. The `web` image is built for one city: `apps/web/next.config.ts` resolves `CITY` at build time, and the Dockerfile takes it as a build argument (`--build-arg CITY=athens`). `worker` and `queues` do not depend on the city.
- The repository is public, so its GHCR packages can be public and pulled without credentials.
- The Owner's smarthaul web-app (`smarthaul/V2/web-app/.github/workflows/publish-image.yml`, `tag-release.yml`) already publishes images this way: one image per commit on GHCR, never `latest`, immutable `sha-<short>` tags, a moving `staging` tag, a build check on pull requests, docs-only changes skipped, older runs cancelled, the Actions cache, and a Coolify deploy call that skips while its secrets are missing.
- The project commits straight to `main` today (`CLAUDE.md` Git workflow).
- Nothing is deployed yet. There is no data to migrate.

### Prices used (excl. VAT, checked 2026-12-07)

| Item | Price | Source |
|---|---|---|
| Hetzner CX33 (4 vCPU / 8 GB / 80 GB, 20 TB traffic), app server | €8.49/month after the 15 June 2026 increase; late-November listings show the CX line about €0.50 higher. Often sold out | Hetzner price-change reports; hetzner.com cost-optimized page |
| Hetzner CX23 (2 vCPU / 4 GB), Coolify server | €5.49-5.99/month | same |
| Hetzner server Backups option | 20% of the server price | hetzner.com |
| Hetzner Object Storage | €6.49/month base (1 TB storage and 1 TB egress included), charged whenever a bucket exists | hetzner.com/storage/object-storage |
| Hetzner Volume | €0.0572/GB-month | Hetzner April 2026 price list |
| Hetzner Storage Box BX11 (1 TB, SFTP/rsync/Borg, no S3) | €3.20/month | hetzner.com/storage/storage-box |
| Cloudflare Free plan (proxy, cache rules, Tunnel, Access, Turnstile) | €0 | already planned |

Fixed monthly cost of the whole platform: about €8.50-9 (app server) + €5.50-6 plus about €1.20 Backups (Coolify server) + €6.49 (Object Storage), about €22-23. It is shared by every project on it. city-notes alone would pay all of it, so the saving depends on the Owner's other projects actually using it.

### city-notes' storage volume

Uploads are capped at 15 MB. A phone photo is typically 2-5 MB, plus three WebP variants and the analysis JPEG (about 0.5 MB together), so roughly 4 MB per City Note. At "a few thousand City Notes a year" (ADR 0001), that is about 8 GB in year one and 25 GB by year three, far below the 1 TB included. Database dumps are a few MB each, and 14 are kept.

## Goals / Non-Goals

**Goals:**
- The lowest monthly cost that still meets every `platform-infrastructure` requirement: photos survive the loss of the server, daily backups go to a separate bucket and are kept 14 days, and no origin is reachable around Cloudflare.
- Share the fixed costs (app server, Object Storage, Coolify) with the Owner's other projects.
- Settle the server sizing that wayfinder ticket 04 left open, using measured numbers.
- Keep storage replaceable: moving between S3-compatible providers stays a configuration change.
- Production runs exactly the images built from a `staging` commit, and the server never builds.
- One deploy guide (`DEPLOYMENT.md`) the Owner can follow step by step, kept current.

**Non-Goals:**
- The live deploy, production smoke test and cache check: they stay in the go-live change. This change revises the plan those steps follow.
- A running staging site. The `staging` branch builds and tags images; testing happens locally or on a second compose stack. A staging site can be its own change.
- Lint and test runs in CI. Only the image build is checked here.
- Running the Owner's other projects. This change only sets the rules city-notes needs from the shared server.
- Any application code change.

## Decisions

### D1. Photos and backups stay in Hetzner Object Storage

ADR 0007 stands unchanged: two private buckets, `city-notes-photos` and `city-notes-backups`, in `fsn1`, one key pair with access to both, served through the `/img/{id}/{w}.webp` route. The two servers go in `fsn1` too, so uploads and cache misses stay inside one datacentre. The €6.49/month base charge is paid once for the Owner's Hetzner storage and shared across their projects, so city-notes' share falls as more projects use it.

Cloudflare R2 would have cost €0 for the first year (free tier), then $0.015/GB-month, and its tokens can be limited to one bucket. It was dropped because the Owner chose to keep everything with one provider and the fixed storage cost is shared anyway.

Hetzner keys cannot be limited to one bucket, so any key in the same Hetzner project reaches every bucket in it, including other projects' buckets and city-notes' backups. The Owner decides at go-live whether to keep city-notes' buckets in their own Hetzner project (see Open Questions).

Alternatives considered:
- **Cloudflare R2:** cheaper per project, with bucket-scoped tokens, but a second provider and a second account to depend on.
- **Self-hosted S3 (Garage, Versity or SeaweedFS) on a Hetzner Volume:** a volume lives in the server's datacentre and holds the only copy of the photos, so the spec's "server rebuilt from scratch" holds only for a re-attached volume. It also needs an off-server copy for backups (a Storage Box does not speak S3) and another service to patch.
- **Public bucket on a custom domain:** rejected for ADR 0007's reason, since it blurs the private-original / public-variant split.

### D2. One shared app server, sized from measurements

The Owner orders one new Hetzner server to run city-notes alongside their other open-source projects. The starting point is **CX33 (4 vCPU / 8 GB, x86)**. x86 because the CX line is the cheapest at every size and the `sharp`, Postgres and PostGIS images then need no multi-arch check. Because Coolify itself now runs elsewhere, the app server only runs applications and its proxy. Expected memory at idle: city-notes about 1-1.5 GB (Postgres with PostGIS 200-400 MB, Redis under 50 MB, `web` 200-300 MB, `worker` 200-400 MB peaking during `sharp`, `queues` about 100 MB, `cloudflared` about 30 MB), Coolify's proxy and helper about 0.2 GB. That leaves about 6 GB for the other projects. Images are built in CI (D6), so the server never runs a Next.js build; a **2 GB swap file** only absorbs runtime peaks.

These numbers are estimates. Before ordering, a task measures the production images locally and records the result in `docs/operations.md`. If city-notes plus the other projects need more than about 6 GB, order CX43 (8 vCPU / 16 GB, about €16) instead. Do not use CPX or CCX, which cost two to four times as much since June 2026. If no CX plan can be ordered (Hetzner has often shown them sold out since September 2026), retry or try another EU location. The Object Storage location is a separate choice, but keeping all three in one location is the default (D1).

Hetzner's server Backups option is not needed for the app server: its state lives in Object Storage and the daily dumps.

Alternatives considered:
- **Dedicated server for city-notes:** the same price for one project, or a CX23 at about €6 with little headroom for builds.
- **Fully on Cloudflare (Workers or Containers):** no managed Postgres or PostGIS, BullMQ needs Redis, and the long `sharp` and LLM jobs do not suit Workers. It would mean rewriting the worker and hosting a database elsewhere.
- **Free tiers (checked 2026-12-09):** Oracle Always Free (2 Arm vCPU / 12 GB in an EU home region) is the only one that holds the whole stack, but Oracle halved it without notice in June 2026, Arm needs image checks (PostGIS), and capacity is often unavailable. Combining free managed services (Northflank Sandbox for web and worker, Neon or Supabase for Postgres, Upstash or Aiven for Redis) means four accounts whose limits pause, expire or run out under an always-on worker and BullMQ's polling; Aiven's free plan cannot be pinned to an EU region, and Render's free Postgres is deleted after 30 days. The Owner chose Hetzner.
- **A managed platform from another provider (for example DigitalOcean App Platform with managed Postgres):** removes the server work, but starts around $15/month for the database alone, plus app and worker components. Hetzner has no PaaS to compare (see Context).

### D3. Isolation on the shared app server

- **Own Coolify destination.** Create a destination `city-notes` (a Docker network) and deploy all five city-notes resources (Postgres, Redis, `web`, `worker`, `queues`) to it. Other projects stay on `coolify` or on their own destinations. Coolify connects its proxy to the new network, so routing by domain keeps working. Every database password stays unique and generated anyway.
- **No inbound web ports for any project.** The Hetzner Cloud Firewall on the app server allows only TCP 22, and only from the Coolify server's IP and the Owner's IP. All projects' public hostnames are routes on one Cloudflare Tunnel (one `cloudflared` service in Coolify, routing to the proxy at `http://localhost:80`). If any project opened 80/443, a request with city-notes' Host header could reach `web` around Cloudflare, and the app's trust in `CF-Connecting-IP` (ADR 0001) would break.
- **Separate Coolify project** for city-notes, so its variables and backups are not mixed with other projects in the UI.

### D4. Coolify on its own small server

Coolify runs on a **CX23** (2 vCPU / 4 GB) that does nothing else, and manages the app server as a remote server over SSH with a key made for it.

- **Why not the Owner's PC:** scheduled Postgres backups would not run while it is off, CI's deploy call could not reach a PC behind NAT, so deploys would stay manual, health-check handling would stop, and a changing home IP breaks the SSH firewall rule. That would break the main spec's daily-backup requirement.
- **Why not the app server:** a build spike or a Coolify upgrade could take the apps down with it, and a broken Coolify could not be rebuilt without touching the apps. Separate servers let either be rebuilt alone.
- **Access:** the dashboard is served through its own Cloudflare Tunnel (cloudflared on the Coolify server, installed per `docs/vendor/coolify/docs-knowledge-base-cloudflare-tunnels-*.md`) behind a Cloudflare Access policy. Port 8000 is closed in the Cloud Firewall after install, and SSH is allowed only from the Owner's IP. Coolify needs no GitHub App and no inbound webhook: CI calls Coolify's deploy API through the tunnel with a Coolify API token and a Cloudflare Access service token (D6), so the Access policy needs no bypass.
- **State:** the Coolify server holds the only copy of Coolify's configuration, its `APP_KEY` and the SSH key. The Hetzner server Backups option is turned on for it (about €1.20/month), and `APP_KEY` and the SSH key are also kept in the Owner's password manager.
- **If it fails:** the site, worker and database keep running (spec scenario). Deploys, scheduled backups and Coolify-driven restarts stop until it is back. Docker's restart policy still restarts crashed containers.

### D5. Doc changes

- **`DEPLOYMENT.md` (new, repository root)** is the one deploy guide, written for the Owner in plain steps and short sentences: what to create in Hetzner (two servers, firewalls, Object Storage), in Coolify (the server, destination, databases, the three Docker Image apps, backups), in Cloudflare (two tunnels, Access, cache rules, Turnstile) and on GitHub (the two deploy secrets); then how to deploy (promote `staging` to `main`), how to roll back and how to check it worked. It links to `docs/operations.md` for the secrets table, the Owner account command, backups and restore instead of copying them. Steps not yet carried out are marked as such until go-live.
- `docs/operations.md`: the Deploy section is replaced by a link to `DEPLOYMENT.md`; it keeps secrets (adding the Coolify API token, the Access service token and the Coolify `APP_KEY` and SSH key), the Owner account, backups, disaster recovery for both servers, device checks, and gains the sizing table.
- `README.md`: the Deployment section shrinks to a short summary and a link.
- `docs/architecture.md` (two servers, the tunnel, the SSH link, images from GHCR), `docs/development.md` (staging-first workflow and promotion).
- `CLAUDE.md`: Git workflow (D7), `DEPLOYMENT.md` under "Where knowledge lives", a "Finishing a task" rule to update `DEPLOYMENT.md` when a deploy step, service, image or variable changes, and the vendored-docs index.
- ADRs: **0020** "One app server shared with other projects" and **0021** "Coolify on its own small server", both amending ADR 0001; **0022** "Images built in CI, promoted from staging". ADR 0007 is untouched.
- The `r2-*` pages already vendored under `docs/vendor/` are removed.

### D6. Images built by GitHub Actions

One workflow, `.github/workflows/publish-image.yml`, modelled on smarthaul's `publish-image.yml`:

- **Images** on `ghcr.io/niklebe/`: `city-notes-web-<city>` for every City Entry in `cities.config.ts` (a matrix; `CITY` and `BUILD_REVISION` passed as build arguments), `city-notes-worker` and `city-notes-queues`. `linux/amd64` only, matching the CX servers. OCI labels name the source, revision and tag. The packages are public.
- **Pull requests** build every target without pushing.
- **Push to `staging`:** build all images and push them as `sha-<short>` (immutable) and `staging` (moving).
- **Push to `main`:** no build. For each image, `docker buildx imagetools create` adds the `main` tag to the existing `sha-<short>` of that commit. If an image for the commit is missing, the run fails and nothing is tagged (spec: "A commit never built on staging is not deployed"). Then it calls Coolify's deploy API for the three apps.
- **Never `latest`.** No calendar release tags: smarthaul uses them so many client deployments can each pin a version, and city-notes has one deployment.
- Changes to Markdown and `docs/` only do not trigger a run; a newer push cancels the older run on the same ref; builds use the Actions cache.
- **Deploy call:** `curl` to Coolify's deploy endpoint with `COOLIFY_TOKEN` and the Access service token headers (`CF-Access-Client-Id`, `CF-Access-Client-Secret`), all GitHub secrets. The step skips with a notice while the secrets are missing, so the workflow is useful before go-live.
- **On the server:** the `web`, `worker` and `queues` Coolify apps are "Docker Image" apps tracking the `main` tag. Rollback: set an app's tag to an earlier `sha-<short>` and redeploy; set it back to `main` afterwards.

### D7. Staging-first branch flow

- A long-lived `staging` branch, made GitHub's default branch. All commits, worktree merges and archives land there; worktrees branch from `staging` (`git worktree add ../city-notes-<change> -b <change> staging`) and merge back into it.
- **Promotion:** `git push origin staging:main`. Git refuses anything but a fast-forward, so `main` is always a commit that already went through `staging`, and its images already exist.
- `main` is never committed to directly. If it ever is, CI refuses to tag images (D6), so nothing deploys.
- There is no staging site (Non-Goals); `staging` images are tested locally or on a second compose stack before promotion.

## Risks / Trade-offs

- [Another project on the shared app server misbehaves (memory, disk, CPU) and takes city-notes down] -> Swap, the measured sizing margin and Coolify health checks. ADR 0020 records this as the cost of sharing. If it bites, moving to a dedicated server is a redeploy, because state lives in Object Storage and the dumps.
- [The Coolify server is another single point of failure, for deploys and backups] -> Serving does not depend on it (spec scenario). Backups option, `APP_KEY` and SSH key kept elsewhere, and a restore path in the runbook.
- [A key that reaches every bucket in the Hetzner project] -> Keep city-notes' buckets in their own Hetzner project if the base charge allows it, and never reuse the key in other projects.
- [CI's deploy call is blocked by Cloudflare Access or Coolify] -> The Access service token is scoped to that call; go-live confirms it with a real promotion. Fallback: press Deploy in Coolify.
- [GHCR is unavailable during a deploy] -> Running containers keep running; the deploy is retried later.
- [Work promoted to `main` without being tested on `staging`] -> Promotion is a manual, deliberate step, and `DEPLOYMENT.md` lists what to check on `staging` first.
- [Fixed cost only pays off when other projects use the platform] -> The price table records the date and the total, so the decision can be revisited.
- [Hetzner availability: CX plans often sold out] -> Retry or use another EU location (D2).
- [Prices change again] -> Same: the table above records the date.

## Migration Plan

There is no data to migrate and nothing is deployed. The go-live change follows the revised runbook. Rollback of any single decision is a redeploy: a dedicated app server, or Coolify moved elsewhere (re-add the server, re-create resources), with state in Object Storage and the dumps.

## Open Questions

- Whether the Object Storage base charge is per Hetzner project or per account, and so whether city-notes' buckets can sit in their own Hetzner project at no extra base cost. Check in the Hetzner console or with support before go-live.
- Whether to add a monthly copy of both buckets to a Storage Box (€3.20/month) to protect against losing the Hetzner account. This can be decided after launch.
