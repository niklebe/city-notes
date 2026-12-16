# @city-notes/web

The web app of city-notes: a Next.js 16 PWA that serves the Owner's capture and review screens, the public photo wall, map and detail pages, the feedback board, the photo variants, and the internal routes the worker and Coolify call. All rules and queries come from [`@city-notes/core`](../../packages/core/README.md); this app is the HTTP layer around them.

How it fits with the rest: [docs/architecture.md](../../docs/architecture.md). Local setup: [docs/development.md](../../docs/development.md).

> **Next.js 16 differs from older versions** (for example `proxy.ts` replaces `middleware.ts`, and caching uses `'use cache'` with Cache Components). Read [`AGENTS.md`](AGENTS.md) and the vendored docs in [`docs/vendor/nextjs/`](../../docs/vendor/nextjs/) before changing framework code.

## Routes

**Public** (cached, under a locale; [browse-map-and-list](../../openspec/specs/browse-map-and-list/spec.md), [feedback-board](../../openspec/specs/feedback-board/spec.md)):

| Route | What |
|---|---|
| `/` and any path without a locale | Redirect to a Site Language (`[lang]`) by cookie or `Accept-Language` ([`proxy.ts`](proxy.ts)) |
| `/[lang]` | The photo wall and the map of the city, half the width each on wide screens, with filters (including the four place levels) and search (including streets). A selected City Note opens over it, in a panel or a phone dialog, at its own address ([ADR 0023](../../docs/adr/0023-city-note-details-open-through-intercepting-routes.md)) |
| `/[lang]/notes/[id]` | One City Note, laid out like a post: photo, caption (the Override, else the Remark, else the generated Caption), street address and places linking to the wall, mini map, social preview metadata |
| `/[lang]/feedback` | The feedback board: approved Suggestions, votes, the Suggestion form with Turnstile, and where to object to a Suggestion |
| `/[lang]/privacy` | Privacy and contact: who runs the site, what it collects, processors, rights; operator details from the City Entry ([legal-notices](../../openspec/specs/legal-notices/spec.md)) |
| `GET /api/notes` | Further wall pages for endless scroll (`?{filters}&page=N`) |
| `GET /api/map` | The GeoJSON feed for the map |
| `GET /img/{id}/{w}.webp` | A photo variant (w = 320, 800, 1600) streamed from the private bucket; only for public City Notes, or privately to the Owner (ADR 0033) |
| `POST /api/feedback/suggestions`, `GET`/`POST /api/feedback/votes` | Submit a Suggestion; list and toggle this browser's votes (never cached) |
| `POST /api/notes/[id]/reports` | Report a public City Note; Turnstile and a rate limit; may hide it ([city-note-reports](../../openspec/specs/city-note-reports/spec.md), never cached) |

**Owner** (private, behind the Owner's session; route group `app/(owner)/`; in the Site Language of their locale, [ADR 0017](../../docs/adr/0017-every-page-carries-the-locale-in-its-path.md); [city-note-capture](../../openspec/specs/city-note-capture/spec.md), [city-note-analysis](../../openspec/specs/city-note-analysis/spec.md)). An address without a locale (`/owner/…`) redirects like a public one:

| Route | What |
|---|---|
| `/[lang]/owner/sign-in` | Email and password; sets the session cookie |
| `POST /api/auth/sign-in/email`, `GET /api/auth/get-session`, `POST /api/auth/sign-out` | Better Auth; no other auth endpoint is mounted |
| `/[lang]/owner` | The dashboard: a New City Note button, links to the screens below and the public wall and map, and live figures of the City Notes and Suggestions ([owner-dashboard](../../openspec/specs/owner-dashboard/spec.md)) |
| `/[lang]/owner/capture` | Capture: photo, location (device fix or pin), Remark, the on-device outbox |
| `/[lang]/owner/review`, `/[lang]/owner/review/[id]` | Review queue and one City Note: Overrides, publish, hide, retry, change photo, Blur (Hide, Blur and Change photo purge the photo from Cloudflare, `lib/cdn-purge.ts`) |
| `/[lang]/owner/feedback` | Moderate Suggestions |
| `/[lang]/owner/reports` | Open Reports by City Note: Restore or Keep hidden |
| `POST /api/upload` | One multipart upload per City Note from the outbox; queues `ingest` and the address lookup |
| `PATCH /api/owner/notes/[id]/location` | Move a City Note's pin; clears the address and queues a new lookup |
| `/[lang]/start` | The installed app's start URL is `/start`: a redirect to the dashboard for the Owner, else to the wall (never cached). The public footer's Owner sign-in link is the way in from there |
| `/~offline` | Offline fallback page, precached by the service worker; shows the language of the address asked for, else the remembered choice, else the browser's |

**Internal:**

| Route | Caller |
|---|---|
| `GET /api/health` | Coolify and the image's `HEALTHCHECK`: 200 when Redis and Postgres answer, else 503 |
| `POST /api/internal/revalidate` | The worker after `settle`; bearer `REVALIDATE_SECRET`; drops the `city-notes` and `city-note-{id}` cache tags |
| `/serwist/sw.js` | The service worker, built from [`app/sw.ts`](app/sw.ts) by Serwist |

## Layout

```
app/
  (public)/[lang]/   public pages, one tree per Site Language, and their root layout
  (owner)/[lang]/    Owner pages, sign-in, Server Actions (actions.ts) and their root layout
  (offline)/         the offline page and its root layout
  api/               route handlers
  img/[id]/[file]/   the image route
  serwist/[path]/    service worker build and route
  manifest.ts        PWA manifest
  sw.ts              service worker source
  globals.css        base styles, the natural colour tokens ([ADR 0026](../../docs/adr/0026-subtle-control-surfaces-on-a-brown-ground.md))
  styles/utopia.css  generated fluid type and space tokens (do not edit)
components/
  ui/                the shared control styles, Radix wrappers and the Turnstile hook
  capture/           capture screen, pin map
  public/            wall, map, filters, tiles, City Note details and its Report dialog, print style, mini map, locale switch
  nav/               the header of every page, its menu (and the Owner's entries), the unsaved-capture flag
  feedback/          Suggestion card and form, vote button
  pwa/               service worker registration, the offline notice
lib/
  city.ts            the City Entry this build serves; city-check.ts refuses another at start-up
  env.ts             serverEnv(): the validated environment
  db.ts, redis.ts, storage.ts, queue.ts   lazily created clients
  public-data.ts     cached public reads ('use cache' + cache tags)
  cache-headers.ts   the Cache-Control policy for every route group
  auth.ts            the Better Auth instance and the /api/auth handler
  owner.ts           Owner session checks for pages, actions and routes
  feedback.ts        voter cookie, Turnstile and rate-limit wiring
  image-route.ts     /img variant lookup and streaming
  places.ts          place names and the street address as shown
  map-style.ts       MapLibre layers for City Notes (clusters, colours)
  theme-colors.ts    page background for the manifest and the browser's theme colour
  pinned-photos.ts   which City Notes get a Pinned Photo and where (pure, tested)
  maplibre-worker.ts MapLibre worker URL for the bundler
  capture/           photo downscaling, location, the IndexedDB outbox
  i18n/              locales, the message catalogues per language (owner.ts: the Owner screens'),
                     copy.ts: the text taken from the City Entry
e2e/                 Playwright tests
scripts/             gen-utopia.mjs, gen-icons.mjs
public/icons/        generated PWA icons
proxy.ts             locale redirect
instrumentation.ts   validates the environment when the server starts
```

**Design.** All layout and type use the Utopia fluid scales in `app/styles/utopia.css` (custom properties such as `--step-1`, `--space-m`), and interactive components use Radix Primitives ([ADR 0010](../../docs/adr/0010-utopia-fluid-design-with-radix-primitives.md)). Styles are CSS Modules next to their component. Every control takes its look from `components/ui/`: a class for buttons and native fields (`ui.module.css`), and thin wrappers over Radix `Select`, `Checkbox` and `RadioGroup`. Their values reach a form only once the page has hydrated, so such a form submits with `SubmitButton`.

**Navigation.** `SiteHeader` is on every page: public, Owner, offline and not-found. It reads only the public message catalogue. It is one quiet row: the name plate, Wall and Map icon links (`?view=map`) and a menu button (a Radix Dropdown Menu: Suggest a feature, the language, and for the Owner the dashboard, capture, review, moderation and Sign out). The Owner layout passes its menu entries (`owner-menu.tsx`) to the header; they are chosen by route segment, not by session, so public pages stay the same for everyone. While the capture screen holds an unsaved photo, the header and the menu entries that leave the screen are unavailable (`unsaved-capture.tsx`).

**Map.** MapLibre GL through react-map-gl, basemap from maptoolkit.org behind a configurable style URL ([ADR 0008](../../docs/adr/0008-maptoolkit-basemap-behind-configurable-style-url.md)). City Notes are drawn as layers, not DOM markers, except for at most 12 Pinned Photos chosen when the map comes to rest ([ADR 0019](../../docs/adr/0019-a-few-html-markers-for-pinned-photos.md)). maptoolkit's attribution must stay visible, and no Pinned Photo covers it.

## Configuration

Validated against `webEnvSchema` in [`packages/core/src/env.ts`](../../packages/core/src/env.ts) when the server starts ([`instrumentation.ts`](instrumentation.ts)), and read only on the server through `serverEnv()` in [`lib/env.ts`](lib/env.ts). In development compose passes them to the `web` service from the root `.env`; there is no env file in this directory (see [docs/development.md](../../docs/development.md#3-environment)). Production values and rotation: [docs/operations.md](../../docs/operations.md#secrets).

| Variable | Required | Default |
|---|---|---|
| `CITY` | yes, at build time and at run time, the same value | |
| `DATABASE_URL`, `REDIS_URL` | yes | |
| `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_PHOTOS` | yes | |
| `S3_FORCE_PATH_STYLE` | no | `false` (set `true` for the local S3 gateway) |
| `REVALIDATE_SECRET` | yes, ≥ 32 characters, same value as the worker | |
| `BETTER_AUTH_SECRET` | yes, ≥ 32 characters | |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | yes | |
| `IP_HASH_SALT` | yes, ≥ 16 characters | |
| `NEXT_PUBLIC_MAP_STYLE_LIGHT`, `NEXT_PUBLIC_MAP_STYLE_DARK` | no | the maptoolkit.org light and dark styles |
| `SITE_URL` | no: public origin for absolute `og:image` links | `http://localhost:3000` |
| `BUILD_REVISION` | no, build time only: versions the precached offline page | a random id |

The code reads the `NEXT_PUBLIC_*` values only on the server, through `serverEnv()`, and passes them to client components as props. So they take effect at runtime like the others, without a rebuild (checked against the built image on 2026-12-02). `next build` needs only `CITY`: a page that reads one must render it per request (`await connection()`), as the feedback board's Suggestion form does.

## Commands

Run from the repo root. To run the app, start the whole stack: `docker compose up --watch` ([docs/development.md](../../docs/development.md#1-start)); its `web` service runs `pnpm --filter @city-notes/web dev` (`next dev`) on http://localhost:3000. The rest run on your machine.

| Command | What it does |
|---|---|
| `CITY=<id> pnpm --filter @city-notes/web build` | `next build`, standalone output in `.next/standalone` (what the Docker image runs) |
| `pnpm --filter @city-notes/web start` | `next start` on a build |
| `CITY=<id> pnpm --filter @city-notes/web typecheck` | `next typegen`, then `tsc --noEmit` |
| `pnpm --filter @city-notes/web lint` | ESLint |
| `pnpm --filter @city-notes/web gen:tokens` | Regenerate `app/styles/utopia.css` from `scripts/gen-utopia.mjs`; run `pnpm format` afterwards |
| `pnpm --filter @city-notes/web gen:icons` | Regenerate `public/icons/*.png` from the SVG in `scripts/gen-icons.mjs` |
| `pnpm test:e2e` | `next build`, then Playwright on port 3400 against the compose stack; see [docs/development.md](../../docs/development.md#checks) |

Unit tests for `app/`, `lib/` and `components/` run from the root with `pnpm test`. The whole repo never exceeds 100 tests; see [docs/development.md](../../docs/development.md#checks).

## Dependencies

- **Postgres** (all reads and writes), **Redis** (queueing `ingest` and address lookups, rate limits) and the **photos bucket** (originals on upload, variants for `/img`).
- **Cloudflare Turnstile** (server-side token check on Suggestions).
- **maptoolkit.org**, loaded by the browser, not the server.
- The **worker** does the Analysis and calls back to `/api/internal/revalidate`.

The production image is the `web` target of the root [`Dockerfile`](../../Dockerfile), which GitHub Actions builds and publishes to GHCR (ADR 0022); the same file's `dev` target is what the local stack runs. `next build` needs only `CITY` (the Dockerfile's build argument).
