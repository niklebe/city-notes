# Proposal

## Why

The public pages read like a database admin tool, but Viewers are non-technical people who come to look at photos. Screenshots taken on 2026-12-09 show Jokes and labels covering most of each wall photo, a detail page where a very large Joke and a grid of capitalised field labels (two of which overlap) compete with the photo, and saturated orange, red and black accents.

## What Changes

- The photo wall becomes an Instagram-style grid of square, photo-only tiles, three across on phones. `legendary` City Notes keep a 2×2 tile. **BREAKING** for the current spec: tiles no longer show the Joke, Category or place. Desktop shows the Joke on hover or keyboard focus.
- The City Note page leads with the photo; the Joke and Caption are modest text under it, and all other facts are small, muted rows.
- Header, toolbar, footer, feedback board and offline page get a quieter hierarchy, so photos and content come first.
- A calm, pale palette in light and dark replaces the saturated colours, including the Origin colours on the wall and map.
- Type, spacing and the grid keep coming from the Utopia fluid scales (ADR 0010).

## Capabilities

### New Capabilities
- `public-visual-design`: how public pages rank photos against text, and the colour and legibility rules they follow.

### Modified Capabilities
- `browse-map-and-list`: what a wall tile shows, and how the City Note page orders its content.

## Open questions

- Settles: tile content (photo only) and grid shape (square, large `legendary`), both chosen by the Owner.
- Leaves open: new app icons in the new palette; the Owner's draft landing text (`cities/athens/landing-page-copy.md`) is not added.

## Impact

- `apps/web`: `app/globals.css`, public layout and CSS modules, `components/public/*`, `components/feedback/*`, City Note page, offline page, `lib/map-style.ts`, `app/manifest.ts` and theme colours; `lib/i18n` only if a new label is needed.
- Owner pages share the colour tokens, so their colours change too; their layouts do not. The open `owner-dashboard` change is unaffected apart from inheriting the colours.
- No schema, API, dependency, env variable or deploy change.
