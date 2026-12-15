# Proposal: polish-plate-tooltips-and-board

## Why

The new name plate and header from `quieter-site-navigation` shipped with visible flaws, and a few screens still carry controls nobody needs:
- **Plate.** Tiny white lines show at the plate's curved corners. The red letter sits on the baseline and pokes above the other capitals.
- **Tags.** Tags and pills have no explanation on hover.
- **Wide screens.**
  - The wall toolbar stays above an open City Note.
  - The header repeats Wall and Map, though both are already on screen.
  - The map's "Legend" is still a word, not an icon button.
- **Feedback board.**
  - It offers filters and orders that a small board does not need.
  - Its cards and form sit on white prints.
  - Every card says "Open".

The Owner asked for all of these after the change was archived.

## What Changes

**Name plate**
- The white inset line is drawn with no stray lines or seams at any zoom or device pixel ratio. It is drawn as vector if that comes out clean, and as a raster image only if not.
- The red letter is centred vertically on the other capitals instead of sitting on their baseline. It stays slightly larger.

**Tooltips on tags and pills**
- Every tag, chip, pill and badge shows a tooltip on hover that names what it is, such as "Origin: Neglect" or "Roadmap status: Planned".
- This covers:
  - the City Note details' fact tags, Attribute chips and Category badge;
  - the feedback board's status tag;
  - the Owner's review-queue chips and dashboard count badges.

**Header and wall**
- On wide screens, where the wall and the map are both shown, the header drops its Wall and Map icons and is just the plate and the menu. **BREAKING** for the spec's "same entries on every page" and "both icons marked" rules. Phones keep both icons.
- On wide screens, the wall toolbar (count, Search, Filters, Order) is hidden while a City Note's details are open in the wall's column.
- The map key ("Legend", Υπόμνημα) becomes an icon button with a tooltip, like the other icon-only controls.

**Feedback board**
- The roadmap-status filters and the Votes/Newest order are removed. The board is always sorted by most votes, newest first among ties. **BREAKING** for `?status=` and `?sort=` links, which are now ignored.
- Suggestion cards and the "Your suggestion" form lose their white print background. They lie on the page ground.
- A card no longer shows the status "Open". Planned, In progress, Done and Declined still show, with a tooltip.

Assumptions recorded here:
- "The controls bar in the details page" is the wall toolbar above the details panel on wide screens. The full City Note page and the phone modal have no such bar.
- "Remove 'open' subtitle" hides only the `open` status. The other statuses stay, because the board can no longer be filtered by them.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `public-visual-design`:
  - The name plate's inset line is clean, and its red letter is centred.
  - Tags, chips and pills explain themselves on hover.
  - The feedback board's cards and form are no longer prints.
- `site-navigation`: the Wall and Map icons are shown only where the wall and the map are not both on screen (phones). The current-page rule changes to match.
- `browse-map-and-list`:
  - The wall toolbar is hidden while the details panel is open.
  - The map key's control is an icon button.
- `feedback-board`:
  - No status filter and no order choice: always sorted by votes.
  - The `open` status is not shown on cards.
- `owner-dashboard`: the review-queue chips and the dashboard count badges get tooltips.

## Impact

- **Code** (`apps/web`):
  - Name plate: `components/ui/sign.module.css` and `components/nav/site-header.tsx` (an SVG inset line replaces the `::before`/`::after` masks), plus a raster fallback asset in `public/` only if needed.
  - Header: `components/nav/site-header.module.css` hides the Wall and Map icons on wide screens.
  - Wall: `components/public/browse-view.tsx` and `browse.module.css` hide the toolbar while the panel is open, and `components/public/map-key.tsx` and `map.module.css` turn the key into an icon button.
  - Tooltips:
    - `components/ui/icon-button.tsx` gets a tooltip wrapper for plain elements;
    - `components/public/note-detail.tsx` and `note-head.tsx`;
    - `components/feedback/suggestion-card.tsx`;
    - `app/(owner)/[lang]/owner/page.tsx` and `review/page.tsx`.
  - Feedback board: `app/(public)/[lang]/feedback/page.tsx`, `components/feedback/feedback.module.css` and `suggestion-form.tsx`.
  - Language packs: new tooltip prefixes, and the key's name.
- **Core**: `listBoard` in `packages/core/src/feedback.ts` loses its `status` and `sort` options, and `BOARD_SORTS` goes. Its integration test is adjusted, not extended.
- **Dependencies**: none new. Tooltips use the existing Radix Tooltip. VectorCraft may be used at build time to draw the inset line's path.
- **Decisions**:
  - A new ADR amends [ADR 0029](../../../docs/adr/0029-the-header-is-one-quiet-row-the-name-plate-is-the-only-sign.md): the header icons are only on phones, and the inset line is an SVG path, not CSS masks.
  - It also amends the public-visual-design rule that feedback-board cards are prints ([ADR 0024](../../../docs/adr/0024-public-pages-use-the-instant-print-look.md) keeps prints for photos).
- **Open questions**:
  - Settled: how to reach the wall and map from other pages on wide screens (the plate links home, which shows both), and the board's order (most votes).
  - Settled: tag tooltips open on hover only, not on tap. Every tag already shows its value in text (see design, Non-Goals).
  - Left open: none.
