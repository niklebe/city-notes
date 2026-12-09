# Design

## Context

The Owner home (`apps/web/app/(owner)/[lang]/owner/page.tsx`) renders a heading and three links. Owner pages are private, uncached (`CACHE_PRIVATE`) and guarded by `requireOwnerPage`. Counting queries already exist in the style wanted here: `countReviewQueue` in `packages/core/src/owner-review.ts`, `listModeration` in `packages/core/src/feedback.ts`. Owner strings live in `apps/web/lib/i18n/messages/owner.{en,el}.ts`, kept in step by `owner.test.ts`. The public queries (`browse/queries.ts`) read the effective Category from a view, so an Override already counts there. Core functions take the database as a parameter (ADR 0018 keeps the City out of product code).

## Goals / Non-Goals

**Goals:**
- One server-rendered, phone-first page; a few cheap aggregate queries per request.
- Every number and label localised; no city- or language-specific code.

**Non-Goals:**
- No charting library, no client-side JavaScript, no new tables, columns, caching or background aggregation.
- No capture button on the public pages (they are cached for everyone).
- No history beyond 30 days, no per-district breakdown, no Analysis cost or latency stats (separate change if wanted).

## Decisions

1. **One core function `ownerDashboard(db, now)`** in `packages/core/src/owner-dashboard.ts`, returning a plain typed object: `{ notes: { total, hidden, byStatus, last7, last30, perDay[30], topCategories[] }, feedback: { pending, approvedByRoadmap }, waiting: { review, pending } }`. Alternative: queries inline in the page. Rejected: untestable without rendering, and the repo keeps data access in `packages/core` with `*.int.test.ts` against real Postgres. `now` is a parameter so the 7/30-day windows are testable.
2. **Aggregates in SQL**: grouped counts for Status and hidden, with the 7- and 30-day counts summed from the per-day series; `generate_series` left-joined to `date_trunc('day', captured_at)` for the per-day series; `group by` on the effective Category for the top list (limit 5, published and not hidden). Days are bucketed by `captured_at` in the City Entry's time zone (read from the City Entry by the page and passed in) so "today" matches the Owner's day. Alternative: fetch rows and aggregate in JS. Rejected: transfers the whole table as the gallery grows.
3. **Effective Category reuse**: use the same expression/view the public queries use rather than re-deriving `coalesce(override_category, judgement.category)`, so the two never disagree. Task 1 locates it before writing the query.
4. **Badges reuse existing counts**: `waiting.review` = needs-review + failed (from the same count query); `waiting.pending` = pending Suggestions. Not a call into `countReviewQueue`, which also counts the low-confidence filter, a different thing.
5. **Rendering with plain CSS**: a CSS module using the Utopia space/type tokens; stat tiles in a fluid grid; the 30-day series as a row of flex bars with a visually hidden table-like text alternative (`aria-label` with the total and the peak day). Radix is not needed because nothing is interactive. Alternative: a chart library; rejected as weight for 30 bars.
6. **Live, uncached**: no `unstable_cache`/revalidation tags. The page is behind `Suspense` as now (Next 16 cache components), and the queries are index-friendly (`city_note_captured_at_idx`, `city_note_status_idx`, `suggestion_status_idx`). For a one-Owner tool the load is negligible.
7. **Messages**: add a `dashboard` group to the Owner message type in both packs (stat labels, Status names reusing existing review labels where present, empty states, link texts, badge `aria` text). Category names come from the Taxonomy names already available per locale. Numbers and dates use `Intl` with the locale code.

8. **Start address by session**: the manifest's `start_url` becomes `/start`. `proxy.ts` adds the locale as for any page, and a route handler at `/{code}/start` redirects (307) to `/{code}/owner` with a session, else to `/{code}`. The handler is `private, no-store`; the public cache rule under a locale excludes `start` as it excludes `owner`, and the service worker takes it network-only, so offline it falls back to the offline page. Alternatives: a manifest that varies by cookie (browsers read it once, at install); a client-side redirect from the public home (flashes the wall and adds a session request for every Viewer). Sign-in still lands on capture.
9. **Sign-in link**: the public footer links to `/{code}/owner`, which shows the dashboard to the Owner and sends anyone else to sign-in. No prefetch.

10. **Map link**: the phone's wall/map choice was component state only, so the public page now reads `?view=map` as the initial view.

No new ADR: ADR 0017's remark about the start address is updated. No glossary term is added; the text uses City Note, Status, Category, Suggestion, Owner.

## Risks / Trade-offs

- [Wrong day boundary near midnight] → bucket in the City Entry time zone, covered by an integration test with captures either side of local midnight.
- [Top-Category query diverges from public one] → reuse the same expression (Decision 3) and test the Override case.
- [Page slows as notes grow] → aggregate in SQL on indexed columns; revisit with caching only if measured slow.
- [Duplicate/merged data skews counts] → totals count all City Notes including hidden and out-of-area; the labels say so (hidden shown separately).
