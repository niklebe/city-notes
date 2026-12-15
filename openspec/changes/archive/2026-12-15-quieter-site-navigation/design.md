# Design: quieter-site-navigation

## Context

This design follows the Owner's approved FigCraft mockup (design-propose, rev 7, 2026-12-15). The change list and the code mapping were drawn from it: `design/quieter-site-navigation/code-map.md` and the per-screen diffs, summarised below.

How the app works today:
- **Layouts.** Three root layouts (`(public)/[lang]`, `(owner)/[lang]/owner`, `(offline)`) render one `SiteHeader` (`components/nav/site-header.tsx`). The Owner layout adds `OwnerRow`. The current page comes from the path, under `Suspense` (`cacheComponents` is on). An unsaved capture disables leaving through a small context (`unsaved-capture.tsx`).
- **Wall.** `browse-view.tsx` holds the toolbar: search form, Filters button, Order select, the Wall/Map toggle, and at 1440 the "only this area" checkbox. The checkbox drives `bbox` in `packages/core/src/browse/filters.ts`.
- **Details.** `note-detail.tsx` and `note.module.css` show the facts. The places are sign plates.
- **Review.** The review item is `app/(owner)/[lang]/owner/review/[id]/`. `retryAnalysis` (`packages/core/src/pipeline/retry.ts`) starts a new run from `ingest` and keeps Overrides.
- **Images.** They are served at `/img/{id}/{w}.webp` with immutable caching (ADR 0007).
- **Styling.** Signs are styled once in `components/ui/sign.module.css` (ADR 0027). Tokens are in `app/globals.css`, sizes in the generated `app/styles/utopia.css` (ADR 0010).

## Goals / Non-Goals

**Goals:** one header row on every page; icon controls with names; facts as tags; Change photo; the mockup reproduced at every width from 320 to 1440, in both themes and both Site Languages.

**Non-Goals:**
- an avatar or initial on the menu button;
- reworking the filter sheet's contents, the map key, or the capture screen beyond the header;
- per-city sign styles;
- the wall's "search open" and order-menu states beyond what the specs say (they follow Radix defaults and the tokens).

## Mockups

All mockups are in `mockups/`, in English, light theme. `*-before.png` is the app at commit `0bb0eb1`, and `*-after.png` is the approved proposal. `quieter-site-navigation.figcraft` holds every frame, the Owner's comment threads and the versions (baseline, draft, rev 1 to rev 7).

| PNG | Screen | Widths |
|---|---|---|
| `wall-en-light-{390,1440}-{before,after}.png` | home wall (and map at 1440) | 390, 1440 |
| `wall-menu-open-en-light-390-after.png` | visitor menu open | 390 |
| `note-page-en-light-{390,1440}-{before,after}.png` | City Note page | 390, 1440 |
| `feedback-en-light-{390,1440}-{before,after}.png` | feedback board | 390, 1440 |
| `dashboard-en-light-{390,1440}-{before,after}.png` | Owner dashboard | 390, 1440 |
| `dashboard-menu-open-en-light-390-after.png` | Owner menu open | 390 |
| `review-queue-en-light-{390,1440}-{before,after}.png` | review queue | 390, 1440 |
| `review-item-en-light-{390,1440}-{before,after}.png` | review item | 390, 1440 |

Combinations the mockups do not show:
- **Other widths.** Everything uses Utopia tokens, so it scales fluidly between 320 and 1440. At 320 the header is still one row: plate 104 px, three 44 px icons, and the gaps shrink with space-2xs. At 768 the wall is still single-column, like at 390.
- **Dark theme.**
  - The plate and the red letter are the same in both themes.
  - The tag tints use their dark values (the color-mix ratio 0.7, and the dark Ridiculousness values in the code map).
  - The icons use `color-text`.
- **Greek.**
  - The plate reads ΠΑΡΟΔΙΑ with a red Ο. The capitals come from CSS `text-transform: uppercase` with `lang="el"`, which drops the accent.
  - The menu's language row is "ΕΛ / EN" in both languages.
  - The review-queue segment names are longer, so the label is allowed to wrap to two lines under the count.
- **Owner pages other than those shown** (capture, feedback moderation, sign-in): the same header. On sign-in the menu has no Owner entries.
- **Offline and not-found pages:** the same header. Offline has no language row in the menu. Headings are plain.

## Decisions

**One header, a Radix Dropdown Menu.** `SiteHeader` renders the plate, two `Link` icon buttons and a `DropdownMenu` trigger, and takes `owner: boolean`. Owner entries come from the layout's segment, as `OwnerRow` did, never from the session, so public pages stay static. `OwnerRow` is deleted. Its entries, their disabled state with the unsaved-capture hint, and Sign out move into the menu. The current-page bar (`--sign-green`, 2 px) sits under the Wall and Map icons and on the leading edge of a menu entry.
- Rejected: a slide-in drawer. It dims the page and is heavier than the Owner asked for.
- Rejected: a bottom tab bar. It is a second, different nav on phones.

**Icons from `lucide-react`,** imported one by one (tree-shaken). Each icon-only control is wrapped in a small `IconButton` (`components/ui/`), which pairs `aria-label` with a Radix Tooltip, a 44 px target and an 18 to 24 px glyph. Category and Attribute icons live in a map in `apps/web` (`components/public/taxonomy-icons.ts`), keyed by the Taxonomy ids, with `CircleHelp` as the fallback. A unit check that every Taxonomy id has an icon is a typecheck: the map is typed `Record<CategoryId, LucideIcon>`.
- Rejected: Radix Icons. They lack most of the needed glyphs.

**The name plate** is restyled in `sign.module.css`:
- `aspect-ratio: 13 / 7`, with its height from the header token;
- a white inset line made with an inner element whose corners are drawn by a `mask` of four radial gradients (the concave corners);
- `rotate: -3deg`;
- a condensed face with Greek glyphs: Roboto Condensed (or Fira Sans Condensed), self-hosted with `next/font`, subset `latin` and `greek`.

`cities.config.ts` gains `siteNameAccent`, a per-language index beside `siteName` (validated in `packages/core/src/city.ts`) (the interjected letter: 4 in "ParoAdy", 3 in "ΠαρΟδία"). The header wraps that letter in a `<span aria-hidden>` coloured `--sign-letter-red` at `1.2em`, inside a link whose `aria-label` is the name as written.
- Rejected: finding the letter by its case. That breaks for a future city's name.
- Rejected: an SVG wordmark. It doesn't scale with text or change per language (ADR 0027).

**New tokens** go in `globals.css`, in both themes: `--sign-plate-blue`, `--sign-letter-red`, `--origin-*-tint` (`color-mix(in oklab, var(--origin-*) 40%, var(--color-bg))`, 30% in dark), and `--ridiculousness-{mild,notable,legendary}`. `--sign-blue` and `--sign-green` stay: green is the current-page mark, and the blue is no longer used by plates. No new Utopia steps.

**Map-area filter removed.**
- `bbox` leaves `filters.ts` (parse, serialise, query) and `filter-dialog.tsx`.
- In `browse-view.tsx` and `city-map.tsx`, the `area` state and `onAreaChange` go away. The map keeps reporting its view only for the selected-note behaviour it already has.
- An old `?bbox=` is ignored by the parser, which is lenient.
- Rejected: always following the map area. The Owner chose (b).

**Wall toolbar.**
- Search is an icon that expands into the existing search form across the bar, with focus moved into it and Escape to collapse.
- Filters opens the existing dialog, with a badge for the number of active filter groups.
- Order is a `DropdownMenu` with `DropdownMenu.RadioGroup`, replacing the Radix Select.
- The Wall/Map toggle is removed from the toolbar. The header's icons use the existing `?view=map` URL.

**Details.**
- **Header line.** The `.head` grid has the back icon button, then a title block with the Category badge.
- **Tags.** These are small components in `note-detail.tsx`. The Severity meter is three spans, with the level text visible and "n of 3" visually hidden.
- **Google Maps.** The link is `https://www.google.com/maps/search/?api=1&query={lat},{lon}`, with `target="_blank"` and `rel="noopener noreferrer"`. Nothing loads from Google until the click, so no consent change is needed.
- **Full-screen map.** A Radix Dialog renders a second `MiniMap` at the viewport size. The small map keeps no interactive role ("The mini-map is not a control"): the two buttons sit in an overlay beside it in the DOM, not inside the map's container.

**Feedback CTA.** The bar is `position: sticky; bottom: 0` at phone widths only, and it is hidden by an `IntersectionObserver` on the form. The intro block is deleted. The h1 stays, with `.visually-hidden`.

**Review queue segments.** The current `.tabs` links are restyled as a three-column grid, each with an icon, the count and a label. `aria-current="page"` marks the current one.

**Review item.**
- **Header line.** The same component as the details' header line (shared `NoteHead`), with "{place} · {status}" under the Category.
- **"See more".** A Radix Collapsible over the remaining facts and Attributes.
- **Place search label.** Becomes `aria-label`.
- **Location map.** Its height token changes, and the same full-screen dialog is used.

**Change photo.**
- A server action `changePhoto(lang, id, formData)` in `review/[id]/actions.ts`.
  1. It checks the file with the same rules as capture (`PHOTO_TYPES`, `MAX_UPLOAD_BYTES` from `packages/core/src/upload.ts`; the check is extracted from `acceptUpload` into a shared function), without reading EXIF, because Location and Captured at are kept. This logic lives in core as `replacePhoto(db, storage, queue, id, photo)`.
  2. It writes the new original under `originalKey(id, ext)`, then deletes the old original if its extension differed, the variants and the analysis JPEG.
  3. It increments a new `photo_version` integer column on `city_note`.
  4. It calls `retryAnalysis`, which sets `analysing` and enqueues `ingest`. That regenerates the variants and runs L0 to L3 under the existing L2 cap.
- Image URLs gain `?v={photo_version}`, because `/img/{id}/{w}.webp` is cached as immutable at the edge and by browsers. Without it the old photo would keep showing.
- Rejected: reusing `analysis_run` as the version. It changes on every Retry and sweep and needlessly busts the cache.
- Rejected: a new City Note id. It breaks the stable URL.
- The action is Owner-only like the others, and is rate-limited by the existing Owner session.

**Decisions recorded:** ADR 0029, "The header is one quiet row; the name plate is the only sign". It supersedes ADR 0027 in part: no direction signs or place plates, the saturated plate blue and red letter, the tilt, the capitals.

## Risks / Trade-offs

- **The red letter on blue is below 3:1.** It is decorative (`aria-hidden`), and the plate's link is named by the full name.
- **Icon-only controls are less discoverable than words.** Tooltips, accessible names and a visible count next to Filters help. Wall and Map are familiar glyphs.
- **The saturated plate breaks the pale-palette rule.** It is one named exception in the spec and in the ADR.
- **The tilt makes the plate a few pixels taller.** The header row is set by the 44 px icons and the plate's rotated box. Check 320 px in Greek.
- **Change photo makes paid calls.** It goes through `retryAnalysis` and the existing daily L2 cap, so it can't run unbounded. One integration test covers the replace-then-rerun path (data integrity and paid calls).
- **Removing `bbox` drops a feature that's linked from somewhere.** Old links still open, just unfiltered by area.
- **`photo_version` needs a migration.** It is additive with a default of 0, so it is safe to roll back. The column stays.

## Migration Plan

1. Generate the Drizzle migration for `city_note.photo_version` (int, not null, default 0) with drizzle-kit.
2. Do a normal image deploy, with the migration applied at start-up as usual.
3. Rollback: the previous image. The extra column is ignored.

The service worker precaches the new offline page with the build.

## Open Questions

- The condensed font: Roboto Condensed or Fira Sans Condensed. Pick the one whose Greek capitals match the reference sign better, at build time, and note it in the ADR.
