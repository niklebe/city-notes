# Operations

Runbook for a city-notes deployment (one city, for example Ridiculous Athens): deploy, secrets, backups and restore, and the checks the Owner runs on real devices. The live deploy, production smoke test and Cloudflare cache check belong to a later go-live change; their sections are marked _TODO_.

## Deploy

Not yet carried out: the live deploy belongs to a later go-live change. This is the procedure to follow then; steps marked _check on go-live_ name what to confirm. The three images build from a clean checkout, and `web` and `worker` have been started locally with production-like variables and turned healthy (2026-12-02). Reference docs: `docs/vendor/coolify/`, `docs/vendor/cloudflare/`, `docs/vendor/hetzner-object-storage/`.

### 1. Hetzner

1. **Server:** a Cloud server with 4 vCPU / 8 GB, Ubuntu LTS, in the same location as the buckets (Falkenstein, `fsn1`). Add your SSH key.
2. **Cloud Firewall** on the server: inbound TCP 22 from your own IP only, nothing else. Ports 80, 443 and 8000 stay closed, because Cloudflare reaches the app through the outbound tunnel. This is what makes direct origin access fail.
3. **Object Storage** in `fsn1`: create two private buckets, `city-notes-photos` and `city-notes-backups`, and one S3 key pair with access to both. Endpoint: `https://fsn1.your-objectstorage.com`, virtual-host addressing (`S3_FORCE_PATH_STYLE=false`).

### 2. Coolify

1. Install Coolify on the server (`curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`). Reach its dashboard through an SSH tunnel (`ssh -L 8000:localhost:8000 server`), since port 8000 is firewalled.
2. **Postgres:** a new PostgreSQL resource with the custom image `postgis/postgis:17-3.5`. Do not expose a public port. The app's migrator creates the `postgis`, `pg_trgm` and `unaccent` extensions on first start.
3. **Redis:** a Redis resource with custom config `appendonly yes` and `maxmemory-policy noeviction`. No public port.
4. **S3 storage:** under Storages, add the Hetzner endpoint, region `fsn1`, bucket `city-notes-backups` and the key pair; validate it.
5. **Backups:** on the Postgres resource, add a backup schedule: daily at 03:00 (`0 3 * * *`), database `city_notes` only (gives a `pg_dump --format=custom` file), S3 enabled with the storage above, **Local copy: delete after S3 upload**, S3 retention **Days to keep: 14**. Run it once by hand and check that the dump appears in `city-notes-backups`.
6. **GitHub source:** connect the repository through the Coolify GitHub App so pushes to `main` deploy automatically.
7. **`web` app:** Dockerfile build pack, branch `main`, base directory `/`, Dockerfile `Dockerfile`, build stage target `web`, port 3000, domain `https://<domain>`, health check path `/api/health`. On the Domains page set **Redirect HTTP to HTTPS: Disabled** (the tunnel speaks HTTP to Coolify's proxy). Environment variables: see Secrets below; `CITY` must be there both at build time (Coolify's build variable) and at run time. _Check on go-live:_ the image is the `web` target, not the default last stage (`worker`).
8. **`worker` app:** same repository and branch, build stage target `worker`, no domain and no exposed port. The image's own `HEALTHCHECK` (port 8081) tells Coolify whether it is healthy. Set `WEB_INTERNAL_URL` to the `web` app's internal URL on the Coolify network (for example `http://<web-container-name>:3000`).
9. `web` and `worker` run `migrate.js` before starting (advisory-locked, so whichever starts first migrates; both prepare the database for `CITY`: Site Languages, Category names and places). It refuses a database already prepared for another city. Once `web` is healthy, create the [Owner account](#owner-account).
10. **`queues` app** (the read-only queue dashboard, [ADR 0012](adr/0012-read-only-queue-dashboard-behind-basic-auth.md)): same repository and branch, Dockerfile build pack, build stage target `queues`, port 3000, domain `https://queues.<domain>`, **Redirect HTTP to HTTPS: Disabled**. Leave Coolify's own health check off: the image's `HEALTHCHECK` applies, and it counts a 401 as healthy. Set only `REDIS_URL`, `BULL_BOARD_USER` and `BULL_BOARD_PASSWORD` (generate it with `openssl rand -base64 48`). The container exits, naming the setting, if one is missing or the password is shorter than 32 characters.

### 3. Cloudflare

1. Add the domain to Cloudflare (nameservers at the registrar).
2. **Tunnel:** Zero Trust → Networks → Tunnels → create a tunnel, copy its token. In Coolify, add the **Cloudflared** service with that token and deploy it.
3. **Route:** in the tunnel, add a public hostname `<domain>` → service `http://localhost:80` (Coolify's proxy, which routes by domain to `web`). DNS gets a proxied CNAME automatically. Add a second public hostname `queues.<domain>` → the same service.
4. **SSL/TLS:** mode Full. **Cache rules:** respect origin `Cache-Control` (the app sends `private, no-store` on Owner and write routes, `public, s-maxage=60` on public pages, `immutable` on `/img/*`), and bypass cache when the cookie header contains `cn.session_token` (over HTTPS the cookie is `__Secure-cn.session_token`). Add a second rule: hostname equals `queues.<domain>` → bypass cache.
5. **Turnstile:** create a widget for `<domain>`; put its keys in the `web` environment.

### 4. Verify (_check on go-live_)

- `https://<domain>/api/health` answers 200 through Cloudflare.
- Signing in at `https://<domain>/owner/sign-in` lands on the capture screen, and the cookie is `__Secure-cn.session_token`. If every sign-in is refused, check that `SITE_URL` is exactly this origin.
- `curl -s -o /dev/null -w '%{http_code}' -X POST https://<domain>/api/auth/sign-up/email` answers 404.
- `curl -si https://queues.<domain>/api/queues` answers 401 with no queue data. With `-u <user>:<password>` added it lists the `analysis` and `geocode` queues, and on a repeated request `cf-cache-status` is never `HIT`.
- `curl -m 5 http://<server-ip>/` and `https://<server-ip>/` time out (firewall), so the origin is reachable only through the tunnel.
- After 03:00 the first scheduled dump is in `city-notes-backups`.

## Owner account

There is one account, and only this command creates or changes it; the web app offers no sign-up and no password reset. On the server, open a shell in the running `web` container (`docker exec -it <web-container> bash`, or Coolify's Terminal with `bash`) and run:

```sh
read -rp 'Owner email: ' OWNER_EMAIL
read -rsp 'Owner password (16 characters or more): ' OWNER_PASSWORD; echo
export OWNER_EMAIL OWNER_PASSWORD
node /app/migrate/owner.js
unset OWNER_EMAIL OWNER_PASSWORD
```

`read -s` keeps the password out of the shell history. Do not add `OWNER_EMAIL` or `OWNER_PASSWORD` to the app's Coolify variables: the web app has no use for them. The command prints `owner: created`, `password-changed` or `replaced` (a new email address).

- **Change the password, or sign out every device:** run it again (the same password also ends every session).
- **Forgotten password or locked out:** run it with a new password. There is no recovery through the web.
- **"Too many attempts":** each address gets 5 sign-in attempts in 15 minutes, successful ones included. Wait, or clear the counters in the Postgres resource's terminal: `psql -U <user> -d city_notes -c 'delete from rate_limit;'`.

## Secrets

Every variable in `.env.example`. Production values live only in Coolify's environment settings for each app (mark secret ones as **Secret** so they are hidden in logs and the UI); never in git. The root `.env` and `compose.yaml` are for local development only. Rows marked _local only_ are never set in Coolify.

| Variable | App | What it is | How to rotate |
|---|---|---|---|
| `CITY` | web (build and run), worker | The City Entry of `cities.config.ts` to serve, for example `athens` | Not secret. Changing it needs a new database and a `web` rebuild |
| `DATABASE_URL` | web, worker | Internal Postgres URL from the Coolify resource | Change the DB password in Coolify, update both apps, redeploy |
| `REDIS_URL` | web, worker, queues | Internal Redis URL | Change the Redis password in Coolify, update all three apps, redeploy |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET_PHOTOS`, `S3_FORCE_PATH_STYLE` | web, worker | `https://fsn1.your-objectstorage.com`, `fsn1`, `city-notes-photos`, `false` | Not secret |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | web, worker | Hetzner S3 key pair | Create a new key in the Hetzner console, update both apps and the Coolify S3 storage, redeploy, then delete the old key |
| `REVALIDATE_SECRET` | web, worker | Bearer secret of `/api/internal/revalidate` (≥ 32 chars of letters, digits and `. _ ~ + / -`) | Set the same new value on both apps and redeploy both |
| `BETTER_AUTH_SECRET` | web | Signs the Owner's session cookie (≥ 32 chars) | Change it and redeploy: every Owner session ends |
| `OWNER_EMAIL`, `OWNER_PASSWORD` | _never in Coolify_ | Read only by the [Owner account](#owner-account) command (locally, by the `migrate` service) | Run the command again |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | web | Turnstile widget keys | Rotate the secret in the Cloudflare dashboard, update, redeploy (the site key is public; it is read at runtime, so updating the variable and redeploying is enough) |
| `IP_HASH_SALT` | web | Salt for hashed IPs on the feedback board | Changing it only makes old and new hashes incomparable |
| `NEXT_PUBLIC_MAP_STYLE_LIGHT`, `NEXT_PUBLIC_MAP_STYLE_DARK` | web | maptoolkit style URLs | Not secret; read at runtime, no rebuild needed |
| `SITE_URL` | web | Public origin, e.g. `https://notes.example`. Sign-in is accepted only from it; also the base of `og:image` links | Not secret; change and redeploy |
| `BULL_BOARD_USER`, `BULL_BOARD_PASSWORD` | queues | Basic auth for the queue dashboard (password ≥ 32 chars); not the Owner password. Basic auth has no rate limit, so keep the password generated | Generate a new password, update the `queues` app, redeploy; browsers ask again |
| `ANTHROPIC_API_KEY` | worker | Claude API key (L2, L1 fallback) | Create a new key in the Claude Console, update, redeploy, revoke the old one |
| `JEV_API_KEY`, `JEV_BASE_URL`, `L1_MODEL` | worker | thejevai.com gateway key now (`typesafe/jev-1.14`); TypeSafe direct later (`https://api.typesafe.ai/v1/systemone`, `jev-1.14.0`) | New key at the provider, update, redeploy |
| `L1_FALLBACK_MODEL`, `L2_MODEL`, `L1_HIGH_CONFIDENCE`, `L1_LOW_CONFIDENCE`, `L2_DAILY_CAP`, `WORKER_CONCURRENCY` | worker | Model ids and tuning | Not secret |
| `GEOCODER_URL`, `GEOCODER_USER_AGENT` | worker | The Nominatim server for street addresses and the name the worker gives it; both have defaults ([Street addresses](#street-addresses)) | Not secret; no personal contact details |
| `WEB_INTERNAL_URL`, `HEALTH_PORT` | worker | Internal web URL, health port (8081) | Not secret |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | _local only_ | What the local Postgres container is created with; must agree with the local `DATABASE_URL` | Throwaway; applied only to an empty volume |
| `DEV_WEB_PORT`, `DEV_POSTGRES_PORT`, `DEV_REDIS_PORT`, `DEV_S3_PORT`, `DEV_WORKER_PORT`, `DEV_QUEUES_PORT` | _local only_ | Ports the local stack publishes | Not secret |

Generate long random values with `openssl rand -base64 48`.

### Authentication dependencies

Sign-in rests on `better-auth` and the internal route on `hono`, both pinned exactly. Both have had security advisories: check them (`pnpm audit`, and each project's GitHub security page) at least monthly and upgrade promptly. After a `better-auth` upgrade run `pnpm test:integration`: it fails if a new account endpoint appeared or the generated tables need regenerating.

## Street addresses

The worker reverse-geocodes each City Note through the public `nominatim.openstreetmap.org` ([ADR 0016](adr/0016-street-addresses-from-public-nominatim.md)). Its [usage policy](https://operations.osmfoundation.org/policies/nominatim/) binds us: at most 1 request per second, an identifying User-Agent, OpenStreetMap attribution on the pages, no autocomplete or systematic queries, and access can be withdrawn at any time. The queue's limiter and the adapter keep the rate; run only one environment against the public server. After a place seed or restore, City Notes without a lookup are worked off 20 per 5 minute sweep.

- **Outage or block.** Nothing else is affected: City Notes publish without an address. Failed lookups leave the `geocode` queue and are queued again by the sweep after 6 hours. The worker log shows `geocode <id> attempt n: …`; a 429 rests the queue for 15 minutes. How many wait: `select count(*) from city_note where geocoded_at is null;`.
- **Switching provider.** Set `GEOCODER_URL` on the `worker` app to any server speaking the Nominatim `/reverse` API (self-hosted or commercial, if its terms allow storing results) and redeploy. A provider with another API needs a new adapter (`packages/core/src/geocoder.ts`).
- **Looking a City Note up again.** `update city_note set geocoded_at = null, geocode_attempted_at = null where id = '…';` and the next sweep queues it.
- **Dashboard.** The queue dashboard shows the `geocode` queue next to `analysis`.

## Disaster recovery

What is lost when the server dies: nothing that is not in the buckets. Photos and variants live in `city-notes-photos`; Postgres is dumped daily to `city-notes-backups` (at most one day of City Notes and feedback can be lost; their photos survive in the bucket). Redis holds only queue state: City Notes stuck mid-Analysis are requeued by the sweep after a restore.

### Restore procedure

1. Build a new server and Coolify as in Deploy (steps 1–2.4), but do not start `web` or `worker` yet.
2. Find the newest dump: `aws --endpoint-url https://fsn1.your-objectstorage.com s3 ls s3://city-notes-backups/ --recursive | sort | tail -1`.
3. Restore it, either with Coolify's **Import backup** on the Postgres resource (it detects the custom format and uses `pg_restore`), or from any machine with Docker that can reach the database:
   ```sh
   TARGET_URL=postgres://... S3_ENDPOINT=https://fsn1.your-objectstorage.com \
   S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... BACKUP_BUCKET=city-notes-backups \
   scripts/db/restore.sh <object-key>
   ```
4. Deploy `web` and `worker`. The migrator applies any migrations newer than the dump. The sweep requeues City Notes left in `uploaded` or `analysing`.
5. Re-create the Cloudflare tunnel route (or reuse the tunnel token) and check `/api/health`.

`scripts/db/backup.sh` makes the same kind of dump by hand (for example before a risky migration).

### Rehearsal

`scripts/db/rehearse-restore.sh` dumps the source database to the backups bucket, restores that object into a fresh scratch database and compares exact row counts of every table (non-zero exit on any difference). Run it locally against the compose stack, and again on the production server before launch.

| Date | Where | Source → target | Result |
|---|---|---|---|
| 2026-12-02 | Local compose stack (Versity S3 gateway as the bucket) | `ra` → `ra_restore_check` | OK: all 8 tables match (city_note 1, district 7, neighbourhood 142, `__drizzle_migrations` 3, others 0) |
| 2026-12-02 | `compose.yaml` stack as a second project (own ports) | `ra` → `ra_restore_check` | OK: all 9 tables match (category_name 22, district 7, neighbourhood 142, `__drizzle_migrations` 5, others 0) |

## Owner device tests

Run these on real phones and record the result in the table. They come from archived wayfinder ticket #15. The app does not depend on the answers (the manual pin covers geolocation failure, EXIF GPS is never trusted, and the map draws markers as MapLibre layers rather than HTML), but the results tell us whether those fallbacks are needed often.

How to run:

1. **iOS standalone geolocation prompt.** On an iPhone, open the site in Safari, add it to the Home Screen, sign in, and start a capture so the location prompt appears; allow it. Close the app fully (swipe it away), reopen it from the Home Screen and start another capture. Repeat after a phone restart. Record whether iOS asks again each launch, once per day, or never.
2. **Android EXIF on camera captures.** In Chrome on Android, open the installed app and take a photo with the capture button (camera, not gallery). Before upload, the app reads the file; check in the browser dev tools (remote debugging) or by downloading the original from the bucket whether the JPEG still contains GPS EXIF. Informational only: the app uses the device fix, not EXIF.
3. **iOS map performance.** On an iPhone in Safari, open the map with about 50 City Notes visible (or the 2,000-point fixture once it exists), pan and pinch-zoom for 30 seconds. Record whether panning stays smooth, whether markers and clusters keep their size, and whether the page ever reloads.
4. **Gallery photos on iPhone and Android.** In the installed app, tap "Choose from gallery or files" and pick an older photo taken with the same phone (on the iPhone, one stored as HEIC). Record whether Captured at is prefilled from the photo or from the file's date, and whether the City Note uploads and gets through Analysis (its Status in the review queue, or on the wall). Known on 2026-12-02: the worker cannot decode an HEVC HEIC, so one that arrives unconverted ends in `needs-review` as `unreadable_photo`; a HEIC that the phone's browser converts to JPEG before upload is fine.

This gallery/files path is also the way to capture from a desktop browser: the coordinates are typed, pasted or pinned, and the desktop's own location is never used. "Take photo" on a desktop opens a file dialog but records the desktop's location, so do not use it there.

| # | Check | Device / OS / browser | Date | Result | Notes |
|---|---|---|---|---|---|
| 1 | iOS standalone: geolocation prompt persists across launches? | | | | |
| 2 | Android Chrome: EXIF GPS survives `capture` photos? | | | | |
| 3 | iOS Safari: map with ~50 markers smooth and correctly scaled? | | | | |
| 4 | Android Chrome: "Install app", then launch from the home screen: opens standalone (no browser bar) on the capture screen when signed in? | | | | |
| 5 | iOS Safari: "Add to Home Screen", then launch: opens standalone on the capture screen when signed in? | | | | |
| 6 | iPhone gallery photo (HEIC): date prefills from the photo? Uploads and gets through Analysis? | | | | |
| 7 | Android gallery photo: date prefills from the photo? Uploads and gets through Analysis? | | | | |

## Pipeline cost and disagreement

Re-run with real captures once they exist: `pnpm --filter @city-notes/core exec tsx scripts/run-sample.ts <photo-dir> --json out.json` (needs the compose stack and real keys in `.env`; each photo becomes a City Note in the local database, visible in the review queue).

### Run 1: 2026-12-02, 20 stock photos

No Owner captures exist yet, so the set is close-ups of the kinds of problems the site is about, freely licensed from Wikimedia Commons ([Potholes](https://commons.wikimedia.org/wiki/Category:Potholes), [Damaged sidewalks](https://commons.wikimedia.org/wiki/Category:Damaged_sidewalks)): 10 potholes (road, sidewalk, gravel-patched, covered, a heap of rubble), 6 broken or uneven sidewalks, plus the 4 earlier fixture photos (pothole, overflowing bin, car on the sidewalk, an Exarchia street). Models: L1 `typesafe/jev-1.14` through thejevai.com, fallback `claude-haiku-5-5`, L2 `claude-sonnet-5-5` at low effort.

| Measure | Result |
|---|---|
| Published automatically | 16 of 20 |
| Sent to review | 4: layer disagreement 3, low L2 confidence 1 |
| L1 answered by Jev | 19 of 20 (one fell back to Haiku, see below) |
| Cost per City Note | **$0.0138** (Jev $0.0002, 2 credits; Sonnet $0.0136) |
| Total | $0.275 (Jev $0.004, Sonnet $0.271) |
| Time per City Note | 7.3 s on average, all four stages |

Categories from L2: `pothole` 6, `broken-pavement` 6, `botched-repair` 3, `bad-parking`, `garbage-overflow`, `graffiti-vandalism`, `illegal-dumping` and `leftover-hazard` 1 each.

The four review cases were all genuinely ambiguous: a missing patch of sidewalk paving (L1 road surface, L2 `broken-pavement`), the Exarchia street (L1 unsure about the pavement at 0.29, L2 graffiti), a pile of rubble at the kerb (L1 works at 0.28, L2 `illegal-dumping`) and a cluster of potholes L2 itself rated low confidence. No City Note was published with a wrong-looking Category.

Findings and fixes:

- **Jev on detailed wide photos.** A 1568×707 gravel close-up could not be shrunk under the gateway's ~22 KB image budget at JPEG quality 30, so Jev was never called and Haiku answered. `prepareJevImage` now goes down to quality 15 and a 280 px short side; the same photo then fits at 665×300 and Jev answered (road surface, 0.99). The stored Triage now also records the primary model's error whenever the fallback answers.
- **Sonnet costs more than design D7 estimated** ($0.0136 against $0.006–0.01), mostly output tokens for the bilingual Captions and Jokes. Still under the $0.02 target; at the default cap of 200 L2 calls a day the worst case is about $2.75 a day.
- **The thejevai credit lasts a long time:** at 2 credits per City Note, the €10 top-up covers roughly 50,000 City Notes, so the switch to TypeSafe direct is not a cost question.
- Jokes read as written natively in both languages, for example "The repair is a scoop of loose gravel, as if asphalt were optional." / «Το μπάλωμα έγινε με χαλίκια, σαν η άσφαλτος να είναι προαιρετική.» None targeted a person, a business or a plate.

## Production smoke test and cache safety

_TODO (go-live change):_ run once the site is deployed: the production smoke test (install the PWA, capture a City Note, watch it reach the wall and map within a minute, submit, approve and vote on a Suggestion) and the cache check through Cloudflare (`cf-cache-status` BYPASS/DYNAMIC on Owner pages and writes, HIT on the second image request).
