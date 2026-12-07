# Design

## Context

See proposal.md (Why) for the motivation. The current state that shapes the approach:

- The app reaches storage only through `packages/core/src/storage.ts`: one `S3Client` built from `S3_ENDPOINT`, `S3_REGION`, `S3_FORCE_PATH_STYLE` and a key pair. It uses only `PutObject`, `GetObject` and `HeadObject`. The backup scripts (`scripts/db/backup.sh`, `restore.sh`, `rehearse-restore.sh`) use the AWS CLI with the same settings and default `S3_REGION` to `fsn1`.
- Locally, the Versity S3 gateway already stands in for the bucket, and the restore rehearsal has passed against it twice. Nothing in the code is tied to Hetzner. Hetzner appears only in docs, `.env.example` comments, defaults and test fixture values.
- Coolify's Postgres backups write to any S3 storage, and Coolify documents Cloudflare R2 as one (`docs/vendor/coolify/docs-core-s3-storage-r2.md`).
- Coolify puts every resource on its default `coolify` Docker network unless it is given another destination. Resources on one network can reach each other by container name (`docs/vendor/coolify/docs-core-networking-destinations-overview.md`). Coolify connects its proxy to every destination network it creates (`...-create.md`).
- Nothing is deployed yet. There is no data to migrate.

### Prices used (excl. VAT, checked 2026-12-07)

| Item | Price | Source |
|---|---|---|
| Hetzner CX33 (4 vCPU / 8 GB / 80 GB, 20 TB traffic) | €8.49/month after the 15 June 2026 increase; late-November listings show the CX line about €0.50 higher. Often sold out | Hetzner price-change reports; hetzner.com cost-optimized page |
| Hetzner CX23 (2 vCPU / 4 GB) | €5.49–5.99/month | same |
| Hetzner Object Storage | €6.49/month base (1 TB storage and 1 TB egress included), charged whenever a bucket exists | hetzner.com/storage/object-storage |
| Hetzner Volume | €0.0572/GB-month | Hetzner April 2026 price list |
| Hetzner Storage Box BX11 (1 TB, SFTP/rsync/Borg, no S3) | €3.20/month | hetzner.com/storage/storage-box |
| Cloudflare R2 Standard | Free: 10 GB-month, 1M Class A, 10M Class B, no egress fees. Then $0.015/GB-month, $4.50/M Class A, $0.36/M Class B | `docs/vendor/cloudflare/r2-pricing-index.md` |
| Cloudflare Free plan (proxy, cache rules, Tunnel, Turnstile) | €0 | already planned |

### city-notes' storage volume

Uploads are capped at 15 MB. A phone photo is typically 2–5 MB, plus three WebP variants and the analysis JPEG (about 0.5 MB together), so roughly 4 MB per City Note. At "a few thousand City Notes a year" (ADR 0001), that is about 8 GB in year one and 25 GB by year three. Database dumps are a few MB each, and 14 are kept. Writes are about 5 Class A operations per City Note. Reads happen only on a Cloudflare cache miss of `/img/*` and when the worker reads an original, which stays far below 10M a month.

## Goals / Non-Goals

**Goals:**
- The lowest monthly cost that still meets every `platform-infrastructure` requirement, including that photos survive the loss of the server, daily backups go to a separate bucket and are kept 14 days, and no origin is reachable around Cloudflare.
- Settle the server sizing that wayfinder ticket 04 left open, using measured numbers.
- Keep storage replaceable: moving between S3-compatible providers stays a configuration change.

**Non-Goals:**
- The live deploy, production smoke test and cache check: they stay in the go-live change. This change revises the plan those steps follow.
- Building images in CI instead of on the server. This is worth doing if builds strain the shared server, but it is a separate change.
- Running the Owner's other projects. This change only sets the rules city-notes needs from the shared server.
- Changing how images are delivered (ADR 0007's `/img` route and immutable caching stay).

## Decisions

### D1. Photos and backups in Cloudflare R2, EU jurisdiction

Two private R2 buckets, `city-notes-photos` and `city-notes-backups`, created with the **EU jurisdiction** (`docs/vendor/cloudflare/r2-reference-data-location-index.md`). The S3 endpoint is `https://<account_id>.eu.r2.cloudflarestorage.com` and the region is `auto`. Two R2 API tokens, each with **Object Read & Write** on named buckets only:

- the app token (`web`, `worker`) on `city-notes-photos`;
- the backup token (Coolify S3 storage, backup scripts) on `city-notes-backups`.

ADR 0007 used one key for both buckets because Hetzner keys cannot be limited to one bucket. With R2 they can, so a leaked app key can no longer delete backups.

`S3_FORCE_PATH_STYLE=true`: path-style requests work with any bucket name on the account endpoint. They also avoid a second-level TLS name under the jurisdiction subdomain and match the local stand-in, so production and dev address buckets the same way. This is confirmed by the smoke test in tasks. If path style fails there, switch to `false`; it is configuration only.

Cost: €0 until about 10 GB (about the first year), then $0.015/GB-month (about $0.25/month at 25 GB). R2 stays cheaper than Hetzner Object Storage's €6.49 floor until about 440 GB.

Alternatives considered:
- **Hetzner Object Storage (current plan):** same-datacentre latency and no third party, but €6.49/month from the first day, about €78 a year for under 10 GB.
- **Self-hosted S3 (Garage, Versity or SeaweedFS) on a Hetzner Volume:** about €1.70/month for 30 GB. But a volume lives in the server's datacentre. Its contents are the only copy of the photos, so the spec's "server rebuilt from scratch" holds only for a volume that is re-attached, not for losing the datacentre, the account or the volume itself. It also needs an off-server copy for backups (a Storage Box at €3.20, which does not speak S3, so Coolify backups would need SFTP). The total of about €4.90/month is more than R2's €0, with another service to patch and watch. Using the server's own disk violates the spec outright.
- **Self-hosted S3 for photos with R2 for backups only:** pays for the volume and still depends on R2. Simply using R2 is cheaper and simpler.
- **A public R2 bucket on a custom domain** (images served by Cloudflare without the web app): rejected for the same reason ADR 0007 gave, since it blurs the private-original / public-variant split. The `/img` route plus immutable caching already makes the web app serve each variant about once.

### D2. One new shared Coolify server, sized from measurements

The Owner orders one new Hetzner server to run city-notes alongside their other open-source projects. The starting point is **CX33 (4 vCPU / 8 GB, x86)**. x86 rather than ARM because the CX line is the cheapest at every size and the `sharp`, Postgres and PostGIS images then need no multi-arch check. Expected memory at idle: Coolify itself about 0.8–1 GB; city-notes about 1–1.5 GB (Postgres with PostGIS 200–400 MB, Redis under 50 MB, `web` 200–300 MB, `worker` 200–400 MB peaking during `sharp`, `queues` about 100 MB, `cloudflared` about 30 MB). That leaves about 5 GB for the other projects. A Next.js build on the server can briefly need 2–3 GB, so the server gets a **4 GB swap file** to absorb build peaks.

These numbers are estimates. Before ordering, a task measures the production images locally (`docker stats` on a second stack running the `web`, `worker` and `queues` targets) and records the result in `docs/operations.md`. If city-notes plus the other projects need more than about 6 GB, order CX43 (8 vCPU / 16 GB, about €16) instead. Do not use CPX or CCX, which cost two to four times as much since June 2026.

If no CX or CAX plan can be ordered when the server is bought (Hetzner has often shown them sold out since September 2026), retry the order or try another EU location (`nbg1`, `hel1`). R2 has no location tie to the server, so any EU location works.

Cost: about €9–9.50/month for the whole server, including the primary IPv4. city-notes' share is roughly a fifth of it. Hetzner's server Backups option (20%) is not needed for city-notes, because its state lives in R2.

Alternatives considered:
- **Dedicated server for city-notes (current runbook, 4 vCPU / 8 GB):** the same price for one project, or a CX23 at about €6 with little headroom for builds.
- **Fully on Cloudflare (Workers or Containers):** there is no managed Postgres or PostGIS, BullMQ needs Redis, and the long `sharp` and LLM jobs do not suit Workers. It would mean rewriting the worker and hosting a database elsewhere, at a cost above $5/month for Workers Paid alone.
- **An existing server:** the Owner chose a new shared one.

### D3. Isolation on the shared server

- **Own Coolify destination.** Create a destination `city-notes` (a Docker network) and deploy all five city-notes resources (Postgres, Redis, `web`, `worker`, `queues`) to it. Other projects stay on `coolify` or on their own destinations. Coolify connects its proxy to the new network, so routing by domain keeps working. This meets the spec's "another project cannot reach the database". Every database password stays unique and generated anyway.
- **No inbound web ports for any project.** The Hetzner Cloud Firewall allows only TCP 22 from the Owner's IP. All projects' public hostnames are routes on one Cloudflare Tunnel (one `cloudflared` service in Coolify, routing to the proxy at `http://localhost:80`). If any project opened 80/443, a request with city-notes' Host header could reach `web` around Cloudflare, and the app's trust in `CF-Connecting-IP` (ADR 0001) would break. The runbook says this in the firewall step and the tunnel step.
- **Separate Coolify project** for city-notes, so its variables and backups are not mixed with other projects in the UI.

### D4. Configuration and doc changes

- `.env.example`: comments name R2 (`https://<account_id>.eu.r2.cloudflarestorage.com`, region `auto`, path style `true`). Local values stay on the Versity stand-in.
- `scripts/db/*.sh`: `S3_REGION` defaults to `auto` instead of `fsn1`. The Versity gateway accepts any region in requests signed with its configured one. Local runs pass the `.env` value, so nothing changes locally.
- `packages/core/src/storage.ts` and `packages/core/src/testing/s3.ts`: comments only ("stand-in for the bucket", ADR reference updated). Fixture region values may stay, since they are arbitrary strings.
- `docs/operations.md`: §1 Hetzner (server size, swap, firewall for every project, no Object Storage), new R2 step under §3 Cloudflare (buckets with EU jurisdiction, two scoped tokens), §2 Coolify (destination, S3 storage with the backup token, as in the vendored R2 page), the secrets table, restore commands (R2 endpoint), and a sizing table with the measurements.
- `README.md`, `docs/architecture.md`, `docs/development.md` (stand-in row), `CLAUDE.md` (stack line and vendored-docs index for the new R2 and Coolify pages).
- ADRs: **0020** "Photos and backups in Cloudflare R2" supersedes 0007 (0007 gets a "Superseded by 0020" line). **0021** "One Coolify server shared with other projects" amends 0001 (0001 gets an "Amended by 0021" line).

## Risks / Trade-offs

- [The Cloudflare account becomes a single point of failure for the site, photos and backups] → Accepted at this scale, as the Hetzner plan had the same property for its account. An optional monthly copy of both buckets to a Storage Box is left as an open question.
- [R2 is on another network from the server: uploads and cache misses cross the internet instead of Hetzner's internal network] → Each City Note writes about 4 MB once, and variants are fetched from R2 roughly once before Cloudflare caches them. Location hint/jurisdiction EU keeps the round trip within Europe. The smoke test records upload and `/img` miss latency.
- [The free tier needs a payment method, and going over it bills automatically] → The amounts are cents. The runbook notes where R2 usage is shown.
- [R2 does not implement every S3 feature (no ACLs, object tagging or object lock)] → The app uses only Put/Get/Head, and the backup scripts only `cp`/`ls`, all implemented (`docs/vendor/cloudflare/r2-api-s3-api-index.md`). The AWS SDK's default CRC32 request checksums on `PutObject` are accepted. The smoke test confirms both.
- [Another project on the shared server misbehaves (memory, disk, CPU) and takes city-notes down] → Swap, the measured sizing margin and Coolify health checks. ADR 0021 records this as the cost of sharing. If it bites, moving to a dedicated server is a redeploy, because state lives in R2 and the dumps.
- [Hetzner availability: CX/CAX plans often sold out] → Retry or use another EU location (D2).
- [Prices change again] → The table above records the date. The decision holds while Hetzner's storage floor is far above R2's cost at our volume.

## Migration Plan

There is no data to migrate and nothing is deployed. The go-live change follows the revised runbook. Rollback means going back to Hetzner Object Storage, which is a configuration change (spec: "Provider is a configuration choice") plus an `rclone sync` of both buckets.

## Open Questions

- Whether to add a monthly off-Cloudflare copy of both buckets (rclone to a Storage Box, €3.20/month). This can be decided after launch without changing this design.
