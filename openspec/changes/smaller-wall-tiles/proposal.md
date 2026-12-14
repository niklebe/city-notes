# Proposal: smaller, fluid wall prints

## Why

On a tablet or a desktop the wall shows three very large prints across: the minimum column is about 2.5 × `--space-3xl` (270 to 300 px), so a print grows to that size or more before a fourth column appears. The Owner wants smaller tiles and a grid that stays fluid.

## What Changes

- An ordinary wall print is never wider than 220 CSS pixels; a wider wall gets more columns instead of bigger prints.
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

- Settled here: the "special CSS property" of the todo item is read as `clamp()` (inside `minmax()`); 220 px is chosen as the largest ordinary print.
- Left open: none.
