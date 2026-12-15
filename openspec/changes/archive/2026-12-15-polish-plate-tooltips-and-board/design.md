# Design: polish-plate-tooltips-and-board

## Context

The current code (commit `b0d74d2`):
- **Name plate.** `sign.module.css` draws the plate's inset line with two pseudo-elements.
  - `::before` is a 1.5 px border, cut at the corners by `mask-composite: intersect` of four radial gradients.
  - `::after` draws the inward corner arcs as four hard-stop radial gradients.
  - The plate is rotated −3° (`rotate`).
  - The two layers meet edge to edge, and hard-stop gradients and mask edges are anti-aliased separately once rotated. This leaves thin white slivers outside the arcs and faint seams where an arc meets a straight edge. The Owner's screenshot shows these at all four corners.
- **Red letter.** `.accent` is `font-size: 1.2em; line-height: 0`. It sits on the baseline, so it is 20 % taller above the other capitals and level with them below.
- **Tooltips.** `Tip` in `components/ui/icon-button.tsx` wraps any trigger in a Radix Tooltip and is used only by `IconButton` and `IconLink`. The tags in `note-detail.tsx`, the Category badge in `note-head.tsx`, the feedback status in `suggestion-card.tsx`, the review queue's `.chip` and the dashboard `.badge` have no tooltip. Most already carry a visually hidden "Kind: " prefix for assistive technology. The dashboard badge is `aria-hidden` with a hidden ", n waiting" text.
- **Header.** `site-header.tsx` always renders the Wall and Map `IconLink`s in `.icons`. The WIDE breakpoint is `(min-width: 60rem)` (`detail-context.tsx`). On wide home pages both icons are marked as current.
- **Wall toolbar.** `browse-view.tsx` renders `.toolbar` above the wall column. On wide screens the details panel is portalled into that column (`DetailFrame` → `Panel`). The view knows the panel is open (`panel = wide && Boolean(selected)`).
- **Map key.** `map-key.tsx` is a Radix Popover whose trigger is a text button "Key" / "Υπόμνημα" (`.keyButton`).
- **Feedback board.**
  - `feedback/page.tsx` renders two `nav.filters` rows (status, then sort) and passes `status`/`sort` to `listBoard`.
  - Cards and the form use `print.module.css` (`.print`), which gives them the off-white frame, the shadow and redefined ink tokens.
  - The card always shows `.status`.

## Goals / Non-Goals

**Goals:**
- A plate that is clean at any zoom and pixel ratio, with the red letter centred.
- One tooltip helper reused for every value tag.
- Fewer controls on wide screens and on the board, with no loss of reachability.

**Non-Goals:**
- Changing the plate's size, colours, face, tilt or proportions.
- Tooltips on the filter sheet's toggle chips. They are controls with visible text, not value tags.
- Opening tag tooltips on tap on phones. Radix Tooltip does not open on touch, and every tag already shows its value in text. Only the kind is added on hover.
- Pagination or a new order for the board.

## Mockups

This change has no mockups: it was proposed directly, not through `design-propose`. The plate is checked against the Owner's screenshot (the corners and the letter's position). Everything else removes elements or adds hover-only tooltips.

How it behaves across widths, themes and Site Languages:
- **Widths.**
  - From 320 px up to the WIDE breakpoint: the header keeps its Wall and Map icons, and the wall keeps its toolbar.
  - At WIDE and above: the header is the plate and the menu, and the toolbar hides while the panel is open.
- **Themes.** The plate is identical in both. The board's cards and form take the page's own tokens (`--color-text`, `--color-muted`, `--color-border`) instead of the print's ink, so they follow the dark theme.
- **Greek.** The red Ο is centred the same way, because the offset is measured in the face's cap height. The tooltip prefixes come from the language packs.

## Decisions

### Plate inset line: one SVG path, rasterised only as a fallback

The two pseudo-elements are replaced by one inline `<svg aria-hidden>` that covers the plate's inset box:
- It has a `viewBox` in the plate's 13:7 ratio and `preserveAspectRatio="none"`.
- It holds a single closed `<path>`: four straight runs joined by four inward (concave) quarter arcs.
- The path is drawn with `fill="none"`, `stroke="currentColor"` (the plate's `--sign-ink`), `vector-effect="non-scaling-stroke"` at 1.5 px, and `shape-rendering="geometricPrecision"`.

One path anti-aliases as one shape, so nothing meets at a seam, and the rotation is applied to the whole vector.

To stop the rotated outer edge of the plate itself from leaving a light fringe against the header's ground, the blue is painted by the same SVG (a `<rect rx>` behind the path), not by the element's background. The element gets `backface-visibility: hidden` so Chromium composites the rotated layer with smoothing.

The path can be drawn by hand, or in VectorCraft and exported as SVG. Either way it lives in `site-header.tsx` as JSX, not as a file. The radius of the arcs (`--corner`) becomes a path constant matched to today's 0.45em at the header's plate height.

- **Rejected: keeping CSS masks and tuning their stops.** The slivers come from two separately anti-aliased layers, and stop tuning moves them without removing them.
- **Fallback, only if the SVG still shows artefacts at DPR 1 under rotation:** a raster WebP of the blue plate and the line at 3× the largest plate height, as a `background-image` on the plate, with the text still live HTML on top. It costs crispness at 400 % zoom and one more asset. The build task decides by inspection at DPR 1, 2 and 3.

### Red letter centred on the cap height

`.accent` becomes `display: inline-block; line-height: 1; vertical-align: calc(-1cap / 12)`.

The letter is 1.2 times the size of the others. With the others' cap height C, its cap height is 1.2C. To be centred on them, its bottom must sit at C/2 − 0.6C = −0.1C, which is −(1/12) of its own cap height. The `cap` unit resolves in the accent's own font size, which gives `-1cap / 12`. `cap` is supported in current Chrome, Safari and Firefox. Older browsers ignore the declaration and keep today's baseline alignment.
- Rejected: `vertical-align: middle`. It centres on the x-height of the parent's font, which is wrong for an all-capitals name.

### One tooltip helper for value tags

`Tip` gains a sibling, `TagTip`:
- It takes `kind` and `value` and renders a Radix Tooltip whose content is `${kind}: ${value}`.
- Its trigger is the existing tag element (`asChild`).
- The tag stays a non-focusable `li` or `span`. Assistive technology keeps the visually hidden "Kind: " prefix the tags already have, so the spoken text and the tooltip agree. The tooltip itself is `aria-hidden` content, to avoid hearing it twice.
- Radix opens on hover. Without focusability the tooltip is pointer-only, which the spec states ("tags stay out of the tab order").

Where it is used:
- `note-detail.tsx`: the Origin, Severity and Ridiculousness tags and each Attribute chip. The Severity value includes "2 of 3".
- `note-head.tsx`: the Category badge. That badge is `aria-hidden` today, because the h1 names the Category, so it gets only the tooltip.
- `suggestion-card.tsx`: the status, for non-`open` statuses.
- `owner/review/page.tsx`: both chips. The kind is "Status", or "Analysis confidence" for the published chip, and "Visibility" for hidden.
- `owner/page.tsx`: the count badges, with the existing `t.waiting(n)` as content and no "kind:" prefix.

New strings go in both language packs: `note.tip.{category,origin,severity,ridiculousness,attribute}`, `feedback.board.status` (it exists), `owner.review.tip.{status,confidence,visibility}`.

- **Rejected: the native `title` attribute.** Its delay and styling are uncontrollable, and screen readers announce it inconsistently.
- **Rejected: making every tag focusable.** It would add a tab stop per tag and break the "facts stay quiet" rhythm.

### Header icons only below WIDE

The icons are rendered as today and hidden with CSS at `@media (min-width: 60rem)` (`.icons { display: none }`), so the static, prerendered header needs no width-dependent rendering and there is no hydration flash. Hidden with `display: none`, they also leave the accessibility tree.

The rule that marks both icons current on wide home pages (`a[data-home]::after`) is deleted.

The `60rem` literal is shared with `WIDE` through a comment, as `browse.module.css` already does.
- Rejected: a JS media query. It would flash the icons on the first paint of every wide page.

### Wall toolbar hidden while the panel is open

`browse-view.tsx` already computes `panel`. It sets `data-panel` on `.browse`, and `browse.module.css` hides `.toolbar` with `display: none` under `[data-panel]`. The panel then takes the toolbar's grid row as well (`grid-area: 1 / 1 / 3 / 2`), so the details start under the header.

On closing, the toolbar returns with the same state, because it was never unmounted and the search and the filters are in the URL. The panel's focus handling (h1 focus) is unchanged.

### Map key as an icon button

The Popover trigger becomes `IconButton` (`asChild` on `Popover.Trigger`) with the Lucide `Info` icon and `label={t.keyOpen}` ("Key" / "Υπόμνημα"). It keeps `data-keepout`.

`.keyButton` keeps its absolute position, but drops its padding and text size in favour of `icon-button.module.css`, on the same `--color-surface` background, so it stays legible over the basemap.
- Rejected: Lucide `MapPinned` or `List`. `Info` is the most widely read "what does this mean" glyph.

### Feedback board

- **Page.** Both `nav.filters` rows, `boardHref`, `one()`, and the parsing of `status`/`sort` are deleted. `cachedBoard()` takes no arguments, so there is one cache entry under `SUGGESTIONS_TAG`.
- **Core.** `listBoard(db)` drops its `opts`: it always filters `approved`, orders by `desc(votes), desc(createdAt)`, and keeps `limit(500)`. `BOARD_SORTS` and `BoardSort` are removed from `packages/core/src/feedback.ts`. Nothing else imports them (checked with grep).
- **Cards and form.** They stop using `print.print` (and `print.text`). In `feedback.module.css`:
  - `.card` gets `padding-block: var(--space-s)` and a `border-block-end: 1px solid var(--color-border)` divider.
  - `.form` keeps its inner spacing with `padding: 0`, and a `border-block-start` divider at phone widths where it follows the list.
  - The empty state keeps `print.text`, because it is a text card ("Text cards have room").
- **Status.** The card renders the status only when `roadmapStatus !== 'open'`. `data-roadmap` stays on the `li` for styling and tests.
- **Rejected: a quieter tinted card.** The Owner asked for no background.

### ADR

ADR 0030 records three points:
- the header's Wall and Map icons are for phones only;
- the inset line is an SVG path;
- the feedback board is not printed.

It amends ADR 0029 and the print scope of ADR 0024. ADR 0029 and ADR 0024 each get a "Superseded in part by" line.

## Risks / Trade-offs

- **The fallback raster can blur.** If the SVG still shows a fringe at DPR 1 and the raster fallback is used, the line blurs past 300 % zoom. → Mitigation: try the SVG first at DPR 1, 2 and 3, and use the 3× asset only if needed.
- **Old `cap` support.** In browsers without the `cap` unit, the red letter stays on the baseline, as today. → Mitigation: acceptable, because those browsers are outside the support matrix.
- **Touch users see no tooltips on tags.** → Mitigation: the value is always visible text. The kind is clear from the icon and the position.
- **Wide users lose one-click switching between wall and map.** Both are shown at once, so there is nothing to switch. From other pages the plate goes home. → Mitigation: the Wide screen scenario in `site-navigation` checks it.
- **Shared board links stop filtering.** Links shared with `?status=` lose their filter. → Mitigation: the board is small, and the parameters are ignored rather than rejected, so no link breaks.

## Migration Plan

There is no data migration. Deploy as usual through `staging`. To roll back, revert the merge commit: nothing persistent changes.
