# Proposal

## Why

The site is not deployed yet, and the runbook in `docs/operations.md` plans for a dedicated 4 vCPU / 8 GB Hetzner server that runs Coolify and builds the images itself, plus Hetzner Object Storage. Hetzner has raised its prices twice in 2026 (April and June), and the Owner runs other open-source projects that need hosting too. The Owner wants the cheapest setup that keeps today's guarantees: photos survive the loss of the server, there are daily backups, and every public request goes through Cloudflare. The way to get there is to share the fixed costs (one app server, one object storage subscription, one Coolify) across all the Owner's projects. Building the images in CI keeps that shared server free of build load, and a `staging` branch makes sure production only runs images that were built and checked first. Deciding this before go-live means the first deploy follows the final plan, written down in one guide the Owner can follow.

## What Changes

- **Hetzner is the host.** Free tiers were researched (2026-12-09) and rejected: Oracle Always Free was cut in half without notice in June 2026, runs on Arm and often has no capacity; combining free managed services (Northflank, Neon, Upstash, Aiven) means four accounts whose limits pause, expire or run out under an always-on worker, and Aiven's free plan cannot be pinned to an EU region. Hetzner itself offers no managed app platform, so Coolify is the platform layer.
- **The production app server is a new Hetzner server shared with the Owner's other open-source projects.** Sizing starts at CX33 (4 vCPU / 8 GB, about €8.50-9/month excl. VAT, for every project on it). city-notes' services get their own Coolify destination (Docker network), so other projects' containers cannot reach its Postgres or Redis. No project on the server opens inbound web ports: all public hostnames go through one Cloudflare Tunnel.
- **Coolify runs on its own small Hetzner server** (CX23, about €5.50-6/month) and manages the app server over SSH. Not on the Owner's PC: a Coolify that is sometimes offline would skip the scheduled Postgres backups and health-check handling. Not on the app server: deploy tooling could then take the apps down. The dashboard is reached through a Cloudflare Tunnel and Cloudflare Access, with no inbound web port.
- **GitHub Actions builds the production images; the server only pulls them.** Images go to GitHub's container registry (GHCR) as `city-notes-web-<city>` (one per City Entry, because the web app is built for one city), `city-notes-worker` and `city-notes-queues`. Tags: an immutable `sha-<short>` per commit, plus moving `staging` and `main` tags; never `latest`. Coolify runs them as "Docker Image" apps and CI asks Coolify to redeploy after `main` moves. Rolling back means pointing an app at an earlier `sha-<short>`. The pattern follows the Owner's smarthaul web-app workflow, without its calendar release tags, which serve many pinned client deployments that city-notes does not have.
- **A long-lived `staging` branch receives all work first.** Commits, worktree merges and archives land on `staging`. CI builds and tags the images there. `main` only moves by fast-forwarding to a `staging` commit (the promotion), and CI then adds the `main` tag to that commit's existing images without rebuilding, so production runs exactly what was built on `staging`. There is no staging site; it can be its own change later.
- **`DEPLOYMENT.md` at the repository root becomes the one deploy guide**, written in plain steps for the Owner: what to create in Hetzner, Coolify and Cloudflare, how to deploy, how to roll back. The README's Deployment section and the Deploy section of `docs/operations.md` shrink to links. A `CLAUDE.md` rule keeps it current whenever a deploy step, service, image or variable changes.
- **Photos and backups stay in Hetzner Object Storage** (two private buckets, as in ADR 0007), in the same location as the servers. Its €6.49/month base charge is shared across the Owner's projects. Cloudflare R2 was considered and dropped.
- **Rejected:** self-hosted S3 on a server volume, hosting fully on Cloudflare, Coolify on the Owner's PC, a dedicated server per project.
- Server sizing, left open by archived wayfinder ticket 04, is settled by measuring the stack's memory before ordering the servers.
- **Out of scope:** the live deploy (the go-live change follows `DEPLOYMENT.md`), a running staging site, and lint or test runs in CI.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `platform-infrastructure`: "Single-server service topology" allows the app server to host other projects, provided city-notes' Postgres and Redis are isolated from them, and says Coolify runs on a different server. "Cloudflare in front of all public traffic" extends the no-inbound-web-port rule to every project on the server and to the Coolify dashboard. A new requirement, "Production images are built by CI", says the server only pulls images built from `staging` and that `main` reuses them unchanged.

## Impact

- **ADRs:** no change to ADR 0007. New ADR 0020 (one app server shared with other projects, free tiers rejected) and ADR 0021 (Coolify on its own small server) amend [ADR 0001](../../../docs/adr/0001-single-server-on-coolify-behind-cloudflare-tunnel.md). New ADR 0022 records images built in CI and the staging-first branch flow.
- **Code:** a new `.github/workflows/publish-image.yml` (image builds, tags and the Coolify deploy call). No application code changes.
- **Docs:** new `DEPLOYMENT.md`; `README.md` Deployment section and `docs/operations.md` Deploy section replaced by links (operations keeps secrets, Owner account, backups, restore and device checks); `docs/architecture.md`; `docs/development.md` (staging-first workflow and promotion); `CLAUDE.md` (Git workflow, "Where knowledge lives", "Finishing a task", vendored-docs index; the unused R2 pages removed from `docs/vendor/`).
- **Repository:** a `staging` branch on GitHub, made the default branch. GHCR packages are public, like the repository, so the server pulls without credentials.
- **Accounts:** none new. Two Hetzner Cloud servers on the Owner's existing account, the Object Storage subscription the runbook already needs, a Coolify API token and a Cloudflare Access service token stored as GitHub secrets at go-live.
- **Open questions:** whether the Object Storage base charge is per Hetzner project or per account (see design), and whether to add a monthly copy of the buckets to a Storage Box (€3.20/month).
