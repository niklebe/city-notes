# Tasks

## 1. Placement logic

- [ ] 1.1 Add `apps/web/lib/pinned-photos.ts` (cap, ordering with stickiness, id-based angle, three pushpin placements, rotated-box collision, keep-outs, covered-dot rule, cluster mode) per design D2/D3; verify with unit tests in `pinned-photos.test.ts` covering each scenario of "Pinned Photos on the map", "Tilt looks hand-pinned and stays put", "Pinned Photos on clusters" and "The map stays uncrowded"; `pnpm test` passes
- [ ] 1.2 In `lib/map-style.ts` add the `best` cluster property and the feature-state opacity on the point layer; verify with a unit test of the layer and property definitions

## 2. Pinned Photos on the map

- [ ] 2.1 Add the Pinned Photo marker component and styles (frame, pushpin in Origin colour, tilt, shadow, drop-in, hover and focus, reduced motion, container-query size, popup above markers) and the en/el accessible name; verify `pnpm lint`, `pnpm typecheck` and that sizes use only Utopia tokens
- [ ] 2.2 Wire `city-map.tsx` (rank on features, `promoteId`, selection on idle with measured keep-outs and size probe, change-only state updates, hide while zooming, feature state on image load, failed-image handling, theme change, click to preview card, `data-photos`) per design D2–D6; verify in the running stack that the map reaches idle without a repaint loop in both themes
- [ ] 2.3 Extend `e2e/map.spec.ts` (stub `/img/**`): lone marker becomes a photo that opens the card; cluster-only view shows 1–3 photos and tapping the circle still zooms; tapping a cluster photo opens its card; dense view has at most 12 non-overlapping photos clear of attribution and controls; failed image keeps the dot; 2,000 points request at most 12 photos; photos are smaller at phone width; no animation under reduced motion. Verify the whole spec passes
- [ ] 2.4 Check on a phone-width and a desktop-width map with real photos (screenshots, light and dark, pan and zoom); tune the cap and size constants if the map looks crowded or bare, and keep tests and design.md in step

## 3. Decisions and docs

- [ ] 3.1 Add "Pinned Photo" to `GLOSSARY.md`; add the ADR (next free number in `docs/adr/`) for the capped HTML markers as an exception to ADR 0008; update `apps/web/README.md` and `docs/architecture.md` where they describe the map; verify the links resolve

## 4. Integration checks

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test` and `pnpm test:e2e`; verify all pass or report the failures
- [ ] 4.2 Check the `@feature Map And List Browsing (browse-map-and-list)` tag on every touched code file and run `graphify update .`; verify with `grep -rn "@feature" ` on the changed files
