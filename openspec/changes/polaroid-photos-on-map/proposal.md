# Proposal

## Why

The map shows City Notes only as coloured dots and cluster circles, so a comedic photo gallery turns into a plain data map the moment a Viewer switches to it. The photos, which carry the joke, should be visible on the map itself.

## What Changes

- Some City Notes shown as single markers get a **Pinned Photo** instead of their dot: a small tilted instant-print card (white border, wider at the bottom) held to the map by a pushpin in the Origin colour at the City Note's Location.
- Which City Notes get one is chosen by the wall's default order (most ridiculous, then most recent), limited so that photos never overlap each other or hide clusters, and never crowd the map. The others keep their dots.
- When the map view has no single markers, a few of the largest clusters get a Pinned Photo of their top City Note, sitting above the circle with the count still readable.
- Photo size and the number of photos follow the size of the map, from a phone to a wide screen.
- Tapping a Pinned Photo opens the same preview card as tapping a marker. Tapping a cluster circle still zooms in.
- Photos drop into place with a short animation and lift on hover, both off under reduced motion.
- Clustering is unchanged: it stays MapLibre GL JS's built-in GeoJSON source clustering (which uses supercluster internally); no clustering library is added.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browse-map-and-list`: new requirements for Pinned Photos on the map (which City Notes get one, on markers and on clusters, density and sizing, interaction, smoothness).

## Impact

- **Code**: `apps/web` only: `components/public/city-map.tsx`, a new Pinned Photo component and placement module, `lib/map-style.ts`, map styles, interface copy (en/el), unit and end-to-end tests.
- **Data and API**: none. The map feed is unchanged; photos use the existing `/img/{id}/320.webp` variant.
- **Dependencies**: none added.
- **Decisions**: ADR 0008 says City Notes are drawn as layers, not DOM markers. This change keeps that for the data and adds a small, capped number of DOM markers for the photos; a new ADR records the exception. `GLOSSARY.md` gains "Pinned Photo".
- **Other open changes**: `group-city-notes-by-places-and-address` also modifies `browse-map-and-list` ("Interactive map" and others). This change only adds requirements, so the two do not collide; either order works.
- **Open questions**: settles none of the open questions of earlier designs. Leaves open: the Owner hand-picking which City Notes get a Pinned Photo, and rotating the selection over time.
