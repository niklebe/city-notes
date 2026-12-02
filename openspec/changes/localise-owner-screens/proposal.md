# Proposal

## Why

The public site is Greek or English by locale, but every Owner screen is English only, and the review page mixes English place names with a Greek street address. The Owner should be able to work in either language, the same way a Viewer browses.

## What Changes

- Owner screens (sign-in, Owner home, capture, review queue, City Note review, feedback moderation) live under the locale like public pages: `/el/owner/…` and `/en/owner/…`. An address without a locale (`/owner/…`) redirects by the remembered choice, else the browser's language, so bookmarks and the installed app keep working.
- All their interface text, page titles, notices and errors exist in Greek and English, with a language switch that shares the public site's remembered choice.
- What they show follows the locale too: Category, Origin, Severity, Ridiculousness and Attribute names, review reasons, the Caption in lists, place names, the street address (Greek on `/el`, Latin on `/en`) and dates.
- Both languages of the Caption and Joke stay editable on the review page in either locale.
- Switching language never discards an unsaved capture.
- The offline page appears in the language of the address that was asked for.
- Owner pages stay private and uncached under their new addresses.

## Capabilities

### New Capabilities

- `owner-interface-language`: which language Owner screens and the offline page appear in, how it is chosen and switched, and how their addresses relate to the locale.

### Modified Capabilities

None. Existing requirements on Owner sign-in, caching of Owner pages and the installed app's opening screen stay true as written.

## Impact

- **Code**: `apps/web` (Owner route tree moved under `[lang]`, proxy, cache rules, service worker, sign-in and Server Action redirects, message catalogues, capture components, unit and end-to-end tests); `packages/core` (`owner-review.ts` returns place names and the address in both scripts).
- **Data, API, dependencies**: none. `/api/*` paths are unchanged.
- **Order**: apply after `group-city-notes-by-places-and-address` is archived; both touch the review page and the message catalogues.
- **Other open changes**: `ridiculous` states that Owner screens stay in English. The Owner has decided otherwise: this change is applied first with Greek and English, and `ridiculous` is revised so Owner screens follow its configured Site Languages.
- **Open questions**: settles "translating Owner screens", which `ridiculous` listed as left open. Leaves open: translating the Judgement's private observation (shown as generated), and the language of the installed app's manifest description.
