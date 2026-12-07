# Proposal

## Why

The site is not deployed yet, and the runbook in `docs/operations.md` plans for a dedicated 4 vCPU / 8 GB Hetzner server plus Hetzner Object Storage. Since that plan was written, Hetzner has raised its prices twice (April and June 2026). Object Storage now has a €6.49/month base charge, even for an empty bucket, which is more than city-notes' share of a whole server. The Owner wants the cheapest hosting that keeps today's guarantees: photos survive the loss of the server, there are daily backups, and every public request goes through Cloudflare. Deciding this before go-live means the first deploy follows the final plan.

## What Changes

- **Photos and backups move from Hetzner Object Storage to Cloudflare R2** in the EU jurisdiction: two private buckets (`city-notes-photos`, `city-notes-backups`). R2's free tier (10 GB-month of storage, 1M writes and 10M reads a month, no egress fees) covers the first year or so of City Notes. After that, storage costs $0.015/GB-month, compared with Hetzner's €6.49/month from the first day. The app already reaches storage only through the generic S3 settings (`S3_ENDPOINT`, `S3_REGION`, ...), so this is a configuration and documentation change, not a code change. Image delivery stays as it is: the `/img/{id}/{w}.webp` route, cached by Cloudflare.
- **The production server is a new Hetzner Coolify server shared with the Owner's other open-source projects**, instead of one dedicated to city-notes. Sizing starts at CX33 (4 vCPU / 8 GB, about €8.50–9/month excl. VAT plus IPv4, for every project on it). city-notes' services get their own Coolify destination (Docker network), so other projects' containers cannot reach its Postgres or Redis. No project on the server opens inbound web ports: all public hostnames go through one Cloudflare Tunnel.
- **Self-hosted S3 on a server volume is rejected.** A Hetzner volume is cheap (€0.0572/GB-month), but it sits in the same datacentre as the server, its backups would need a second off-server copy (a Storage Box is €3.20/month), and it adds a service to run. R2 costs less than any self-hosted option until well over 100 GB and keeps the photos off the server.
- **Hosting fully on Cloudflare is rejected.** Cloudflare has no managed Postgres or PostGIS, and the BullMQ worker (Redis, sharp, long jobs) does not fit Workers. It would need a rewrite and a database hosted elsewhere anyway.
- The local stack keeps the Versity S3 gateway as the stand-in. Defaults that assume Hetzner (`S3_REGION=fsn1` in `scripts/db/*.sh`, `.env.example` comments, the runbook and the README) are updated for R2.
- Server sizing, left open by archived wayfinder ticket 04, is settled by measuring the stack's memory before ordering the server and recording it in the runbook.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `platform-infrastructure`: "Single-server service topology" allows the Coolify server to host other projects, provided city-notes' Postgres and Redis are isolated from them. "Cloudflare in front of all public traffic" extends the no-inbound-web-port rule to every project on the server. "Object storage for photos" names Cloudflare R2 in the EU jurisdiction instead of Hetzner Object Storage, and requires that the provider can be changed by configuration alone.

## Impact

- **ADRs:** a new ADR supersedes [ADR 0007](../../../docs/adr/0007-photos-in-private-hetzner-bucket-served-through-web-app.md): it moves the private bucket to R2, keeps the served-through-the-web-app design and rejects self-hosted S3. A second new ADR records the shared server and amends [ADR 0001](../../../docs/adr/0001-single-server-on-coolify-behind-cloudflare-tunnel.md). ADR 0001's single point of failure now also covers the other projects, and a dedicated server is listed among the rejected options.
- **Code:** no application code changes. `scripts/db/backup.sh`, `restore.sh` and `rehearse-restore.sh` read `S3_REGION` from the environment, with no Hetzner default.
- **Docs:** `docs/operations.md` (Hetzner, Coolify, Cloudflare and restore steps, secrets table, sizing), `README.md` deployment summary, `docs/architecture.md`, `docs/development.md` (stand-in note), `.env.example` comments, `CLAUDE.md` stack and vendored-docs index (R2 pages and Coolify destination and R2 pages added under `docs/vendor/`).
- **Accounts:** a Cloudflare R2 subscription (free tier; a payment method is required) on the account that already holds the domain, Tunnel and Turnstile. No Hetzner Object Storage subscription.
- **Open questions:** this change settles the storage provider and the server sizing left open in wayfinder ticket 04. It leaves open whether to add a monthly off-Cloudflare copy of the buckets (for example, rclone to a €3.20 Storage Box) to protect against losing the Cloudflare account, and the live deploy itself, which remains the go-live change.
