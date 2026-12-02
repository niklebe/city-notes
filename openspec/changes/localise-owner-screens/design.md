# Design

## Context

See proposal.md. Today there are two root layouts: `app/[lang]` (public, `el`/`en`) and `app/(owner)` (Owner pages and `~offline`, `<html lang="en">`). `proxy.ts` redirects locale-less public paths and excludes `owner` and `~offline`. `lib/cache-headers.ts` marks `/:locale(el|en)/:path*` public. The service worker (`app/sw.ts`) keeps paths starting `/owner` off its caches and falls back to the precached `/~offline`. Owner copy is inline in pages and `components/capture/*`; `owner/review/labels.ts` holds English labels. `owner-review.ts` returns English place names and the Greek street only. Category, Origin and Attribute names already exist in both languages in `taxonomy.ts`.

## Goals / Non-Goals

**Goals:** Owner screens localised by the same mechanism as public pages; no way for an Owner page to become cacheable; installed app, bookmarks and outbox keep working.

**Non-Goals:** more than Greek and English (that is `ridiculous`); translating stored free text (Remark, Suggestions, the Judgement's observation) or model names; the manifest; MapLibre's built-in control labels; URLs of `/api/*`.

## Decisions

### D1. Two root layouts, both under `[lang]`
Public pages move to `app/(public)/[lang]/…`, Owner pages to `app/(owner)/[lang]/owner/…`, each group with its own root layout, so `<html lang>` is right and the Owner screens keep their own chrome. Public URLs are unchanged.

Alternatives: Owner pages inside the public layout (public header, footer and credits on a capture screen); same URLs with the language from a cookie (the Owner chose the locale in the URL).

### D2. Routing
`proxy.ts` stops excluding `owner`, so `/owner/…` is redirected by `negotiateLocale` with path and query, never cached. The manifest keeps `start_url: /owner/capture`, so the installed app follows the current choice. `requireOwnerPage`, sign-in, links and Server Action redirects take the locale; actions receive it as a bound argument and validate it with `isLocale`, falling back to English.

### D3. Cache rules exclude Owner paths from the public ones
Add private rules for `/:locale(el|en)/owner` and `/:locale(el|en)/owner/:path*`, and narrow the public locale rule so it cannot match `owner`; the existing rule that private and public groups never overlap stays. The service worker's `NetworkOnly` matcher covers `^/((el|en)/)?owner`. A unit test over `CACHE_RULES` and an end-to-end header check guard both.

Alternative: rely on rule order to let the later private header win. Rejected: a reorder would publish Owner pages to the edge.

### D4. Copy in the message catalogues
Owner strings go into `lib/i18n/messages/owner.{en,el}.ts`, the Greek typed against the English shape as today, written natively. `labels.ts` becomes lookups into it (review reasons and filters, statuses, agreement, quality flags, problem families, moderation notices). Client components take a `locale` prop. Names that exist in `taxonomy.ts` are not copied.

### D5. Data in the locale
`owner-review.ts` returns both languages of each place and both scripts of the street. The review page uses `pick`, `lib/places.ts` and `formatDate`-style helpers with the Europe/Athens time zone.

### D6. Language switch
Reuse `LocaleSwitch` (it keeps the query and sets `ra_locale`) in the Owner layout. The capture screen renders it itself so it can withhold it while a photo draft exists; switching remounts the page and would lose the draft. Saved captures are in IndexedDB and unaffected.

Alternative: keep the draft across the switch (persisting a photo draft just for this).

### D7. One offline page that picks its language
`/~offline` stays a single precached, unprefixed page. It renders both languages and, once its script runs, shows only the one given by the address's prefix, else `ra_locale`, else the browser's languages. The service worker cannot read cookies on every browser, so choosing there was rejected, as was a precached page per locale (an offline launch of `/owner/capture` has no locale to choose by).

## Risks / Trade-offs

- [An Owner page cached publicly] → D3 and its two tests.
- [An offline launch needs the redirect] → it never reaches the server and gets the offline page, as `/owner/capture` does today.
- [A service worker from before the change keeps old rules] → `skipWaiting` and `clientsClaim` replace it on the next load.
- [Moving the route trees touches many imports and test globs] → move first, with tests green, before translating.

## Migration Plan

Deploy as usual; no data change. Rollback: revert the commits. `/el/owner/…` bookmarks made in between would then 404; nothing is deployed yet.
