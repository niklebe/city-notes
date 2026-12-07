# Design

## Context

See proposal.md. Today `components/public/city-map.tsx` feeds `/api/map` (points ordered by Ridiculousness, then Captured at) into a clustered GeoJSON source and draws three layers from `lib/map-style.ts`. Clicks go through `interactiveLayerIds`; `onIdle` publishes rendered counts as `data-*` attributes that `e2e/map.spec.ts` reads. ADR 0008 chose layers over DOM markers for performance, ADR 0010 requires Utopia tokens for sizes, and maptoolkit.org requires the attribution and logo to stay visible.

## Goals / Non-Goals

**Goals:** photos on the map with a bounded cost that does not grow with the number of City Notes; placement logic that is pure and unit-testable.

**Non-Goals:** changing the clustering radius, zoom or colours; changing the feed, API or image variants; Pinned Photos on the detail-page mini map or the capture map; Owner curation.

## Decisions

### D1: A capped set of HTML markers over the existing layers
Pinned Photos are `react-map-gl` `Marker`s (`docs/vendor/maplibre/react-map-gl-marker.md`) containing a `<button>`; at most 12 exist. The data stays in the source and layers. CSS then gives the frame, shadow, pushpin, tilt, animation, hover, focus and lazy images directly.
Alternative: a symbol layer with canvas-composed images (`addImage`, `icon-rotate`, built-in collision). It stays within ADR 0008 but means drawing the frame and pin by hand, re-registering images on every style change, and no hover, entrance or keyboard focus. The ADR 0008 objection is to thousands of DOM markers; a new ADR (next free number) records the capped exception.

### D2: Selection is a pure function run when the map is idle
`lib/pinned-photos.ts` takes the candidates with screen positions, the map size, the card size, keep-out rectangles, other features and the previous selection, and returns placements. `city-map.tsx` gathers input in `onIdle` with `queryRenderedFeatures` on the point and cluster layers (view-only, so cost follows the view), de-duplicated by id.
- Order: previously shown ids first (stability), then by `rank`, the index in the feed, which is the wall's default order. `rank` is added to features in the browser; the API is unchanged.
- Cap: `clamp(floor(0.15 * mapArea / cardArea), 1, 12)`; 3 in cluster mode.
- Placements per candidate: the pushpin goes near the top of the card at its centre, top-left or top-right corner, so the card hangs straight or diagonally from the Location. Collision uses the bounding box of the rotated card. A placement is rejected if it leaves the map, or hits a placed photo, a cluster circle or a keep-out rectangle (navigation control, attribution, logo, status, measured from the DOM). Among the rest, take the one covering the fewest other dots; reject if it covers more than one.
- Angle: a hash of the id gives the side and a magnitude of 4–12°. No `Math.random`.
- State is replaced only when the placements differ, so the repaint it causes does not loop through `onIdle`.
- Markers are hidden from `zoomstart` until the next idle, because clusters change under them. During pans they move with the map. Changing the feed drops photos whose id is gone.
Alternative: recompute on every `move` frame. More work per frame and photos that pop in and out while dragging.

### D3: Cluster photos use a `best` cluster property
Cluster mode applies only when the view has zero rendered unclustered points. `CLUSTER_PROPERTIES` gains `best: ['min', ['get', 'rank']]`, so the representative is `feed.features[best]` with no async `getClusterLeaves` call and no stale cluster ids. Clusters are tried largest first. The card sits above the circle, overlapping only its upper rim, leaning left or right; the marker is anchored at the unprojected pushpin position, and the preview popup opens there.

### D4: Hide the dot with feature state, once the photo has loaded
The source sets `promoteId="id"`; the point layer's fill and stroke opacity read `feature-state.pinned`. The state is set from the image's `onLoad`, cleared when the photo leaves, and re-applied after a style (theme) change, writing only when `getFeatureState` differs. A failed image removes the photo, leaves the dot and excludes the id for the session. Transparent circles are still returned by `queryRenderedFeatures`, so candidates and `data-points` are unaffected.
Alternative: filter pinned ids out of the layer. It re-lays out the tiles and removes them from the next candidate query.

### D5: Sizes come from the Utopia scale and the map's width
`.map` becomes an inline-size container and the card width is `clamp(var(--space-2xl), 18cqi, var(--space-3xl))` (about 72–120 px), with a square `object-fit: cover` photo, borders from `--space-*` and a wider bottom edge. The selection reads the card's real size from a hidden probe element, so CSS stays the only source of sizes. The frame stays off-white in both themes. The popup gets a z-index above the markers.

### D6: Events and accessibility
The marker click stops propagation so the map does not also handle it, then calls the existing `openCard`. The button's accessible name is a new message (en/el) with the Category label; the image is decorative. Animations sit under `prefers-reduced-motion: no-preference`. The wrapper gains `data-photos` (count) for tests.

## Risks / Trade-offs

- [DOM markers cost more than layers on iOS] → hard cap of 12, no per-frame React work, transform/opacity animations only.
- [Photos cover a dot, making it hard to tap] → at most one per photo, placements covering none preferred; zooming frees it.
- [Dense views leave no room, so fewer photos than hoped] → acceptable; uncrowded wins. If only unclustered points exist and none fits, no cluster photo is added.
- [`promoteId` on a clustered source behaves unexpectedly] → the end-to-end test checks that clusters still expand and dots still open cards; fallback is `generateId` with an id-to-index map.
- [Up to 12 extra image requests per view] → 320 px variant, immutable and edge-cached (ADR 0007).
- [Overlap tuning (15%, 12, 18cqi) may feel off on real devices] → constants in one module; check on a phone and desktop before closing.

## Migration Plan

Web-only; ships with a normal deploy and rolls back by reverting the commit.

## As built

Where the build differs from, or settles, the decisions above (checked on a phone-width and a wide map, light and dark, with a test photo; no constants needed tuning):

- **Cluster placement (D3).** The card's bottom edge ends `0.5 × radius + 0.08 × card width` above the cluster's centre, and only the circle's middle (`0.5 × radius`, where the count is) must stay clear. The pushpin is at the card's top, so it lies above the circle, not on it; the preview card opens there.
- **Bare views are accepted (D2).** In a view with a few single markers among many clusters and dots (2,000 City Notes at the opening zoom), no card may cover more than one other dot, so often none is shown, and no cluster photo is added while a single marker is in view. The end-to-end test asserts the cap (at most 12 requests), not a minimum.
- **Shared sizes.** `clusterDrawnRadius` in `lib/map-style.ts` builds both the cluster layer's radius expression and the photo placement's obstacles from one table. Dots are treated as 8 px circles.
- **Keep-outs (D2).** Measured from `.maplibregl-ctrl` (zoom control, attribution) and any element marked `data-keepout` (the Maptoolkit logo, the status line), padded by the photo gap.
- **Hiding while moving (D2).** Photos hide from `zoomstart` and come back at the next idle; a pan alone keeps them, moving with the map.
- **Click (D6).** The marker's `onClick` (react-map-gl) stops the original event, so the map does not also zoom into a cluster under the photo.
- **Tests.** MapLibre draws 512 px tiles, so at zoom 13.2 a degree of longitude is about 13,400 px. From 60rem wide the map sits beside the wall, so the wide-screen tests have no Map switch to press.
