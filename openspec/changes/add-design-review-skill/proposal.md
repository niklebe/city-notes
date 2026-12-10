# Proposal

## Why

Nothing in the repo shows the built interface as a whole, so design flaws are found only when the Owner happens to use a screen. A repeatable review, run by Claude, would find them across widths, themes and Site Languages, and let the Owner choose a fix from mockups before any code changes.

## What Changes

- A project skill, `.claude/skills/design-review/`, with three modes: **review** (find flaws in what is built), **mockup** (propose alternatives for chosen findings in FigCraft) and **verify** (compare a built change with its approved mockup).
- A capture command that renders the public and Owner screens from seeded data on a throwaway stack, takes screenshots and records measurable faults (sideways scrolling, small tap targets, accessibility violations, console errors, repeated reloads).
- The review judges screenshots and measurements against the specs and ADRs, so it does not report a deliberate decision as a flaw without saying so.
- The skill never edits product code. Accepted findings go to `openspec-propose` as their own change.

How this refines the process first sketched:

- Measurements come from the real page in a browser, not from auditing a FigCraft rebuild of it.
- Only screens with an accepted finding are rebuilt in FigCraft.
- A fixed, small screenshot set is read; the full width, theme and language matrix is only measured.
- Everything except mockups works when FigCraft is not connected.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is development tooling; no app behaviour changes (`skip_specs: true`).

## Open questions

- None from earlier designs or `docs/archive/wayfinder/` is settled or reopened.

## Impact

- New: `.claude/skills/design-review/`, `apps/web/review/`, `apps/web/playwright.review.config.ts`, a `review:capture` script, `docs/vendor/figcraft/`, `docs/vendor/axe-core/`.
- New dev dependency: `@axe-core/playwright` in `apps/web`.
- Changed: `.gitignore`, `docs/development.md`, `CLAUDE.md` (vendored docs index).
- No product code, schema, env variable, image or deploy change. No paid model calls. No new tests; the test budget is unchanged.
