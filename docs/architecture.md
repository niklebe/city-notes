# Architecture

How city-notes fits together: the services, what each package owns, and how a City Note travels from the Owner's phone to the public wall and map. Behaviour is specified in [`openspec/specs/`](../openspec/specs/), the reasons behind each choice are in the [ADRs](adr/), and terms are defined in the [glossary](../GLOSSARY.md). This document explains; where it and a spec disagree, the spec wins.

## Services

```mermaid
flowchart LR
  owner([Owner phone<br/>PWA])
  viewer([Viewers])
  subgraph cf[Cloudflare]
    edge[CDN cache<br/>+ Turnstile]
    tunnel[Tunnel]
  end
  subgraph server[Hetzner app server, shared with other projects]
    web[web<br/>Next.js]
    worker[worker<br/>BullMQ]
    queues[queues<br/>Bull Board, read-only]
    pg[(Postgres<br/>+ PostGIS)]
    redis[(Redis<br/>AOF, noeviction)]
  end
  s3[(Hetzner Object Storage<br/>city-notes-photos, city-notes-backups)]
  jev[Jev L1<br/>thejevai.com gateway]
  claude[Claude API<br/>Sonnet L2, Haiku L1 fallback]
  tiles[maptoolkit.org<br/>basemap]
  geo[Nominatim<br/>street addresses]

  owner --> edge
  viewer --> edge
  edge --> tunnel --> web
  tunnel --> queues
  queues --> redis
  web --> pg
  web --> redis
  web --> s3
  worker --> pg
  worker --> redis
  worker --> s3
  worker --> jev
  worker --> claude
  worker --> geo
  worker -- revalidate tags --> web
  viewer -. map tiles .-> tiles
  owner -. map tiles .-> tiles
```

The apps run on one Hetzner app server, shared with the Owner's other projects, behind a Cloudflare Tunnel, with no open inbound web port ([ADR 0001](adr/0001-single-server-on-coolify-behind-cloudflare-tunnel.md), [ADR 0020](adr/0020-one-app-server-shared-with-other-projects.md)); city-notes' five services sit on their own Docker network there. Coolify runs on a second, small server behind its own tunnel and Cloudflare Access, and manages the app server over SSH ([ADR 0021](adr/0021-coolify-on-its-own-small-server.md)); if it is down the site keeps serving. The images are built by GitHub Actions and pulled from GHCR: pushes to `staging` build and tag them, and promoting `staging` to `main` (a fast-forward) tags the same images `main` and asks Coolify to redeploy ([ADR 0022](adr/0022-images-built-in-ci-promoted-from-staging.md), [DEPLOYMENT.md](../DEPLOYMENT.md)). Postgres is the single system of record ([ADR 0002](adr/0002-postgis-postgres-as-single-system-of-record.md)); Redis holds only queue state and the rate-limit counters of the feedback board and Reports. Photos live in a private bucket and reach the public only through the web app ([ADR 0007](adr/0007-photos-in-private-hetzner-bucket-served-through-web-app.md)). The `web` app and the queue dashboard are the only services reachable from the internet; the dashboard has its own hostname and basic auth, and only reads Redis ([ADR 0012](adr/0012-read-only-queue-dashboard-behind-basic-auth.md)). Browsers fetch the basemap straight from maptoolkit.org ([ADR 0008](adr/0008-maptoolkit-basemap-behind-configurable-style-url.md)).

| Service | Code | Role |
|---|---|---|
| `web` | [`apps/web`](../apps/web/README.md) | The Next.js PWA: Owner capture and review, public wall, map and detail pages, feedback board, image route, health check, internal revalidation route |
| `worker` | [`apps/worker`](../apps/worker/README.md) | Runs the Analysis stages and the address lookups from the BullMQ queues; a small health server on port 8081; no public port |
| `queues` | [`Dockerfile`](../Dockerfile) target `queues`, [`docker/queues-entrypoint.sh`](../docker/queues-entrypoint.sh) | The official Bull Board image showing the jobs of the `analysis` and `geocode` queues, read-only; refuses to start without credentials |
| Postgres | `postgis/postgis:17-3.5` | City Notes, Triage and Judgement rows, places, Reports, Suggestions and Votes, search index |
| Redis | `redis:7.4` | The `analysis` and `geocode` queues, the daily L2 call counter, rate-limit windows |
| Object Storage | Hetzner, `fsn1` | Originals, WebP variants and analysis JPEGs in `city-notes-photos`; database dumps in `city-notes-backups` |

**Locally**, [`compose.yaml`](../compose.yaml) runs the same shape on one machine: Postgres, Redis, an S3 stand-in, a one-shot `migrate` service, `web` and `worker` from source (the `dev` target of the [`Dockerfile`](../Dockerfile)) and the queue dashboard, all configured by the root `.env` ([ADR 0013](adr/0013-compose-dev-stack-with-one-env-file.md), [development.md](development.md#2-the-local-stack)). Production does not use it: Coolify runs the images CI built from the `web`, `queues` and `worker` targets and holds each app's variables.

## One city per deployment

[`cities.config.ts`](../cities.config.ts) holds a City Entry per city and the definitions of the languages ([ADR 0018](adr/0018-one-city-per-deployment-from-a-committed-configuration.md), the `city-configuration` spec). `resolveCity` (`packages/core/src/city.ts`) validates the one `CITY` names. Only entry points read `CITY`: the worker, the migrator and scripts at run time, the web app at build time (`next.config.ts` inlines it, and the server refuses to start with another). Everything else takes the City, or the values it needs, as a parameter. A database records its city and the migrator refuses to prepare it for another.

## Packages

The repo is one pnpm workspace ([ADR 0001](adr/0001-single-server-on-coolify-behind-cloudflare-tunnel.md)).

- **[`packages/core`](../packages/core/README.md)** (`@city-notes/core`) owns everything both apps share: the Drizzle schema and migrations, the environment schemas, storage keys and the S3 client, the queue names and job ids, the Analysis stages and model adapters, the Taxonomy, the public read queries, Owner review actions, Reports, feedback board rules, Owner authentication (a configuration of Better Auth, and the operator command), rate limiting and the health check. It has no HTTP layer.
- **[`apps/web`](../apps/web/README.md)** (`@city-notes/web`) is the HTTP layer: pages, route handlers, Server Actions, caching, the service worker, and the browser-side capture outbox. It calls into `@city-notes/core` for every rule and query.
- **[`apps/worker`](../apps/worker/README.md)** (`@city-notes/worker`) is a thin process: it reads its environment, builds the model adapters and storage from `@city-notes/core`, and starts the Analysis worker and the health server.

## The path of a City Note

```mermaid
sequenceDiagram
  autonumber
  participant P as Owner phone
  participant W as web
  participant S as Object Storage
  participant DB as Postgres
  participant Q as Redis queue
  participant K as worker
  participant M as Jev / Claude

  P->>P: photo, device fix, Remark → IndexedDB outbox
  P->>W: POST /api/upload (multipart, id from the phone)
  W->>S: original
  W->>DB: insert City Note (status uploaded)
  W->>Q: ingest job, geocode job
  W-->>P: 2xx, outbox entry cleared
  K->>Q: take ingest
  K->>S: WebP variants 320/800/1600, analysis JPEG
  K->>DB: phash, quality flags, places, near-duplicate (status analysing)
  K->>M: triage (L1): Jev, Haiku if Jev fails
  K->>DB: Triage row
  K->>M: judge (L2): Sonnet structured output
  K->>DB: Judgement row (Category, Caption per Site Language)
  K->>DB: settle (L3): published or needs-review
  K->>W: POST /api/internal/revalidate {tags}
  Note over K: geocode queue, independent of Status
  K->>M: reverse geocode (Nominatim, local language, English if needed)
  K->>DB: Address, places again
  K->>W: POST /api/internal/revalidate {tags}
```

**Capture** ([city-note-capture spec](../openspec/specs/city-note-capture/spec.md)). The capture screen (`/[lang]/owner/capture`) downscales the photo on the phone to at most 2048 px, takes the device location (or a pin the Owner places), and writes the City Note to an IndexedDB outbox before any network attempt. The outbox uploads on save, when the app becomes visible and when the network returns; it does not rely on Background Sync. The City Note id is generated on the phone, so a repeated upload is idempotent. `POST /api/upload` checks the Owner cookie, validates the fields, stores the original in the bucket, inserts the City Note and queues `ingest` and the address lookup, then returns; Analysis happens later in the worker.

**Analysis** ([city-note-analysis spec](../openspec/specs/city-note-analysis/spec.md)). One BullMQ queue, `analysis`, carries four staged jobs ([ADR 0003](adr/0003-postgres-status-is-truth-staged-disposable-jobs.md)). Each stage stores its result in Postgres before queueing the next, so a retried or requeued stage skips work already done. Job ids are deterministic (`{noteId}_{stage}_{promptVersion}_{taxonomyVersion}`), so queueing twice is harmless.

| Stage | Layer | What it does | Code |
|---|---|---|---|
| `ingest` | L0 | No model call. WebP variants with EXIF stripped, the analysis JPEG, a perceptual hash, darkness and blur flags, the places from the city's PostGIS polygons, and a link to a near-duplicate within 30 m | `pipeline/ingest.ts`, `pipeline/image.ts` |
| `triage` | L1 | Typed questions to Jev (problem visible, family, faces, plates, Attributes) with calibrated probabilities; Haiku answers the same questions if Jev fails. A confident "no problem" skips L2. If both fail, L1 is "not checked" and L2 still runs | `pipeline/triage.ts`, `analysis/jev.ts`, `analysis/fallback.ts` |
| `judge` | L2 | One Sonnet structured-output call under a daily cap (`L2_DAILY_CAP`), giving the Category, Severity, Ridiculousness, a confidence and a Caption in each Site Language; the prompt and the output schema are built from the City Entry, and the stored prompt version carries the city and a hash of the prompt. Invalid output or a refusal is retried once, then stored as an errored Judgement | `pipeline/judge.ts`, `analysis/anthropic.ts` |
| `settle` | L3 | Publishes when L1's family fits L2's Category, L2 is not low-confidence and neither layer saw a recognisable face or a legible number plate; otherwise sets `needs-review` with a reason (`faces_or_plates` for the last, ADR 0033). Then drops the cached public data | `pipeline/settle.ts` |

Paths are under `packages/core/src/`. Triage and Judgement rows are append-only; the Owner's corrections go into Override columns on the City Note ([ADR 0004](adr/0004-append-only-triage-and-judgement-with-override-columns.md)). L2 owns the Category, Jev is the second opinion ([ADR 0005](adr/0005-layered-analysis-jev-second-opinion-sonnet-owns-category.md)), and the Taxonomy and Attributes are closed and versioned in `taxonomy.ts` and `versions.ts` ([ADR 0006](adr/0006-closed-versioned-taxonomy-and-attributes.md)). The model adapters implement provider-agnostic interfaces (`analysis/types.ts`), so a model change is configuration.

**Failures.** A stage that throws (network errors, 5xx, a refused API key) is retried after 1, 3, 8 and 18 minutes; when the fifth attempt fails too, the City Note becomes `failed` with the reason `retries_exhausted:<kind>`. After a 429 the next attempt waits at least as long as the provider asks. Every 5 minutes a `sweep` job requeues City Notes stuck in `uploaded` or `analysing` whose next stage has no live job, so a lost job or a Redis restart never strands one.

```mermaid
stateDiagram-v2
  [*] --> uploaded: POST /api/upload
  uploaded --> analysing: ingest
  analysing --> published: settle, layers agree
  analysing --> needs_review: settle, review reason
  analysing --> failed: retries exhausted
  needs_review --> published: Owner publishes or sets a Category
  failed --> analysing: Owner retries
  needs_review --> analysing: Owner retries
```

**Places and Address** ([ADR 0015](adr/0015-four-place-levels-from-official-boundaries.md), [ADR 0016](adr/0016-street-addresses-from-public-nominatim.md)). `recomputePlace` (`location.ts`) writes a City Note's Municipality, District, Quarter and Neighbourhood from its public Location: the city's boundaries first, and in a Municipality without Quarter or Neighbourhood polygons the names of the stored lookup. `ingest`, the lookup job, pin moves and the place seed all call it. The `geocode` queue (`geocoding.ts`, `geocoder.ts`) reverse-geocodes the Location in the city's local language, and in English when that answer is in another script, and stores the Address in local and Latin script; a lookup that fails is queued again by the sweep, and none of it changes the Status or delays publishing. Moving the pin clears the old Address at once.

**Dashboard.** The Owner home (`/[lang]/owner`) reads its figures live from Postgres (`owner-dashboard.ts`), bucketing days in the city's time zone. The installed app starts at `/start`, which `proxy.ts` localises and a private route handler redirects to the dashboard with an Owner session, else to the wall.

**Review and publish.** `/[lang]/owner/review` lists City Notes that need review, failed, have low confidence, or are public with a face or plate flag (`owner-review.ts`). The Owner can override generated fields (the generated values stay in their Judgement rows), publish, hide or unhide, Blur, move the pin (`PATCH /api/owner/notes/{id}/location`, which recomputes the places, clears the Address and queues a new lookup), or retry Analysis as a new run with fresh job ids (earlier Triage and Judgement rows stay; Overrides are kept).

**Blur and withdrawn photos** ([ADR 0033](adr/0033-faces-and-plates-held-and-blurred-withdrawn-photos-purged.md)). A City Note on which L1 or L2 sees a face or a legible number plate waits in review (`faces_or_plates`). On the review item the Owner drags boxes over the photo; the `blur` action runs `blurPhoto` (`packages/core/src/blur-photo.ts`) in the web server: it pixelates the boxes into the original, rebuilds the variants and the analysis JPEG from it (`processPhoto`), writes them over the old ones and bumps `photo_version`, with no model call. Hide, Blur, Change photo and a Report that hides a City Note then purge `{host}/img/{id}/` from Cloudflare by prefix after the response (`apps/web/lib/cdn-purge.ts`, Next.js `after`), because every `?v=` URL is cached immutably; without `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_TOKEN` the purge only logs a warning.

**Revalidation.** The public pages read through Next.js `'use cache'` functions tagged `city-notes` and `city-note-{id}` (`apps/web/lib/public-data.ts`). When `settle` finishes, the worker POSTs the tags to `/api/internal/revalidate` with `REVALIDATE_SECRET` as a bearer token, and the route calls `revalidateTag` for each, so the next request renders fresh data. Owner review actions drop the same tags directly. The cache lifetime of a few minutes is the backstop if a call is lost.

## Browsing and images

[browse-map-and-list spec](../openspec/specs/browse-map-and-list/spec.md).

- **Locales.** Every page, public and Owner, lives under the code of a Site Language, `/el` or `/en` for `athens` ([ADR 0017](adr/0017-every-page-carries-the-locale-in-its-path.md)). `proxy.ts` redirects a page address without a locale by the remembered cookie or `Accept-Language`; the redirect is never cached. The language switch (a link for two languages, a list for more, absent for one) sets that cookie for both. Owner text is in its own catalogues (`apps/web/lib/i18n/messages/owner.*.ts`), and the capture screen withholds the switch while it holds an unsaved photo. The offline page is the one unprefixed page and picks its language in the browser.
- **Pages.** `/[lang]` is the wall and the map (side by side, half each, on wide screens; toggled on phones), `/[lang]/notes/[id]` the detail page with a mini map and social preview metadata (selected from the home page, the same address shows the details over it through an intercepting route, [ADR 0023](adr/0023-city-note-details-open-through-intercepting-routes.md)), `/[lang]/feedback` the board.
- **Data.** Every public read goes through the `public_city_note` view (`packages/core/src/browse/queries.ts`), so the visibility rule (published, not Hidden, Overrides applied, no private fields) lives in one place. Search is Postgres full-text plus trigram typo matching in every Site Language, kept up to date by a trigger ([ADR 0011](adr/0011-search-maintained-in-postgres-by-trigger.md)).
- **Map.** MapLibre GL through react-map-gl, with the basemap style URL from `NEXT_PUBLIC_MAP_STYLE_LIGHT`/`_DARK`. City Notes come from `/api/map`, one compact cached GeoJSON feed for the active filters, drawn as clustered circle layers coloured by Category Origin (`apps/web/lib/map-style.ts`), not DOM markers, so thousands of points stay smooth on phones. On top of the layers, when the map comes to rest, `apps/web/lib/pinned-photos.ts` picks at most 12 City Notes (3 clusters, when only clusters are in view) to show as Pinned Photos: HTML markers placed so that they never overlap each other, a cluster's count or the map controls ([ADR 0019](adr/0019-a-few-html-markers-for-pinned-photos.md)).
- **Images.** `/img/{id}/{w}.webp` (w = 320, 800 or 1600) is the only public way to a photo. It streams the variant from the private bucket; originals and analysis JPEGs have no route. It serves a City Note's variants only while the City Note is public (`isPublicNote`, through the same view), `immutable` so Cloudflare keeps them; for any other City Note only the signed-in Owner gets them, `private, no-store`, and everyone else a 404. Withdrawing a photo purges it from the edge (see Blur and withdrawn photos).
- **Privacy and contact.** `/[lang]/privacy` says who runs the site, what it collects, who processes it and how to object; the operator details come from the City Entry's `legal` block, and the footer links to it. Details mark a Caption the Analysis wrote with "AI caption" (`captionSource` in `apps/web/lib/caption.ts`).

## Feedback board

[feedback-board spec](../openspec/specs/feedback-board/spec.md), [ADR 0009](adr/0009-moderated-anonymous-feedback-board.md).

Viewers suggest roadmap items without an account. `POST /api/feedback/suggestions` checks a Turnstile token and a rate limit (3 per IP per hour) and stores the Suggestion as pending, with a salted hash of the IP, never the IP itself. The Owner approves, rejects or merges it into another at `/[lang]/owner/feedback`, and can set a roadmap status and a public response. Votes (`POST /api/feedback/votes`) are tied to a random first-party `cn_voter` cookie and limited to 60 per IP per hour. Rules and queries are in `packages/core/src/feedback.ts`.

## Reports

[city-note-reports spec](../openspec/specs/city-note-reports/spec.md), [ADR 0032](adr/0032-viewers-can-hide-a-city-note-with-one-report.md).

The second Viewer write path. The Report button at the end of a City Note's details opens a dialog (`components/public/report-dialog.tsx`) whose Turnstile widget loads only when it opens. `POST /api/notes/[id]/reports` checks the reason, the rate limit (3 per IP per hour) and Turnstile, in the same order as a Suggestion. Then, in one transaction under an advisory lock, it checks that the City Note is public, stores the Report with a salted IP hash, and makes the City Note Hidden unless the Owner restored it before (`city_note.reports_cleared_at`) or 10 City Notes were already hidden by Reports today in the city's time zone. When it hides, the route drops the `city-notes` and `city-note-{id}` cache tags, as an Owner hide does. The Owner decides at `/[lang]/owner/reports`: Restore unhides and dismisses the Reports, and Keep hidden upholds them. Unhiding from the review item counts as Restore. Rules and queries are in `packages/core/src/reports.ts`.

## Caching

The policy lives in one table, `cacheRules` in [`apps/web/lib/cache-headers.ts`](../apps/web/lib/cache-headers.ts), applied through `next.config.ts` and repeated by the route handlers:

| Routes | `Cache-Control` |
|---|---|
| Owner pages (with and without a locale) and APIs, writes, `/api/internal/*`, `/api/health`, the `/` locale redirect | `private, no-store` |
| Public pages under each Site Language (a source that cannot match `owner`), `/api/map`, `/api/notes` | `public, s-maxage=60, stale-while-revalidate=300` |
| `/img/*` | `public, max-age=31536000, immutable` for public City Notes; `private, no-store` for the Owner's view of any other |

Cloudflare caches what the app marks public and must bypass its cache when the `cn.session_token` cookie is present ([operations.md](../DEPLOYMENT.md#3-cloudflare)). Behind that, the Next.js data cache holds query results until `revalidateTag` drops them. The service worker (`apps/web/app/sw.ts`) precaches the build and an offline page and caches static assets, but never Owner pages (in any locale), APIs or image variants.

## Owner authentication

There is one Owner and one account. Passwords, sessions, cookies, origin checks and sign-in throttling are [Better Auth](vendor/better-auth/)'s ([ADR 0014](adr/0014-authentication-delegated-to-better-auth.md)); [`owner-auth.ts`](../packages/core/src/auth/owner-auth.ts) only configures it.

- **Account.** Only the operator command ([`owner-cli.ts`](../packages/core/src/auth/owner-cli.ts), `owner.js` in the `web` image) creates or changes it, using an instance that is never served. Changing the credentials ends every session. Locally the `migrate` service runs it on each start.
- **Over HTTP** the web app mounts only `/api/auth/sign-in/email`, `/api/auth/get-session` and `/api/auth/sign-out`. Sign-in is limited to 5 attempts per client IP (`CF-Connecting-IP`) in 15 minutes and accepted only from `SITE_URL`.
- **Sessions** are rows in Postgres, in a signed HttpOnly cookie `cn.session_token` valid for a year. Nothing is cached in the cookie, so revocation is immediate.
- **Guards.** Any session is the Owner's. Every Owner page, Server Action and route handler asks for it ([`lib/owner.ts`](../apps/web/lib/owner.ts)); [`owner.int.test.ts`](../apps/web/lib/owner.int.test.ts) discovers them and checks each refuses a request without one.
- **Worker to web.** `/api/internal/revalidate` requires `REVALIDATE_SECRET`, checked by Hono's bearer-auth middleware.

## Configuration and startup

Each process validates its environment at startup against `webEnvSchema` or `workerEnvSchema` (`packages/core/src/env.ts`) and exits on the first problem, so a misconfigured deploy never turns healthy. In the `web` and `worker` images, the entrypoints first run the bundled migrator (`packages/core/dist/migrate.js`), which under a Postgres advisory lock checks that the database is `CITY`'s, applies migrations, writes the Site Languages and Category names, seeds the city's places and places every City Note again; a failure stops the container before it serves. Both expose a health check that pings Redis and Postgres: `GET /api/health` on web, `GET /health` on port 8081 on the worker. The `queues` image has no migrations; its entrypoint checks `REDIS_URL` and the dashboard credentials instead.
