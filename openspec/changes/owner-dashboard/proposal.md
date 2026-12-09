# Proposal

## Why

The Owner home (`/{code}/owner`) is a bare heading with three links. Opening the installed app gives no sense of how the gallery is doing or what is waiting for the Owner: how many City Notes are in the review queue, whether new Suggestions need moderating, how much has been captured lately. A dashboard makes the home a useful landing screen and the one place to jump to every Owner page.

## What Changes

- Replace the Owner home with a phone-first dashboard of two parts: **statistics** and **links**.
- Statistics about City Notes: totals by Status, hidden count, captured in the last 7 and 30 days, captures per day over the last 30 days, and the most frequent Categories among published City Notes.
- Statistics about the feedback board: Suggestions awaiting moderation, approved Suggestions by roadmap status.
- Links to the Owner pages, with a badge where there is work waiting: **New City Note**, **Review** (needs-review plus failed count), **Feedback moderation** (pending count). Also links to the public wall and map.
- A big **New City Note** button at the top of the dashboard.
- The installed app starts at a new `/start` address: a signed-in Owner is sent to the dashboard and anyone else to the public wall, so a Viewer who installs the app no longer lands on sign-in.
- The public footer gains an **Owner sign-in** link, the way back in from the installed app, which has no address bar.
- A single core query function returns all statistics; the page renders them with plain CSS (no chart library). All text goes through the Owner message packs in every Site Language.
- Statistics read live from Postgres on each request (the page is already private and uncached).

No change to the other Owner pages or the schema. The public site only gains the footer link.

## Capabilities

### New Capabilities
- `owner-dashboard`: what the Owner home shows (statistics, work-waiting badges, navigation links) and how fresh and private it is.

### Modified Capabilities
- `city-note-capture`: the installed app no longer opens straight into capture; it starts by who is signed in, and capture is one tap from the dashboard.
- `owner-interface-language`: the list of Owner screens now names the dashboard (the Owner home) and requires its statistics labels, counts and dates to be localised.

## Open questions

- Settles: what "the Owner home" contains (the Owner's request).
- Leaves open: nothing from earlier designs; richer analytics (per-district, trends over time beyond 30 days) are deferred.

## Impact

- `apps/web/app/(owner)/[lang]/owner/page.tsx` (rewritten) plus a small CSS module.
- `packages/core/src/owner-dashboard.ts` (new query) with an integration test, in the style of `owner-review.ts`.
- `apps/web/lib/i18n/messages/owner.en.ts` and `owner.el.ts` (and the `OwnerMessages` type) gain dashboard strings; `apps/web/lib/i18n/owner.test.ts` keeps both packs in step.
- Possibly a Playwright e2e check of the owner home; `docs/architecture.md`/`apps/web/README.md` mention only if they describe the Owner home.
- `apps/web/app/(public)/[lang]/start/route.ts` (new), `manifest.ts`, `lib/cache-headers.ts` and `app/sw.ts` (the start address is private and never cached), the public layout and message packs (footer link), ADR 0017 (the installed app's start address).
- No new dependency, env variable, or deploy step. An already installed app may keep its old start address until reinstalled.
