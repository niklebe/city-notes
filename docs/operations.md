# Operations

Runbook for a city-notes deployment (one city, for example ParoAdy): deploy, secrets, backups and restore, and the checks the Owner runs on real devices. The live deploy, production smoke test and Cloudflare cache check belong to a later go-live change; their sections are marked _TODO_.

## Deploy

The deploy guide is [DEPLOYMENT.md](../DEPLOYMENT.md) at the repository root: Hetzner, Coolify, Cloudflare and GitHub setup, deploying by promoting `staging` to `main`, rolling back, and the first-time checks. Not yet carried out: the live deploy belongs to a later go-live change. This runbook keeps what the guide links to: the Owner account, secrets, backups and restore, and the device tests. Reference docs: `docs/vendor/coolify/`, `docs/vendor/cloudflare/`, `docs/vendor/hetzner-object-storage/`.

## Sizing

Measured 2026-12-09 for [ADR 0020](adr/0020-one-app-server-shared-with-other-projects.md): the production images (`web` for `athens`, `worker`, `queues`) built from the Dockerfile targets, run with Postgres + PostGIS, Redis and an S3 stand-in on a throwaway second stack (removed with `down -v`), `docker stats --no-stream`. Three stock photos (Wikimedia Commons potholes) were uploaded through `/api/upload` and went through the real Analysis (2 published, 1 sent to review), with `WORKER_CONCURRENCY=2`.

| Service | Idle (MiB) | Peak during the uploads (MiB) |
|---|---|---|
| `web` | 67 | 95 |
| `worker` | 59 | 164 |
| `queues` | 28 | 28 |
| Postgres + PostGIS | 43 | 58 |
| Redis | 4 | 6 |
| **city-notes total** | **about 200** | **about 350** |

The database was almost empty, so Postgres will grow with data and shared buffers, and the `cloudflared` service (about 30 MB, estimated) and Coolify's proxy are not included. Allow about 1 GB for city-notes in production. **Choice:** the app server stays at **CX33 (4 vCPU / 8 GB)**, because the sizing question is now mostly about the Owner's other projects, not city-notes: it leaves about 6 GB for them. CX23 would also hold city-notes alone, but not with unknown other projects; go to CX43 only if city-notes plus those projects need more than about 6 GB. The Coolify server is a **CX23**. Re-measure with a real-size database after launch.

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

Every variable in `.env.example`. Production values live only in Coolify's environment settings for each app (the Docker Image apps of [DEPLOYMENT.md](../DEPLOYMENT.md)) (mark secret ones as **Secret** so they are hidden in logs and the UI); never in git. The root `.env` and `compose.yaml` are for local development only. Rows marked _local only_ are never set in Coolify.

| Variable | App | What it is | How to rotate |
|---|---|---|---|
| `CITY` | web (build and run), worker | The City Entry of `cities.config.ts` to serve, for example `athens` | Not secret. Changing it needs a new database and the `city-notes-web-<city>` image of the new city |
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
| `PLACE_SEARCH_URL` | web | Photon server for the Owner's place search; default `https://photon.komoot.io`, empty turns the search off ([Place search](#place-search)) | Not secret; read at runtime, change and restart |
| `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_PURGE_TOKEN` | web | The zone of the site's domain and an API token with only **Zone → Cache Purge** on it; Hide, Blur, Change photo and a hiding Report purge the City Note's photos from the edge ([ADR 0033](adr/0033-faces-and-plates-held-and-blurred-withdrawn-photos-purged.md)). Unset, the actions still work and log that nothing was purged | Create a new token in the Cloudflare dashboard (My Profile → API Tokens), update, redeploy, delete the old token |
| `SITE_URL` | web | Public origin, e.g. `https://notes.example`. Sign-in is accepted only from it; also the base of `og:image` links | Not secret; change and redeploy |
| `BULL_BOARD_USER`, `BULL_BOARD_PASSWORD` | queues | Basic auth for the queue dashboard (password ≥ 32 chars); not the Owner password. Basic auth has no rate limit, so keep the password generated | Generate a new password, update the `queues` app, redeploy; browsers ask again |
| `ANTHROPIC_API_KEY` | worker | Claude API key (L2, L1 fallback) | Create a new key in the Claude Console, update, redeploy, revoke the old one |
| `JEV_API_KEY`, `JEV_BASE_URL`, `L1_MODEL` | worker | thejevai.com gateway key now (`typesafe/jev-1.14`); TypeSafe direct later (`https://api.typesafe.ai/v1/systemone`, `jev-1.14.0`) | New key at the provider, update, redeploy |
| `L1_FALLBACK_MODEL`, `L2_MODEL`, `L1_HIGH_CONFIDENCE`, `L1_LOW_CONFIDENCE`, `L2_DAILY_CAP`, `WORKER_CONCURRENCY` | worker | Model ids and tuning | Not secret |
| `GEOCODER_URL`, `GEOCODER_USER_AGENT` | worker | The Nominatim server for street addresses and the name the worker gives it; both have defaults ([Street addresses](#street-addresses)) | Not secret; no personal contact details |
| `WEB_INTERNAL_URL`, `HEALTH_PORT` | worker | Internal web URL, health port (8081) | Not secret |
| Coolify API token | GitHub secret `COOLIFY_TOKEN` | Lets CI call Coolify's deploy API (deploy permission only) | Create a new token in Coolify (Keys & Tokens), update the GitHub secret, delete the old token |
| `COOLIFY_DEPLOY_URLS` | GitHub secret | The three apps' deploy URLs, one per line | Not secret on its own, but kept as a secret; change it when an app is re-created |
| Access service token (`CF_ACCESS_CLIENT_ID`, `CF_ACCESS_CLIENT_SECRET`) | GitHub secrets | Lets CI pass Cloudflare Access to reach the Coolify dashboard tunnel | Create a new service token in Zero Trust → Access → Service Auth, update both secrets, delete the old token |
| Coolify `APP_KEY` | Coolify server (`/data/coolify/source/.env`) and your password manager | Encrypts Coolify's stored secrets; without it a restored Coolify cannot read them | Do not rotate casually; follow Coolify's upgrade notes. Keep the password-manager copy current |
| Coolify's SSH key | Coolify server and your password manager | Lets Coolify manage the app server | Make a new key in Coolify, add its public half to the app server's `authorized_keys`, remove the old one |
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

## Place search

The Owner's pin maps (capture and review) search for streets and places with [Photon](adr/0028-place-search-from-public-photon-in-the-browser.md), called from the Owner's browser at `PLACE_SEARCH_URL`. The public komoot server is free, keyless and best effort: the Owner's search text and IP address go to it, never City Note Locations and nothing from Viewers. If it throttles or disappears, the search box says it is unavailable and capture still works.

- **Switching provider.** Set `PLACE_SEARCH_URL` on the `web` app to a self-hosted Photon (a Greece-only extract is small) and restart; any server with Photon's `/api` works. A future Content Security Policy needs its origin in `connect-src`.
- **Turning it off.** Set `PLACE_SEARCH_URL=` (empty) and restart: the search box disappears and pin maps work as before.

## Capture rules

What the Owner photographs, so the site stays on the right side of the law ([ADR 0033](adr/0033-faces-and-plates-held-and-blurred-withdrawn-photos-purged.md)):

- Photograph from public ground only: never step onto private property or into a building's entrance.
- Never photograph military areas or anything signed "Απαγορεύεται η φωτογράφηση" (photography prohibited). No drones.
- The site is non-commercial. Do not sell or license photos, above all photos of archaeological sites and monuments, whose commercial use needs a permit and fees.
- Frame the problem, not the people. A face or a number plate holds the City Note for review; Blur it before publishing.
- Captions describe what the photo shows. Put facts about duration, responsibility or complaints only in a Remark, and only when you know them to be true.

## Pre-launch legal checklist

Before the site is announced, and again after any change to what it collects:

1. Fill in the `legal` block of the City Entry in `cities.config.ts`: `controller` (your name, a pseudonym or an organisation; GDPR expects the controller's identity) and `contactEmail` (a dedicated address you read, not a personal mailbox: it is committed and public). The shipped values are placeholders.
2. Have a Greek media or data-protection lawyer read `/el/privacy` and `/en/privacy`, the landing copy (`cities/athens/landing-page-copy.md`) and the Caption rules (the "Guardrails for captions" in `packages/core/src/analysis/prompts.ts`).
3. Hetzner console → Object Storage → the photo bucket: versioning is **off**, so a Blur or Change photo leaves no older copy. If bucket backups are ever added, give them a retention limit and note it here.
4. Set `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_TOKEN` on the web app ([DEPLOYMENT.md](../DEPLOYMENT.md#3-cloudflare)), then work through [After deploying the publishing safeguards](#after-deploying-the-publishing-safeguards).
5. Sweep City Notes published before faces and plates held a City Note: Owner review → **Face or plate** lists every public City Note on which either layer saw one. Blur or hide each.
6. Check that the processors listed on the privacy page match the deployment (`.env.example`: storage, CDN, Analysis models, basemap, geocoder).

## After deploying the publishing safeguards

Once, after the first deploy that contains `publish-safeguards` ([ADR 0033](adr/0033-faces-and-plates-held-and-blurred-withdrawn-photos-purged.md)), with the [pre-launch legal checklist](#pre-launch-legal-checklist) step 1 already committed. `<domain>` is the site's domain; `<id>` a City Note id from its details URL.

1. **Migration.** `web` and `worker` run the migrator before they start; this release adds the nullable `faces_visible` and `plates_visible` columns to `judgement`. Check in the worker log that it started, or in Postgres: `\d judgement`. The migration only adds columns, so rolling back to the previous image is safe.
2. **Purge credentials.** In Coolify, set `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_TOKEN` on the `web` app ([DEPLOYMENT.md](../DEPLOYMENT.md#3-cloudflare), step 6) and redeploy it. Hide and Unhide any City Note: the `web` log must **not** say `cdn-purge: CLOUDFLARE_ZONE_ID / CLOUDFLARE_PURGE_TOKEN not set`, nor `purging … failed`.
3. **Withdrawn photos leave the edge.** Pick a published City Note you can blur harmlessly, and note its photo version `N` (the `?v=` in its image URL):
   ```sh
   U="https://<domain>/img/<id>/800.webp?v=N"
   curl -sI "$U" | grep -i cf-cache-status   # twice: the second says HIT
   ```
   Blur a small corner of the photo from its review item, wait a few seconds, then request `$U` again: it must answer `MISS` (or `EXPIRED`), and opening it shows the blurred photo. Hide the City Note: `$U` answers 404. Unhide it. If the old URL still answers `HIT` with the unblurred photo, the prefix purge does not cover query strings: switch `apps/web/lib/cdn-purge.ts` to purge each `?v=0..N` URL of the three widths by file, and repeat this step.
4. **Held photos stay private.** Open the image URL of a City Note in `needs-review` in a private window: 404. Signed in as the Owner, the review item still shows the photo.
5. **Privacy and contact.** Open `https://<domain>/el/privacy` and `/en/privacy`: they show your controller name and contact address, not the placeholders, and the second request of each answers `cf-cache-status: HIT`. The footer of the wall links to the page, and the feedback board shows the line on how to object.
6. **AI label.** A City Note whose Caption came from the Analysis shows "AI caption" under it; one with your Remark or an edited Caption shows none.
7. **Sweep.** Owner review → **Face or plate** lists every public City Note on which L1 or L2 saw a face or a plate. City Notes analysed before this release have no L2 answer, so the list relies on L1 for them; also page through the older wall once by eye. Blur or hide each one.
8. **New City Notes.** The next City Note with a face or a plate in it arrives in review as **Face or number plate**, not on the wall.

Note the date and anything that differed here.

## Disaster recovery

What is lost when a server dies: nothing that is not in the buckets. Photos and variants live in `city-notes-photos`; Postgres is dumped daily to `city-notes-backups` (at most one day of City Notes and feedback can be lost; their photos survive in the bucket). Redis holds only queue state: City Notes stuck mid-Analysis are requeued by the sweep after a restore. The images are on GHCR, so nothing needs building.

### Losing the app server

1. Order a new app server as in [DEPLOYMENT.md](../DEPLOYMENT.md#1-hetzner) (step 1.2 and 1.3), and add it to Coolify (step 2.3). Re-create the `city-notes` destination, Postgres and Redis, but do not start `web` or `worker` yet.
2. Find the newest dump: `aws --endpoint-url https://fsn1.your-objectstorage.com s3 ls s3://city-notes-backups/ --recursive | sort | tail -1`.
3. Restore it, either with Coolify's **Import backup** on the Postgres resource (it detects the custom format and uses `pg_restore`), or from any machine with Docker that can reach the database:
   ```sh
   TARGET_URL=postgres://... S3_ENDPOINT=https://fsn1.your-objectstorage.com \
   S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... BACKUP_BUCKET=city-notes-backups \
   scripts/db/restore.sh <object-key>
   ```
4. Deploy `web`, `worker` and `queues` (images tagged `main`). The migrator applies any migrations newer than the dump. The sweep requeues City Notes left in `uploaded` or `analysing`.
5. Point the app tunnel at the new server (its `cloudflared` service and token) and check `/api/health`.

### Losing the Coolify server

The running apps, their data and the site are untouched; only deploys and scheduled backups pause. Either restore the server from its Hetzner backup, or reinstall Coolify on a new CX23, restore `APP_KEY` into `/data/coolify/source/.env` and the SSH key from the password manager, re-add the app server and re-create the resources' settings. Then check a manual backup runs and update the dashboard tunnel and the `COOLIFY_DEPLOY_URLS` secret if the addresses changed.

`scripts/db/backup.sh` makes the same kind of dump by hand (for example before a risky migration).

### Rehearsal

`scripts/db/rehearse-restore.sh` dumps the source database to the backups bucket, restores that object into a fresh scratch database and compares exact row counts of every table (non-zero exit on any difference). Run it locally against the compose stack, and again on the production server before launch.

| Date | Where | Source → target | Result |
|---|---|---|---|
| 2026-12-02 | Local compose stack (Versity S3 gateway as the bucket) | `ra` → `ra_restore_check` | OK: all 8 tables match (city_note 1, district 7, neighbourhood 142, `__drizzle_migrations` 3, others 0) |
| 2026-12-02 | `compose.yaml` stack as a second project (own ports) | `ra` → `ra_restore_check` | OK: all 9 tables match (category_name 22, district 7, neighbourhood 142, `__drizzle_migrations` 5, others 0) |

## Evaluating the Analysis on production data

Export an Evaluation Set from a restored backup, never from the production database, as in [`TESTING.md`](../TESTING.md#from-production-data).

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
- **Sonnet costs more than design D7 estimated** ($0.0136 against $0.006–0.01), mostly output tokens for the bilingual Captions and Jokes (Jokes since dropped, [ADR 0025](adr/0025-image-first-city-notes-with-one-short-caption.md), so a call should now cost less; not re-measured). Still under the $0.02 target; at the default cap of 200 L2 calls a day the worst case is about $2.75 a day.
- **The thejevai credit lasts a long time:** at 2 credits per City Note, the €10 top-up covers roughly 50,000 City Notes, so the switch to TypeSafe direct is not a cost question.

## Production smoke test and cache safety

_TODO (go-live change):_ run once the site is deployed: the production smoke test (install the PWA, capture a City Note, watch it reach the wall and map within a minute, submit, approve and vote on a Suggestion) and the cache check through Cloudflare (`cf-cache-status` BYPASS/DYNAMIC on Owner pages and writes, HIT on the second image request).
