# Design

## Context

Three groups already exist: `unit` and `integration` (Vitest projects in `vitest.config.ts`) and e2e (`apps/web/playwright.config.ts`). Declarations today: about 125 web unit, 230 core and worker, 75 e2e; the largest are `capture-screen.test.tsx` (24 declarations, 440 lines), `pipeline.int.test.ts` (21), `browse.int.test.ts` (20), `map.spec.ts` (19) and `pinned-photos.test.ts` (19). CI runs none of them. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** at most 100 tests; growth stopped by a check, not only by written advice; less run time per change.

**Non-Goals:** new test coverage; changing product code; adding tests to CI; changing test tools.

## Decisions

### Keep the three groups, shrink them
No new tags or "extended" group. The groups already split by cost (nothing / Docker / running stack).

### A counting script enforces the budget
`scripts/check-test-budget.mjs` counts what the runners themselves list (`vitest list --json` per project, `playwright test --list --reporter=json`), fails with the group, count and cap, and runs as part of `pnpm test` and as `pnpm test:budget`. Listing starts no containers or servers. Rejected: counting `it(` in source (tables escape the cap); written rules alone (this is how the suite got here).

Caps live in that script. Raising one needs the Owner's approval.

Folding many cases into one test body to stay under the cap defeats the point; the rules forbid it, except for a decision table that is one rule (such as `settle.test.ts`, which becomes one test).

### What may be kept or added
A test must protect against one of: (1) data loss, corruption or a bad migration; (2) private or unpublished data shown, or an auth bypass; (3) paid API calls repeated or unbounded; (4) a main journey broken (capture, browse wall and details, map, review, feedback, sign-in).

Not tested: wording and translations, styling and layout, input validation case by case, behaviour of libraries, counters on the dashboard, one test per spec scenario.

### Target for the cleanup

| Group | Keep (about) |
|---|---|
| unit (≤44) | settle rule; Analysis adapters' output and fallback; cache headers never public for Owner paths; image route; internal revalidate guard; filter URL round-trip; City and env validation; compose and `.env.example` agreement; locale redirect and language packs complete; photo processing strips EXIF; geocoder parsing and request spacing; outbox keeps captures; coordinates and Captured at parsing; a few capture screen paths; Suggestion text stays plain; Pinned Photos do not overlap |
| integration (≤44) | pipeline stages, never paying twice, daily cap, retries; Owner auth, account setup and every Owner route refusing; browse shows no private or hidden City Note, search basics; upload and duplicate upload; Suggestion submit, rate limit, vote, moderation; review Override, publish, Hide; migrations on a database with data and refusal of a changed city; pin move and address lookup; place seeding |
| e2e (≤12) | sign-in; capture upload; offline capture uploads later; wall filter by URL; details open and close on a phone; details on desktop; map cluster and marker; review publish and Hide; suggest and approve; PWA installable; not-found for an unpublished City Note |

Roughly half of each cap leaves headroom. Whole files outside the table are deleted. Within a kept file, prefer one test that walks a flow over several small ones, and drop the rest rather than merging every assertion into it.

### Where the rules live
A "Testing" section in `CLAUDE.md` (the full rules); `openspec/config.yaml` rules for `tasks` (name a test only where the rules call for one, verify other tasks by command or observation, at most 3 new tests) replacing "run the project's lint and tests" with "run lint, typecheck, unit and the affected integration and e2e files"; apply guidance likewise. `docs/development.md` summarises. No ADR: this is a working rule that is easy to reverse.

### When to run
While working: only the affected files. Before a commit: `pnpm lint`, `pnpm typecheck`, `pnpm test`; affected integration or e2e files only if the change touches what they cover. Before `staging:main`: everything. Always 2 workers at most.

## Risks / Trade-offs

- A regression slips through that a deleted test would have caught → the four criteria keep the costly failures; add a test back when a real bug in a crucial area appears.
- The cleanup deletes the only guard of something security-relevant → before deleting each file, check its names against criteria 1–3 and list what was dropped in the commit message.
- `vitest list` or `playwright --list` output differs from what is assumed → verify on the installed versions first.
