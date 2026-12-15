# Tasks

## 1. Name plate

- [ ] 1.1 Draw the inset line as one closed SVG path in the plate's 13:7 ratio: four straight runs and four inward quarter arcs at today's corner radius. Draw it by hand or in VectorCraft and export as SVG. Put it, with a `<rect rx>` for the blue plate behind it, inline in `Brand` in `apps/web/components/nav/site-header.tsx` as `aria-hidden` JSX: `stroke="currentColor"`, `vector-effect="non-scaling-stroke"`, `shape-rendering="geometricPrecision"`.
- [ ] 1.2 In `apps/web/components/ui/sign.module.css`:
  - delete the `::before`/`::after` masks and gradients;
  - position the SVG to fill the plate under the name;
  - move the blue from `background` into the SVG;
  - add `backface-visibility: hidden` to the rotated plate.
- [ ] 1.3 Centre the red letter: `.accent` becomes `display: inline-block; line-height: 1; vertical-align: calc(-1cap / 12)`.
- [ ] 1.4 Check the plate in the running app at 100 % and 400 % zoom, at DPR 1, 2 and 3, in both themes and both Site Languages, against the Owner's screenshot. There should be no slivers or seams at the corners and no fringe on the plate's edge, and the red Ο and A should be centred within 1 px. Only if the SVG still shows artefacts at DPR 1, replace it with the raster fallback in design.md: a 3× WebP plate and line in `apps/web/public/`, with the text left live.

## 2. Tooltips on tags and pills

- [ ] 2.1 Add `TagTip` beside `Tip` in `apps/web/components/ui/icon-button.tsx`: a Radix Tooltip on a non-focusable trigger (`asChild`) that shows "Kind: value". Read `docs/vendor/radix/primitives-docs-components-tooltip.md` first.
- [ ] 2.2 Add the tooltip prefixes to both language packs (`apps/web/lib/i18n/messages/en.ts`, `el.ts`): Category, Origin, Severity, Ridiculousness and Attribute, plus the Owner review chips' Status, Analysis confidence and Visibility.
- [ ] 2.3 Wrap these in `TagTip`:
  - the Origin, Severity (with "n of 3"), Ridiculousness and Attribute tags in `components/public/note-detail.tsx`;
  - the Category badge in `components/public/note-head.tsx`.
- [ ] 2.4 Wrap these in `TagTip`:
  - the review-queue chips in `app/(owner)/[lang]/owner/review/page.tsx`;
  - the dashboard count badges in `app/(owner)/[lang]/owner/page.tsx`, with `t.waiting(n)` as the content.
- [ ] 2.5 Hover each kind of tag in the running app, in English and Greek. The tooltip should read "Kind: value", and a screen-reader pass (or the accessibility tree) should show the same text once, not twice.

## 3. Header and wall on wide screens

- [ ] 3.1 In `apps/web/components/nav/site-header.module.css`:
  - hide `.icons` at `@media (min-width: 60rem)`, with a comment tying the value to `WIDE`;
  - delete the rule that marks both icons current on wide home pages (`a[data-home]::after`).
- [ ] 3.2 In `apps/web/components/public/browse-view.tsx`, set `data-panel` on `.browse` while the panel is open. In `browse.module.css`, hide `.toolbar` under it and let the panel take the toolbar's row.
- [ ] 3.3 Extend the existing wide-screen test in `apps/web/e2e/details.spec.ts` (no new test): while the panel is open the toolbar's Filters button is hidden, and after each close it is visible again.
- [ ] 3.4 Turn the map key's trigger into an `IconButton` with the Lucide `Info` icon, named by `t.map.keyOpen`, in `apps/web/components/public/map-key.tsx`. Keep `data-keepout`, and trim `.keyButton` in `map.module.css` to position only.
- [ ] 3.5 Observe at 390, 768, 960 and 1440 px:
  - The icons show below 60rem and are gone at and above it.
  - On wide screens the plate reaches the wall and map from `/en/feedback`.
  - The key opens by mouse, keyboard and touch, and covers no attribution.

## 4. Feedback board

- [ ] 4.1 In `packages/core/src/feedback.ts`:
  - `listBoard(db)` loses its options and always orders by votes, then newest first;
  - remove `BOARD_SORTS` and `BoardSort`;
  - grep the workspace for any other import.
- [ ] 4.2 Adjust the existing `listBoard` case in `packages/core/src/feedback.int.test.ts` (no new test): drop the `status` and `sort` calls, and assert the order of `b`, `a` and `c` by votes. Run only that file, with `--maxWorkers=2`.
- [ ] 4.3 In `apps/web/app/(public)/[lang]/feedback/page.tsx`:
  - remove both filter rows, `boardHref`, `one()`, and the parameter parsing;
  - `cachedBoard()` takes no arguments;
  - update the file's top comment.
- [ ] 4.4 In `components/feedback/suggestion-card.tsx`:
  - drop `print.print` from the card;
  - show the status only when it is not `open`, inside a `TagTip` ("Roadmap status: …").
- [ ] 4.5 Drop `print.print` and `print.text` from the form in `components/feedback/suggestion-form.tsx`. In `feedback.module.css`:
  - give `.card` block padding and a `--color-border` divider;
  - give `.form` a top divider where it follows the list on phones;
  - delete `.filters` if nothing else uses it.
  - Keep the empty state as a text print.
- [ ] 4.6 Observe the board in both themes at 390 and 1440 px:
  - no white cards and no controls above the list;
  - most votes first;
  - "Open" not shown, Planned and Done shown with tooltips;
  - `/en/feedback?status=planned&sort=newest` shows the full list.
  - Run `apps/web/e2e/feedback.spec.ts`.

## 5. Decisions and docs

- [ ] 5.1 Write `docs/adr/0030-…md`: the header's Wall and Map icons only on phones, the inset line as one SVG path, and the feedback board not printed. Add a "Superseded in part by ADR 0030" line to ADR 0029 and ADR 0024.
- [ ] 5.2 Update the file-top comments that describe the old behaviour:
  - `site-header.tsx` (icons on every page);
  - `sign.module.css` (masks);
  - `map-key.tsx` (text button);
  - `feedback/page.tsx` (filter and sort).

## 6. Closing checks

- [ ] 6.1 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2`, then the affected files only:
  - `packages/core/src/feedback.int.test.ts`;
  - `apps/web/e2e/details.spec.ts`;
  - `apps/web/e2e/feedback.spec.ts`;
  - `apps/web/e2e/public.spec.ts`.
  - Run one at a time, 2 workers at most, and confirm `pnpm test:budget` still passes with no new tests.
- [ ] 6.2 Check the `@feature` tags on every touched file:
  - `TagTip`'s file gains `Feedback Board` and `Owner Dashboard`;
  - `suggestion-card.tsx` gains `Public Visual Design`;
  - `map-key.tsx` gains `Public Visual Design`.
- [ ] 6.3 Run `graphify update .`. `GLOSSARY.md` needs no new term (tooltip, tag and chip are UI words, not domain terms). Confirm that, and update `docs/architecture.md` only if the board's query description mentions filters.
