# Proposal

## Why

On the map today a Pinned Photo stands in for its City Note's dot (the dot is hidden while the photo shows), and a photo may cover at most one other dot. The markers and the photos therefore compete. The full set of City Notes is never visible at once, and in dense views the dot rule often leaves no room for any photo (the "bare views" noted in `2026-12-07-polaroid-photos-on-map`). The Owner wants two separate layers: every marker always drawn as the base layer, and the Pinned Photos as a preview layer above it that the Viewer can turn off.

## What Changes

- Every published City Note in view keeps its marker (dot or cluster circle) at all times. A Pinned Photo no longer hides its City Note's dot; the dot stays under the pushpin. The feature-state hiding (`pinned`) is removed.
- Pinned Photos are a layer drawn above all markers. A photo may cover dots, including dots of City Notes that have no photo. Placements that cover fewer dots are still preferred. The rule "a card covers at most one other dot" is dropped, so dense views show more photos. Photos still never overlap each other, never cover a cluster's count, the map controls, the logo or the attribution, and keep the caps (12 photos, about 15% of the map).
- A small toggle sits next to the Key button and shows or hides the Pinned Photos. It is an icon-only control with a tooltip, like the other icon buttons, and shows its on or off state (`aria-pressed`). It is on by default, and the device remembers the choice across visits. While the photos are off, the map requests no photos.
- The map key's photo line says that the photos can be turned off with that toggle.
- **BREAKING** (behaviour): "The rest keep their dots" becomes "every City Note keeps its dot". The spec scenario "the `mild` one stays a dot" and the dense-view scenario are reworded to match.

Open questions this settles: the "bare views" trade-off recorded in `polaroid-photos-on-map` (D2 "As built") is reduced, because covered dots no longer block a placement. Left open: whether cluster photos should also appear while single markers are in view. The rule "no cluster photo while a single marker is in view" is unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browse-map-and-list`: "Pinned Photos on the map" (dots stay under photos), "The map stays uncrowded" (dots may be covered; clusters, controls and other photos may not), "Pinned Photos keep the map smooth" (no photo requests while off), "The map key" (mentions the toggle); new requirement "Pinned Photos can be turned off".

## Impact

- `apps/web/components/public/city-map.tsx`: drop `syncDots`/`hiddenDots`, add the toggle state and skip photo selection while it is off.
- `apps/web/lib/map-style.ts`: drop `PINNED_STATE` and `hiddenWhenPinned` from the point layer.
- `apps/web/lib/pinned-photos.ts`: remove the `MAX_COVERED_DOTS` limit and keep "fewest covered" as the preference.
- New `apps/web/components/public/map-photos-toggle.tsx`, `map.module.css` for its position beside the Key, and `lib/i18n/messages/{en,el}.ts` for its name and the key's photo line.
- `GLOSSARY.md` (Pinned Photo entry). No API, feed, database or dependency change.
