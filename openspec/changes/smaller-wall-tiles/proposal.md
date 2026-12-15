# Proposal: smaller, fluid wall prints

## Why

On a tablet or a desktop the wall shows three very large prints across: the minimum column is about 2.5 × `--space-3xl` (270 to 300 px), so a print grows to that size or more before a fourth column appears. The Owner wants smaller tiles and a grid that stays fluid.

## What Changes

- An ordinary wall print is about the size of a Pinned Photo on the map and never wider than 170 CSS pixels; a wider wall gets more columns instead of bigger prints.
- The column minimum becomes fluid with CSS `clamp()`, following the wall's own width, so prints still stretch to fill the row.
- Phones keep three prints across; legendary City Notes still span two columns on wide walls.
- The image `sizes` hint follows the new print size, so browsers do not download larger variants than they show.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `public-visual-design`: adds a largest size for wall prints.

## Impact

- Code: `apps/web/components/public/wall.module.css`, `tile.tsx`, possibly `wall.tsx` (eagerly loaded count). No database, API, worker or dependency change.
- Tests: none; verified by measuring in a browser.
- Other changes: independent of `rename-site-and-add-road-signs` and of `fix-design-review-findings`.

## Open questions

- Settled here: the "special CSS property" of the todo item is read as `clamp()` (inside `minmax()`); the Owner asked for prints about the size of the map's Pinned Photos (108 to 120 px on a desktop). Phones keep three across instead of following the Pinned Photos down to 72 px.
- Left open: none.
