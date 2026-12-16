# Design

## Context

See proposal.md for the motivation. What this builds on:

- **Hidden** already exists: `city_note.hidden_at`, honoured by the `public_city_note` view that every public read goes through. `setHidden` in `packages/core/src/owner-review.ts` sets it, and the Owner's `hide` action in `review/[id]/actions.ts` calls `revalidateTag('city-notes')` and `revalidateTag('city-note-{id}')`. Public pages carry `s-maxage=60, stale-while-revalidate=300` (`apps/web/lib/cache-headers.ts`), so an Owner hide already has a known bound. A Report uses the same path, so it needs no new rule for what is public.
- The feedback board already has the building blocks a Report needs (`packages/core/src/feedback.ts`): `createTurnstileVerifier`, `hashIp`, the control-character `clean`, and `submitSuggestion`'s order of checks: validate, then a cheap rate-limit `check`, then Turnstile, then `consume`. The Redis sliding window lives in `ratelimit.ts` (`RULES`). The route (`apps/web/app/api/feedback/suggestions/route.ts`) maps the results to 400/403/429 with `privateNoStore()`, and `clientIp` reads `CF-Connecting-IP`.
- The Turnstile widget is rendered explicitly inside `components/feedback/suggestion-form.tsx`, which loads the script with `next/script`, renders on mount, and resets after each attempt (docs: `docs/vendor/cloudflare/turnstile-get-started-client-side-rendering-index.md`, `...-server-side-validation-index.md`).
- City Note details render through one component, `components/public/note-detail.tsx`, for the full page, the panel and the modal (ADR 0023).
- Owner pages sit under `app/(owner)/[lang]/owner/`. `apps/web/lib/owner.int.test.ts` finds every file there and checks that it refuses without a session, so a new Owner page is covered without a new test.
- Test budget: unit 39/44, integration 44/44 (full), e2e 12/12 (full).

## Goals / Non-Goals

**Goals:**
- One Report, after Turnstile and the rate limit, hides a City Note through the existing Hidden mechanism and the existing cache tags.
- Hiding by Report can be told apart from hiding by the Owner, so Restore and the guards work, without a second visibility flag.
- Reuse the feedback board's Turnstile, IP hashing and rate limiting rather than copying them.

**Non-Goals:**
- Reports on Suggestions.
- Notifying the Owner outside the site (e-mail, push).
- Showing Viewers whether a City Note was reported, or any Report counts, publicly.
- Automatic blurring of faces or number plates (still out of scope, as in the foundation).

## Decisions

### D1. A `city_note_report` table; Hidden stays the only visibility flag
```
city_note_report
  id uuid pk
  note_id uuid fk city_note not null
  reason report_reason not null           -- personal-data | wrong-information | offensive | other
  text text null  check char_length <= 500
  status report_status not null default 'open'   -- open | dismissed | upheld
  hid_note boolean not null default false  -- this Report hid the City Note
  ip_hash text null
  created_at timestamptz, resolved_at timestamptz null
  index (status, note_id), index (hid_note, created_at)
city_note.reports_cleared_at timestamptz null   -- set by Restore
```
A City Note is "hidden by a Report" when it is Hidden and has an open Report with `hid_note = true`. This keeps the public rule (`hidden_at is null`) untouched, which ADR 0004 and the visibility spec depend on.
*Rejected*: a separate `reported_at` visibility column. Every public query and the view would need a second condition, and the rule "Hidden is the only withdrawal" would split in two.
*Rejected*: storing the reason on `city_note`. A City Note can collect several Reports, and the Owner needs each one's words.

### D2. Submitting a Report is one transaction after the network checks
`submitReport(deps, input)` in a new `packages/core/src/reports.ts`, in this order:
1. Validate with zod (reason enum; text cleaned like a Suggestion body, ≤ 500, required for `other`); `id` must be a UUID.
2. `limiter.check(RULES.reportSubmit, ip)` → `rate-limited`.
3. `verify(token, ip)` → `turnstile`.
4. `limiter.consume(...)`.
5. In one transaction: lock the City Note row (`select … for update`) and require it to be public (`published`, not Hidden), else `not-found`. Decide `hide` with `shouldHide({ clearedAt, hiddenByReportsToday, cap })`: hide unless `reports_cleared_at` is set or the day's count is at the cap. Insert the Report with `hid_note = hide`, and if `hide`, set `hidden_at = now()`.
6. Return `{ ok: true, hidden }`. The route then calls `revalidateTag` for `city-notes` and `city-note-{id}` when `hidden`.

"Today" for the cap is counted as `hid_note = true and created_at >= start of today in the city's time zone` (the City Entry's time zone, passed in by the route as core functions take the City as a parameter). The cap check and the insert run in the same transaction under a `pg_advisory_xact_lock` on a fixed key, so two simultaneous Reports cannot both take the tenth slot. Reports are rare, so serialising them costs nothing.
`shouldHide` is a pure function, so the one rule that matters gets a unit test (D7).
*Rejected*: hiding in a worker job. The Viewer would wait for a queue, and a delay is the opposite of what a privacy Report needs.

### D3. Rule constants
`RULES.reportSubmit = { name: 'report', limit: 3, windowMs: 1h }` in `ratelimit.ts`; `REPORT_TEXT_MAX = 500` and `REPORT_DAILY_HIDE_CAP = 10` in `reports.ts`. These are code constants rather than env variables, like the Suggestion limits, so `.env.example`, compose and `DEPLOYMENT.md` do not change.

### D4. Route: `POST /api/notes/[id]/reports`
JSON `{ reason, text, token }`. Responses: 201 `{ hidden }`; 400 `invalid` (with issues), 403 `turnstile`, 404 `not-found`, 429 `rate-limited` with `Retry-After`. All `privateNoStore()`. The status map copies the Suggestions route. Dependencies come from the existing `feedbackDeps()` (db, limiter, verifier, IP salt), renamed `viewerWriteDeps()` if the name reads wrong once two features share it.
The 404 for a Hidden or unpublished City Note says nothing more than the public details URL already does.

### D5. The Report dialog in the details
A quiet "Report" text button with Lucide's `Flag` icon sits at the end of `note-detail.tsx`, after the small map, so it does not compete with the photo. It is a client component that opens a Radix `Dialog` (`docs/vendor/radix/primitives-docs-components-dialog.md`) holding:
- the reasons as a native `<fieldset>` of radio inputs with a legend. Four fixed options do not need a Radix primitive, and native radios are accessible as they are;
- a `<textarea>` (500 max, with a counter) whose label says "required" only when `other` is picked;
- the Turnstile box and a submit button.

On success the dialog body becomes the confirmation (hidden / passed to the Owner, from `{ hidden }`). On closing after a hiding Report, the page calls `router.refresh()`, so the details show the not-found state rather than a City Note that is gone. In the modal and panel (ADR 0023) the Report dialog opens on top of the details dialog. Radix nests dialogs and returns focus to the Report button.
The Turnstile loading and rendering in `suggestion-form.tsx` moves into a shared hook `components/ui/use-turnstile.tsx` (`{ box, token, reset, script }`), and both forms use it. The widget mounts only when the dialog opens, so the details page loads no Cloudflare script until a Viewer chooses to report. The site key is passed from the server component, as for the board.
Text: a `report` section in `apps/web/lib/i18n/messages/{en,el}.ts` (reason names, hints, errors, both confirmations), written natively in each Site Language.

### D6. Owner side
- `listOpenReports(db)` returns open Reports grouped by City Note (oldest Report first), with `hidden_at` and the photo id. Page: `app/(owner)/[lang]/owner/reports/page.tsx`, with its text in `owner.{en,el}.ts`. Report text is rendered as React text children only, with `overflow-wrap: anywhere` so long words do not widen the page (like the feedback moderation list).
- Actions in `reports/actions.ts`: `restore(lang, noteId)` and `keepHidden(lang, noteId)`. Each calls `requireOwner()`, runs a core function in one transaction, then `refreshPublic(id)`:
  - `restoreReported`: `hidden_at = null`, `reports_cleared_at = now()`, open Reports become `dismissed` with `resolved_at`;
  - `upholdReports`: open Reports become `upheld`, and the City Note stays Hidden.
- `setHidden(db, id, false)` in `owner-review.ts` calls the same Restore logic when the City Note has open Reports, so unhiding from the review item cannot leave Reports open.
- The review item (`review/[id]/page.tsx`) reads the open Reports and shows a tag per reason (`TagTip`, as the other Owner tags) and a link to `/owner/reports`.
- Dashboard: `owner-dashboard.ts` adds `reportedNotes` and `reportedHidden` counts. The page adds a Reports link with a badge beside the feedback link, and the Owner layout adds a Reports entry to the menu.

### D7. Tests (1 new; unit 39 → 40)
- **Unit, `packages/core/src/reports.test.ts`**: one test for `shouldHide` that walks a table stating one rule ("hide unless restored or the day's cap is reached"): a fresh City Note hides, a restored one does not, and one past the cap does not. This is CLAUDE.md's one-rule table exception, so it counts as one test. It protects a main journey: abuse must not be able to empty the Wall.
- No new integration test: the group is full, and the route's visibility guard reuses the `public_city_note` rule that `browse.int.test.ts` already covers. The new Owner page is covered automatically by `owner.int.test.ts`.
- Everything else is verified by observation in a second stack, using Turnstile's testing keys (`docs/vendor/cloudflare/turnstile-troubleshooting-testing-index.md`): always-pass to report, and always-fail to see the 403.

### D8. New ADR 0032, amending ADR 0009
"Viewers can hide a City Note with one Report": the decision (one Turnstile-checked Report hides, the Owner restores or upholds, with the restored-once and daily-cap guards), the alternatives rejected (Reports only queue, which leaves personal data public until the Owner looks; a threshold of N Reports, which an IP-less anonymous site cannot count honestly and which delays the privacy case; Viewer accounts), and the cost (anyone who passes Turnstile can take down up to 10 City Notes a day, and the Owner must keep up with Reports). ADR 0009's sentence "exactly one write surface" gets a line pointing to 0032.

## Risks / Trade-offs

- [A person or script hides City Notes at will] → Turnstile, 3 per IP per hour, the daily cap of 10, and the restored-once guard. The worst case is 10 City Notes off the site for a day, all listed on one Owner page and restored in one tap each.
- [A real privacy problem on a City Note the Owner already restored] → its Report still reaches the Reports page and the dashboard badge. The Owner can hide it from there or from the review item.
- [Cloudflare serves a stale page for up to `stale-while-revalidate` after a hide] → the same bound already applies to an Owner hide. The origin purges at once through `revalidateTag`. If this proves too slow for Reports, a Cloudflare purge by URL is a later change.
- [The cap and the transaction lock add a point of contention] → Reports are rare, and the lock is held only for one insert and one update.
- [The term "report" clashed with the City Note's Avoid list and the foundation's future "reports"] → the glossary gets a Report entry, and "report" leaves City Note's Avoid list. The future statistics change picks another name.

## Migration Plan

One additive Drizzle migration (`drizzle-kit generate`): two enums, the `city_note_report` table, and the `city_note.reports_cleared_at` column. No backfill. It deploys with the normal staging → main promotion. Rollback: the previous image ignores the new table and column. Undoing the migration is not needed, and City Notes hidden by Reports stay Hidden, which is safe.
