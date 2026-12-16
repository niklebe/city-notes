# Deployment guide

How to put city-notes on the internet and keep it there. Written for the Owner, in plain steps. Follow it top to bottom the first time; afterwards use [Deploy a change](#5-deploy-a-change) and [Roll back](#roll-back).

> **Not yet carried out.** Nothing is deployed. The go-live change follows this guide, ticks each step and fixes whatever turns out to be wrong. Steps marked _check on go-live_ name what to confirm. Keep this file current: whenever a deploy step, service, image or variable changes, change it here in the same commit.

## How it fits together

- **Two Hetzner servers.** The **app server** runs the apps (and your other open-source projects). The **Coolify server** only runs Coolify, the tool that starts, restarts and backs up the apps over SSH. If the Coolify server is down, the site keeps running; only deploys and scheduled backups wait.
- **Cloudflare in front of everything.** No server opens a web port. Cloudflare reaches the apps through outbound tunnels, so every request goes through Cloudflare. See [ADR 0020](docs/adr/0020-one-app-server-shared-with-other-projects.md) and [ADR 0021](docs/adr/0021-coolify-on-its-own-small-server.md).
- **Images are built by GitHub, not by the server.** Pushing to `staging` builds `city-notes-web-<city>`, `city-notes-worker` and `city-notes-queues` and publishes them to GHCR. Promoting `staging` to `main` tags those same images `main` and asks Coolify to redeploy. See [ADR 0022](docs/adr/0022-images-built-in-ci-promoted-from-staging.md) and [the workflow](.github/workflows/publish-image.yml).
- **Photos and backups live in Hetzner Object Storage**, two private buckets, so losing a server loses no photos ([ADR 0007](docs/adr/0007-photos-in-private-hetzner-bucket-served-through-web-app.md)).

Every variable named below is in the [secrets table](docs/operations.md#secrets).

## 1. Hetzner

1. **Coolify server:** Cloud server **CX23** (2 vCPU / 4 GB), Ubuntu LTS, location Falkenstein (`fsn1`). Turn **Backups** on (about €1.20/month): this server holds the only copy of Coolify's settings. Add your SSH key.
2. **App server:** Cloud server sized by the [Sizing table](docs/operations.md#sizing) (CX33 unless it says otherwise), Ubuntu LTS, `fsn1`, your SSH key. If CX plans are sold out, retry later or use another EU location. After the first login, add a 2 GB swap file:
   ```sh
   fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
   echo '/swapfile none swap sw 0 0' >> /etc/fstab
   ```
3. **Cloud Firewalls** (one per server, inbound only):
   - App server: TCP 22 from the Coolify server's IP and your own IP. Nothing else.
   - Coolify server: TCP 22 from your own IP. Port 8000 is open only during the install in step 2.1, then closed.
4. **Object Storage** in `fsn1`: two private buckets, `city-notes-photos` and `city-notes-backups`, and one S3 key pair. Endpoint `https://fsn1.your-objectstorage.com`, virtual-host addressing (`S3_FORCE_PATH_STYLE=false`). A Hetzner key reaches every bucket in its project, so never use this key in another project.

## 2. Coolify

1. **Install Coolify** on the Coolify server (`curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`) and open `http://<coolify-server-ip>:8000` once to create your account. Then set up its tunnel and Access policy (step 3.2) and **close port 8000** in the firewall.
2. **Save two things in your password manager now:** Coolify's `APP_KEY` (in `/data/coolify/source/.env` on the Coolify server) and the SSH private key Coolify made. They let you rebuild Coolify without touching the apps ([Disaster recovery](docs/operations.md#disaster-recovery)).
3. **Add the app server** under Servers (SSH, user `root`, Coolify's key added to the app server's `authorized_keys`), and let Coolify validate it.
4. **Project and destination:** create a project `city-notes`, and under the app server a destination (Docker network) named `city-notes`. Put all five resources below on it, so other projects cannot reach the database.
5. **Postgres:** a PostgreSQL resource with the custom image `postgis/postgis:17-3.5`, database `city_notes`, no public port.
6. **Redis:** a Redis resource with custom config `appendonly yes` and `maxmemory-policy noeviction`, no public port.
7. **S3 storage and backup:** under Storages add the Hetzner endpoint, region `fsn1`, bucket `city-notes-backups` and the key pair; validate it. On the Postgres resource add a backup schedule: daily `0 3 * * *`, database `city_notes` only, S3 enabled, **Local copy: delete after S3 upload**, **Days to keep: 14**. Run it once by hand and check the dump appears in `city-notes-backups`.
8. **The three apps**, each a **Docker Image** resource on the `city-notes` destination, image on `ghcr.io/<github-owner>/` (the packages are public, so no registry login), tag `main`:
   - `web`: image `city-notes-web-<city>` (for example `city-notes-web-athens`), port 3000, domain `https://<domain>` with **Redirect HTTP to HTTPS: Disabled** (the tunnel speaks HTTP to Coolify's proxy), health check path `/api/health`. Variables: `CITY` (the same City Entry the image was built for) and the `web` and shared rows of the secrets table.
   - `worker`: image `city-notes-worker`, no domain, no exposed port; the image's own health check (port 8081) applies. Variables: `CITY`, `WEB_INTERNAL_URL` (the `web` container's internal URL on the `city-notes` network, for example `http://<web-container-name>:3000`) and the `worker` and shared rows.
   - `queues`: image `city-notes-queues`, port 3000, domain `https://queues.<domain>`, **Redirect HTTP to HTTPS: Disabled**; leave Coolify's health check off (the image's counts a 401 as healthy). Only `REDIS_URL`, `BULL_BOARD_USER`, `BULL_BOARD_PASSWORD` (generate with `openssl rand -base64 48`).

   Mark secret variables as **Secret**. `web` and `worker` run the migrator before they start (a release that lets the Owner change a photo adds the `photo_version` column and widens the `public_city_note` view; the migration is additive, and the previous image ignores it, so rollback is safe). The web image build downloads the Roboto Condensed font from Google Fonts (`next/font`), so the build runner needs internet access. `web` also takes the optional `PLACE_SEARCH_URL` (the Owner's place search; default komoot's public Photon, empty turns it off). If you ever add a Content Security Policy, its `connect-src` must include that URL's origin. Once `web` is healthy, create the [Owner account](docs/operations.md#owner-account).
9. **Deploy API:** in each app copy its **Webhook** deploy URL (`/api/v1/deploy?uuid=<uuid>`), and create a Coolify **API token** (Keys & Tokens, deploy permission only). These become GitHub secrets in step 4.

## 3. Cloudflare

1. Add the domain to Cloudflare (nameservers at the registrar).
2. **Coolify dashboard tunnel:** Zero Trust → Networks → Tunnels → create a tunnel, run `cloudflared` on the Coolify server with its token, and add a public hostname `coolify.<domain>` → `http://localhost:8000`. Add an **Access** application for `coolify.<domain>` that allows only your email. Add a second policy of action _Service Auth_ for the **service token** `github-deploy` (Access → Service Auth → create it; copy its Client ID and Secret).
3. **App tunnel:** a second tunnel for the app server. In Coolify add the **Cloudflared** service on the app server with that tunnel's token. Public hostnames, all to `http://localhost:80` (Coolify's proxy, which routes by domain): `<domain>`, `queues.<domain>`, and the hostnames of your other projects. DNS gets a proxied CNAME automatically.
4. **SSL/TLS:** mode Full. **Cache rules:** respect origin `Cache-Control` (the app sends `private, no-store` on Owner and write routes, `public, s-maxage=60` on public pages, `immutable` on `/img/*`), bypass cache when the cookie header contains `cn.session_token`, and a second rule bypassing the cache for `queues.<domain>`.
5. **Turnstile:** create a widget for `<domain>` and put its keys in the `web` variables.
6. **Cache purge token:** My Profile → API Tokens → Create Token → Custom token with the single permission **Zone → Cache Purge → Purge**, limited to the zone of `<domain>`. Put it in the `web` app as `CLOUDFLARE_PURGE_TOKEN` (Secret), and the zone's id (domain Overview → API → Zone ID) as `CLOUDFLARE_ZONE_ID`. Hide, Blur, Change photo and a hiding Report use it to take withdrawn photos off the edge ([ADR 0033](docs/adr/0033-faces-and-plates-held-and-blurred-withdrawn-photos-purged.md)).

## 4. GitHub

Repository → Settings → Secrets and variables → Actions → add:

| Secret | Value |
|---|---|
| `COOLIFY_TOKEN` | The Coolify API token from step 2.9 |
| `COOLIFY_DEPLOY_URLS` | The three apps' deploy URLs, one per line, using the `https://coolify.<domain>` address |
| `CF_ACCESS_CLIENT_ID`, `CF_ACCESS_CLIENT_SECRET` | The `github-deploy` service token from step 3.2 |

Until all four exist, a promotion still tags the images but skips the redeploy and says so in the run.

After the first push to `staging`, open each package under your GitHub profile → Packages → Package settings and make it **Public**.

## 5. Deploy a change

Before the first promotion to `main`, work through the [pre-launch legal checklist](docs/operations.md#pre-launch-legal-checklist).

1. Work lands on `staging`. Every push builds the images; watch the **Publish images** run on GitHub until it is green.
2. Check the change on `staging` first: run its images locally or on a [second stack](docs/development.md#a-second-stack). There is no staging website.
3. Promote: `git push origin staging:main`. Git only allows a fast-forward, so `main` is always a commit whose images already exist. CI adds the `main` tag to them (it fails and tags nothing if one is missing) and asks Coolify to redeploy the three apps.
4. See that it worked: the **Publish images** run on `main` is green, the apps show a new deployment in Coolify, and `https://<domain>/api/health` answers 200.

### Roll back

In Coolify set the app's image tag to an earlier `sha-<short>` (each commit built on `staging` has one) and redeploy. When the fix is promoted, set the tag back to `main`.

## 6. First-time checks (_check on go-live_)

- `https://<domain>/api/health` answers 200 through Cloudflare, and `https://queues.<domain>/` answers 401 without credentials.
- Signing in at `https://<domain>/owner/sign-in` lands on the capture screen; the cookie is `__Secure-cn.session_token`.
- `curl -m 5 -H 'Host: <domain>' http://<app-server-ip>/` times out (the firewall blocks it), and the same for HTTPS.
- A container of another project on the app server cannot reach city-notes' Postgres or Redis.
- Port 8000 on the Coolify server does not answer.
- Stop the Coolify server for a minute: the site still answers. Start it again.
- After 03:00 the first nightly dump is in `city-notes-backups`.
- A real promotion deploys through the Access service token (the deploy step is green, not skipped).
- Withdrawn photos leave the edge: open a published City Note's photo URL twice (`cf-cache-status: HIT`), Blur something on it, then request the **old** `?v=` URL again: it shows the blurred photo (`MISS`, not `HIT`). Hide the City Note: the same URL answers 404. If the old URL still answers `HIT` with the unblurred photo, the prefix purge does not cover query strings; switch `cdn-purge.ts` to purging each `?v=0..current` URL by file.
- Then run the [production smoke test and cache check](docs/operations.md#production-smoke-test-and-cache-safety).
