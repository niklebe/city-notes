# Design

## Context

Pinned Photos (`2026-12-07-polaroid-photos-on-map`) are react-map-gl HTML markers rendered by `components/public/city-map.tsx` on top of the MapLibre canvas. Being DOM nodes, they already sit above every GL layer (clusters, counts, dots, the selected mark). Two mechanisms make them stand in for markers:

- **D4 of that change:** once a photo loads, `syncDots` sets feature state `pinned` on its point, and `pointLayer` (`lib/map-style.ts`) reads it through `hiddenWhenPinned` to make the dot transparent. This is re-applied after every theme change.
- **`MAX_COVERED_DOTS = 1`** in `lib/pinned-photos.ts`: an anchor that would cover more than one other dot is rejected. Its "As built" note records the cost: dense views are often bare.

No mockups: the only new visible element is one icon button beside an existing one, in the existing icon-button style (ADR 0029).

## Goals / Non-Goals

**Goals:**
- Markers form one complete base layer that never changes because of photos.
- Photos are an independent overlay that can be turned off, and then cost nothing (no selection, no image requests).
- Simpler code: remove the feature-state sync and its theme-change re-application.

**Non-Goals:**
- Changing clustering, cluster photos, or the rule "no cluster photo while a single marker is in view".
- Changing card size, tilt, caps or the 15% cover share.
- Storing the toggle in the URL (it is a display preference, not a Filter).

## Decisions

### D1: Drop the dot hiding entirely
Remove `PINNED_STATE`, `hiddenWhenPinned`, `syncDots`, `hiddenDots` and the `syncDots` call in `onIdle`. The point layer's opacity becomes constant. `promoteId="id"` stays, because the selected mark and click handling use ids. *Alternative:* keep the dot but dim it under the photo. Rejected because the Owner asked for all pins as an unchanged base layer, and dimming would keep the sync code we want gone.

### D2: Covered dots become a preference, not a limit
In `selectPinnedPhotos` delete `MAX_COVERED_DOTS` and the `covered > MAX_COVERED_DOTS` rejection, and keep counting covered dots to choose the anchor that covers fewest. Cluster obstacles still block (a cluster's count must stay readable), as do keep-out rects, map bounds and other photos. Dot obstacles still have to be gathered for the anchor preference. *Alternative:* ignore dots completely. Rejected because preferring a clear anchor is free and keeps more dots tappable.

### D3: The toggle is a Radix Toggle around `IconButton`
New `components/public/map-photos-toggle.tsx`: `Toggle.Root` from `radix-ui` with `asChild` around `IconButton`. Radix supplies `aria-pressed` and `data-state`, so it follows ADR 0010 (Radix for interactive components) and ADR 0029 (icon-only control with a tooltip). The glyph is Lucide `Image` when on and `ImageOff` when off. The label is fixed ("Photos on map" / "Φωτογραφίες στον χάρτη"), so the pressed state carries on/off for assistive technology. It is placed with CSS next to `.keyButton` (same bottom offset, one 44 px target plus `--space-3xs` to its right) and carries `data-keepout`, so photos never cover it. *Alternative:* a plain `button` with a hand-set `aria-pressed`. That works too, but the Radix Toggle is the project's convention for stateful controls. Its docs are vendored first (task 1.1).

### D4: State lives in `CityMap`, persisted in `localStorage`
`CityMap` holds `showPhotos`, initialised lazily from `localStorage['map-photos'] !== 'off'`. This is safe without a hydration mismatch because `browse-view.tsx` loads the map with `ssr: false`. A `try` guards private-mode storage errors, and a failure falls back to on. When the state changes it is written back. While it is off:
- `choosePhotos` returns early with an empty list, so no candidates are measured and no `<img>` is mounted. This meets the "no photo requested" scenario.
- the rendered photos are cleared and `photosKey` is reset. Turning the toggle back on calls `map.triggerRepaint()`, so the next `idle` (within a frame) runs selection without a pan. `choosePhotos` reads `showPhotos` from the `latest` ref, so `onIdle` is not re-bound.
`data-photos` on the container keeps reporting the shown count (0 when off) for checks.

### D5: Copy
Add `map.photosToggle` in `en.ts` / `el.ts`, and extend `keyPhoto` with "Turn them off with the photo button beside this key." (Greek equivalent). Use the existing GLOSSARY term "Pinned Photo" only in docs. Viewers see "photo".

## Risks / Trade-offs

- [More photos in dense views may hide dots that a Viewer wants to tap] → the toggle turns photos off in one tap, the anchor still prefers clear spots, and zooming spreads the dots.
- [A photo's pushpin sits on its own dot, so the two look doubled] → accepted by the Owner ("some of them the same notes as background pins, it's ok"). The pushpin is drawn above the dot and is larger, so it reads as one marker.
- [Toggling on waits for the next idle] → D4 forces an immediate re-selection, so no pan is needed.

## Migration Plan

Client-only change, shipped with the normal `staging` build. No data or feed change. Rollback is a revert. Old `localStorage` is absent, so everyone starts with photos on.

## Open Questions

- Whether cluster photos should also show while single markers are in view, now that photos no longer compete with dots. This is left for a later change after the Owner has seen the denser result.

## As built

- Built as designed. The Lucide glyph is imported as `ImageIcon` so it does not shadow the DOM `Image`. The off state uses `--color-muted`.
- Measured on the stubbed map (390 and 1440 px): photos off requests no `/img/` while zooming, a reload keeps the choice, and turning photos back on shows them without a pan. Both the Key and the toggle show their tooltip on hover and on focus.
- D2 effect, on the unit-test grid of dots: 40 or 150 dots on a 1000×640 map went from 0 photos to 6, and 150 dots on a 350 px map went from 0 to 2. The "bare views" of `polaroid-photos-on-map` are mostly gone.
