# Tasks

Run the apply in its own worktree (`git worktree add ../city-notes-owner-dashboard -b owner-dashboard staging`), with at most 2 test workers.

## 1. Statistics query

- [x] 1.1 Locate the effective-Category expression/view used by `browse/queries.ts` and the City Entry time zone setting; note both in a code comment. Verify: the query in 1.2 uses them without a copy of the coalesce logic.
- [x] 1.2 Add `packages/core/src/owner-dashboard.ts` with `ownerDashboard(db, { now, timeZone })` returning totals, per-Status counts, hidden, last7/last30, 30-day per-day series, top 5 effective Categories (published, not hidden), pending Suggestions, approved Suggestions by roadmap status, and the two waiting counts. Carries the `@feature` tags. Verify: it type-checks and is exported from the package.
- [x] 1.3 Add `packages/core/src/owner-dashboard.int.test.ts` covering the spec scenarios: counts per Status and hidden, 7/30-day windows with a fixed `now`, local-midnight day bucketing, empty database, Override Category counting, pending/approved Suggestion counts. Verify: `pnpm --filter @city-notes/core test -- owner-dashboard --maxWorkers=2` passes.

## 2. Owner messages

- [x] 2.1 Add the `dashboard` strings to the Owner message type and to `owner.en.ts` and `owner.el.ts` (labels, empty states, link texts, badge aria text). Verify: `apps/web/lib/i18n/owner.test.ts` passes, so both packs have the same keys.

## 3. Dashboard page

- [x] 3.1 Rewrite `apps/web/app/(owner)/[lang]/owner/page.tsx` to call `requireOwnerPage`, then `ownerDashboard`, and render stat tiles, the 30-day bars, the top-Categories list and the feedback figures, all through the Owner messages and `Intl` formatting. Verify: opening `/en/owner` and `/el/owner` in a local stack shows the dashboard in each language with no console errors.
- [x] 3.2 Add the link list (New City Note, Review with badge, Feedback with badge, public wall, public map) in the current locale, and a CSS module with Utopia tokens for a phone-width layout. Verify: at 375px wide nothing overflows, and tapping each link opens the right page in the same locale.
- [x] 3.3 Add an e2e or integration check that the signed-in Owner sees the dashboard and a signed-out visitor is redirected to sign-in; extend `apps/web/lib/owner.int.test.ts` if it covers Owner pages. Verify: that test passes, and the response still carries the private cache headers.

- [x] 3.4 Add the big New City Note button at the top of the dashboard. Verify: at 375px it is the first and largest control and opens capture in the same locale.

## 4. Start address and sign-in link

- [x] 4.1 Add `app/(public)/[lang]/start/route.ts`, set the manifest `start_url` to `/start`, make the address private in `cache-headers.ts` and network-only in `sw.ts`, with tests for the redirect (Owner, Viewer), the cache rules and the updated e2e specs. Verify: those tests pass.
- [x] 4.2 Add the Owner sign-in link to the public footer in every Site Language. Verify: it opens the sign-in page without a session and the dashboard with one.

## 5. Wrap-up

- [x] 5.1 Run lint, type-check and the touched test files (`--maxWorkers=2`, one heavy process at a time). Verify: all pass.
- [x] 5.2 Check the `@feature` tags on every touched file (Owner Dashboard (owner-dashboard) on the new and rewritten ones, Owner Interface Language on the message packs). Verify: `grep -rn "@feature Owner Dashboard" .` lists them.
- [x] 5.3 Update `docs/architecture.md`, `apps/web/README.md` and `docs/development.md` where they describe the Owner home or the installed app's start address, and ADR 0017; add `owner-dashboard` to any spec index. Verify: no doc still says the Owner home is only links.
- [x] 5.4 Run `graphify update .`. Verify: command succeeds.
