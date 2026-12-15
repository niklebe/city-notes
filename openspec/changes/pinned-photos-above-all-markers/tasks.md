# Tasks

## 1. Preparation

- [ ] 1.1 Vendor the Radix Toggle page (`https://www.radix-ui.com/primitives/docs/components/toggle`) into `docs/vendor/radix/primitives-docs-components-toggle.md` with source URL and fetch date, and add it to the Radix line of the CLAUDE.md docs index. Verify: the file exists and the index names Toggle.

## 2. Markers as an unchanged base layer

- [ ] 2.1 In `apps/web/lib/map-style.ts` remove `PINNED_STATE` and `hiddenWhenPinned` and give the point layer constant opacity (design D1). Verify: `grep -rn "PINNED_STATE\|hiddenWhenPinned" apps/web` finds nothing.
- [ ] 2.2 In `apps/web/components/public/city-map.tsx` remove `syncDots`, `hiddenDots`, their effect and the call in `onIdle`, and update the header comment. Verify: on the dev map, a City Note with a Pinned Photo still shows its dot under the pushpin, also after switching the device theme.
- [ ] 2.3 In `apps/web/lib/pinned-photos.ts` drop `MAX_COVERED_DOTS` and its rejection, keeping the fewest-covered anchor preference (design D2). Rename the existing unit test in `pinned-photos.test.ts` to "… none overlapping" (no new test, no extra cases). Verify: `pnpm --filter web exec vitest run lib/pinned-photos.test.ts --maxWorkers=2` passes, and the dense opening view of the dev map shows more photos than before while no photo covers a cluster's count.

## 3. Photos toggle

- [ ] 3.1 Add `map.photosToggle` ("Photos on map" / "Φωτογραφίες στον χάρτη") and extend `map.keyPhoto` with the toggle hint in `apps/web/lib/i18n/messages/en.ts` and `el.ts` (design D5). Verify: `pnpm typecheck` passes (both catalogues have the key).
- [ ] 3.2 Create `apps/web/components/public/map-photos-toggle.tsx`: Radix `Toggle.Root asChild` around `IconButton`, Lucide `Image`/`ImageOff`, `data-keepout`, with `@feature` tags for Map And List Browsing and Public Visual Design. Place it beside the Key in `map.module.css` (design D3). Verify: at 390 px and 1440 px the button sits right of the Key, shows a tooltip, and the accessibility tree reports a pressed/unpressed button with that name.
- [ ] 3.3 Wire the toggle in `city-map.tsx`: `showPhotos` state from `localStorage` (guarded), written back on change; while off `choosePhotos` returns no photos and nothing is measured; turning on resets `photosKey` and calls `triggerRepaint()` (design D4). Verify in the dev app: off hides all photos and the Network panel shows no `/img/` requests while panning and zooming; on brings photos back without a pan; a reload keeps the choice; every dot and cluster stays in both states.

## 4. Docs and closing checks

- [ ] 4.1 Update the Pinned Photo entry in `GLOSSARY.md`: photos are drawn above the markers, the dot stays, and Viewers can turn them off. Add a short "As built" note to this change's design.md if anything differs. Verify: the entry no longer says "in place of their dot".
- [ ] 4.2 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2`, plus `apps/web/e2e/map.spec.ts` with `--workers=2` against a [second stack](docs/development.md#a-second-stack) if one is needed (the map journey is touched). Verify: all pass and the test budget is unchanged.
- [ ] 4.3 Check the `@feature` tags on every touched code file (`city-map.tsx`, `map-photos-toggle.tsx`, `map-style.ts`, `pinned-photos.ts`, its test, `map-key.tsx` if edited, the message catalogues), then run `graphify update .`. Verify: `grep -L "@feature"` over those files prints nothing.
- [ ] 4.4 Decide whether an ADR is needed: none is expected, because this revises a spec rule rather than a lasting architectural decision. Record the outcome in the commit message.

## Workflow follow-up

- `openspec-verify-change pinned-photos-above-all-markers`, then `openspec-archive-change` and commit the archive with the synced specs.
