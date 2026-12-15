# Tasks

## 1. Docs, dependencies and tokens

- [x] 1.1 Fetch the LLM docs for lucide-react, and the Radix Dropdown Menu, Tooltip and Collapsible pages and `next/font`, into `docs/vendor/` (with source URL and date), and index them in CLAUDE.md. Verify: the files exist and the index lists them.
- [x] 1.2 Add `lucide-react` to `apps/web`, and self-host the condensed font with Greek letters (Roboto Condensed or Fira Sans Condensed: pick the one closer to the reference sign) with `next/font`, subsets `latin` and `greek`. Verify: `pnpm typecheck` passes, and the Greek plate renders in that face (DevTools, computed font).
- [x] 1.3 Add the tokens to `app/globals.css` in both themes: `--sign-plate-blue`, `--sign-letter-red`, `--origin-{neglect,misuse,municipal,none}-tint`, `--ridiculousness-{mild,notable,legendary}`. Values are in `design.md`. Verify: the plate's lettering is at least 4.5:1 (inspect.contrast or DevTools).
- [x] 1.4 Add `siteNameAccent` per Site Language beside `siteName` in `cities.config.ts`, validated in `packages/core/src/city.ts` (an index inside the name). Athens: el 3, en 4. Verify: `pnpm exec vitest run --project unit packages/core/src/city.test.ts --maxWorkers=2` passes, and a wrong index is refused with a message.

## 2. Header and menu (site-navigation)

- [x] 2.1 Add `IconButton` in `components/ui/`: a 44 px target, a Lucide glyph, `aria-label`, and a Radix Tooltip on hover and focus. Verify: the tooltip shows on keyboard focus on the wall.
- [x] 2.2 Rewrite `components/nav/site-header.tsx` and its module: name plate, Wall and Map icon links (`?view=map`) with the current-page bar and `aria-current`, and the menu trigger. Verify: at 320, 390, 768 and 1440 px, in el and en, light and dark, the header is one row and nothing scrolls sideways.
- [x] 2.3 Restyle the name plate in `components/ui/sign.module.css`: capitals, the condensed face, `aspect-ratio: 13/7`, an inset line with concave corners, `rotate: -3deg`, and the accent letter in a red `span aria-hidden` at 1.2em. The link is named by the site name as written. Verify: it matches `mockups/*-after.png`, and a screen reader hears "ParoAdy" and "ΠαρΟδία".
- [x] 2.4 Build the menu with a Radix Dropdown Menu:
  - Owner entries, when `owner` is set, with icons and the current mark;
  - Suggest a feature;
  - the language row (globe with ΕΛ / EN, the current one marked), moved from `locale-switch.tsx`;
  - Sign out, last, for the Owner.

  The trigger shows an x while open. Verify by keyboard: Enter opens it, the arrow keys move, Escape closes it and focus returns to the trigger. The offline page has no language row.
- [x] 2.5 Make every header and menu entry that would leave capture, change the language or sign out honour the unsaved-capture context. Verify: with a photo held, the entries are disabled with the hint, and they work again after save or discard.
- [x] 2.6 Delete `components/nav/owner-row.tsx` and its module, and stop rendering them in `app/(owner)/[lang]/owner/layout.tsx`. Verify: `grep -rn OwnerRow apps/web` is empty, and the public home page's response headers are still edge-cacheable when signed in.

## 3. Wall (browse-map-and-list)

- [x] 3.1 Toolbar: the count, then Search, Filters and Order icons.
  - Search expands into the existing form, with focus moved in and Escape collapsing it.
  - Filters opens the dialog and shows an active-count badge.
  - Order is a dropdown radio menu.

  Remove the Wall/Map toggle from the toolbar. Verify: ordering by keyboard reorders the wall and returns focus to the trigger.
- [x] 3.2 Remove the map-area filter: `.areaToggle`, the `area` state and `onAreaChange` handling (browse-view, city-map), and `bbox` in `packages/core/src/browse/filters.ts`, `filter-dialog.tsx` and `app/api/map/route.ts` if used there. Verify: opening `/en?bbox=23.7,37.9,23.8,38.0` shows the whole filtered wall, and panning at 1440 leaves the wall unchanged.
- [x] 3.3 `.browse` spacing: padding-top space-3xs, sides space-s-l, gap space-xs. Verify: at 390 the first photo starts within the top quarter of the screen.

## 4. City Note details (public-visual-design, browse-map-and-list)

- [x] 4.1 Add `components/public/taxonomy-icons.ts`, mapping every Category, Attribute and Origin to a Lucide icon (typed by the Taxonomy ids, `CircleHelp` as the fallback). Verify: typecheck fails if a Taxonomy id is missing.
- [x] 4.2 Shared `NoteHead`: a back or close icon button, the Category badge on the Origin tint, the Category (step-1 bold) and the place (muted step-n1). Use it in `note-detail.tsx`; at 1440, side padding space-s-l and vertical padding space-xs. Verify: it matches `mockups/note-page-*-after.png` in the modal, the panel and the page.
- [x] 4.3 Facts as tags: Origin (tint and icon), Severity (gauge, level, three-step meter, with "n of 3" visually hidden), and Ridiculousness (per-level tint and the laugh icon). Row gap space-3xs, column gap space-2xs. Verify: in dark mode the tints use their dark values, and each tag names its value in text.
- [x] 4.4 Places as one line of muted underlined links separated by "·"; Attributes as icon chips. Verify: four place levels at 320 px wrap as text with no sideways scrolling.
- [x] 4.5 The address links to Google Maps (`/maps/search/?api=1&query=lat,lon`, new tab, `noopener noreferrer`) with map-pin and external-link icons. The mini-map is 190 px at 390 and 240 at 1440, with Open in Google Maps and Full screen icon buttons beside it. Full screen opens a Radix Dialog with the map. Verify: axe reports no `nested-interactive` on the detail page, and Escape closes the dialog and returns focus to the button.

## 5. Feedback board

- [x] 5.1 Remove the intro, keep a `.visually-hidden` h1, and add the sticky "Write a suggestion" bar at phone widths. It scrolls to the form, focuses the first field, and hides when the form is in view (IntersectionObserver). Verify: at 390 with 20 Suggestions the bar is visible without scrolling and never covers the form; at 1440 there is no bar.

## 6. Owner screens (owner-dashboard)

- [x] 6.1 Review queue: a plain h1, and the filters as one row of three segments (icon, count, name), the current one marked by border, weight and `aria-current`. Verify: in Greek at 320 px the segments fit in one row.
- [x] 6.2 Review item: use `NoteHead` with "{place} · {status}" and the back icon button to the queue. The facts collapse after four rows, and the Attributes after three ("See all n attributes"), with a Radix Collapsible. The place search gets an `aria-label` and no visible label. The map is 220/300 px with the full-screen button. Verify: it matches `mockups/review-item-*-after.png`, and "See more" announces its expanded state.
- [x] 6.3 Dashboard: check that New City Note is the first control below the header now that the Owner row is gone. Verify: at 390, by observation.

## 7. Change photo (city-note-analysis)

- [x] 7.1 Migration: `city_note.photo_version` int not null default 0, generated with `pnpm --filter @city-notes/core db:generate`. Verify: the compose `migrate` service applies it on a fresh and on a seeded database (own second stack).
- [x] 7.2 Image URLs carry `?v={photo_version}` everywhere a variant is linked (wall, details, map pins, OG image, review). Verify: after a version bump, the page HTML holds the new `v`.
- [x] 7.3 Core `replacePhoto(db, storage, queue, id, photo)`:
  1. Run the capture type and size checks, extracted from `acceptUpload` into a shared function.
  2. Write the new original.
  3. Delete the old original (if its extension differs), the variants and the analysis JPEG.
  4. Bump `photo_version`.
  5. Call `retryAnalysis`.

  Location, Captured at, Remark and Overrides are kept. Verify: the integration test in 7.5.
- [x] 7.4 Add a "Change photo" button (image-up) on the review item's photo: a file input and a server action `changePhoto` in `review/[id]/actions.ts`, Owner-only, with an error message for an invalid file. Verify: by hand in the dev stack (no worker, so no paid calls), changing the photo shows `analysing` and the new image.
- [x] 7.5 Add one integration test (data integrity and paid calls): `replacePhoto` deletes the old variants, keeps the Overrides and Location, appends a new run, and does not enqueue a second run when called with an invalid file. Replace a test if the integration cap is full. Verify: `pnpm exec vitest run --project integration packages/core/src/replace-photo.int.test.ts --maxWorkers=2` passes and `pnpm test:budget` passes.

## 8. Words and remaining pages

- [x] 8.1 Add the new strings to the language packs (el and en): Menu, the Wall/Map/Search/Filters/Order names, Change photo, See more, See all n attributes, Write a suggestion, Open in Google Maps, Full screen map, Close, and the Severity "n of 3". Remove the unused strings. Verify: `pnpm typecheck` (the packs are typed), and Greek screens show no English.
- [x] 8.2 Make page headings on the not-found and offline pages plain text headings (no sign classes), and remove the sign heading styles left unused. Verify: `/el/no-such-page` at 320 px shows a plain heading.

## 9. Decisions and checks

- [x] 9.1 Write ADR 0029, "The header is one quiet row; the name plate is the only sign", superseding ADR 0027 in part (the plate's colour and red letter, the capitals, the tilt, no direction signs or place plates, the chosen font). Link it from ADR 0027. Verify: the file exists, and ADR 0027 notes the supersession.
- [x] 9.2 Compare the built screens with the mockups: `/design-propose verify quieter-site-navigation` (the same screens, 390 and 1440, en, light). Fix differences that matter in this change. Verify: the report in this task lists each `compare_design` result.
  - Ticked by the Owner on 2026-12-15: the comparison was run outside this file, and its per-frame `compare_design` results were not recorded here.
- [x] 9.3 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2`, then the affected integration file (replace-photo) and the e2e files for the header, wall and review (`--workers=2`). Verify: all pass.
- [x] 9.4 Check the `@feature` tags on every touched file: add `Site Navigation (site-navigation)` to the new header and menu files, and remove the tags of deleted files. Run `graphify update .`. Verify: `grep -rn "@feature" apps/web/components/nav` lists the tags.
- [x] 9.5 Update `docs/development.md` if a command changed (none expected), and `DEPLOYMENT.md` for the migration note. Add no glossary terms (none new). Verify: by reading the diff.

## Workflow follow-up

- `openspec-verify-change quieter-site-navigation`, then `openspec-archive-change`, and commit the archive and the synced specs.
