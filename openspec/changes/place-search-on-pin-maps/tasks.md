# Tasks

Work in a worktree: `git worktree add ../city-notes-place-search-on-pin-maps -b place-search-on-pin-maps staging`. Run the app from it as [a second stack](../../../docs/development.md#a-second-stack).

No new tests. The place search is a free, keyless service, and losing it never blocks saving. Capture and review are already covered by `e2e/capture.spec.ts` and the review specs, which these tasks re-run. The suite stays at 95 of 100.

## 1. Configuration

- [ ] 1.1 Add `PLACE_SEARCH_URL` to `webEnvSchema` in `packages/core/src/env.ts` (a URL or the empty string, default `https://photon.komoot.io`), pass it to the `web` service in `compose.yaml`, and add it with a comment to `.env.example`. Verify: `pnpm typecheck`, and `docker compose config` shows the variable on `web`.
- [ ] 1.2 Add optional `placeSearchLanguage` (a short string) to the language definition schema in `packages/core/src/city.ts`, and set `placeSearchLanguage: 'en'` on `en` in `cities.config.ts` (leave `el` unset). Verify: `pnpm --filter @city-notes/core exec vitest run --maxWorkers=2` on the city config tests passes.
- [ ] 1.3 Document both in `docs/development.md` (what the setting does, how to turn it off, that the Owner's search text goes to komoot), `docs/operations.md` (variables table, and a "Place search" note next to Street addresses about switching to a self-hosted Photon), and `DEPLOYMENT.md` (optional variable on the web app; a future CSP needs `connect-src` for its origin). Verify by reading each section through.

## 2. Search client

- [ ] 2.1 Create `apps/web/lib/place-search.ts`. It builds the request URL (`q`, `limit=5`, `bbox` from `city.area.bbox`, `lat`/`lon`/`zoom` bias, `lang` from the Site Language's `placeSearchLanguage` or `default`), maps Photon GeoJSON to `{ label, context, lat, lon }`, and has a `search(query, opts, signal)` with an 8 s timeout. It reuses `splitPair` from `lib/capture/coordinates.ts` to recognise a coordinate pair locally. Verify with `curl` against the URL it builds for "Ερμού" (el) and "Ermou" (en): only Attica results, Greek and Latin names respectively.

## 3. Place search on the pin map

- [ ] 3.1 Create `apps/web/components/capture/place-search.tsx`: an accessible combobox input with suggestions. It searches from 3 characters, after a 350 ms pause, and aborts the previous request. A coordinate pair moves the pin without a request. It shows states for no results and unavailable, and an "© OpenStreetMap contributors" credit under the list. Style it with the Utopia scale and `ui.field`. Verify in the browser's Network tab: typing "Πατησίων" quickly sends one request, and pasting "37.9838, 23.7275" sends none.
- [ ] 3.2 Give `PinMap` an optional `search: { url, lang }` prop that renders `PlaceSearch` above the map. Choosing a result sets the pin and flies to it at zoom 17, and dragging still works afterwards. Verify on `/el/owner/capture` and `/en/owner/capture` with a chosen photo.
- [ ] 3.3 Add the Owner messages in both packs (`lib/i18n/owner.ts` and the message files): search label and placeholder, no results, unavailable, credit, Enter coordinates, Save Location, location saved. Verify: `pnpm test --maxWorkers=2` on `lib/i18n/packs.test.ts` passes, since every pack must be complete.

## 4. Capture screen

- [ ] 4.1 Read `PLACE_SEARCH_URL` in `app/(owner)/[lang]/owner/capture/page.tsx` and pass it, with the page's `lang`, through `CaptureScreen` to both pin maps (chosen photo and camera fallback). When the setting is empty, no search box appears. Verify with the setting on and empty.
- [ ] 4.2 In `ManualLocation`, put the latitude and longitude fields in a `<details>` "Enter coordinates" disclosure, closed by default and opened automatically while a field holds an invalid value. Keep the paste handling, the validation and the out-of-area warning. Verify that a chosen photo can be saved by search alone and by typed coordinates, and that `components/capture/capture-screen.test.tsx` still passes (update its selectors only if the disclosure hides a field it uses).
- [ ] 4.3 Camera fallback: with DevTools Sensors set to "Location unavailable", search for a street, choose it, and check that the pin moves there and Save waits for the confirm button. Verify by observation, then run `e2e/capture.spec.ts` and `e2e/outbox.spec.ts` (with `--workers=2`).

## 5. Review location editor

- [ ] 5.1 Create `app/(owner)/[lang]/owner/review/[id]/location-editor.tsx` (client). It shows the dynamically loaded `PinMap` with the City Note's current public Location and the search, an out-of-area warning, and a Save Location button enabled only after the pin moves. Save sends `PATCH /api/owner/notes/{id}/location`, then calls `router.refresh()`, and errors are shown inline. Add it to the review page with `PLACE_SEARCH_URL` and the style URL from `serverEnv()`. Verify: moving a City Note by search and saving changes its places at once and its address after the lookup, and leaving without saving changes nothing.
- [ ] 5.2 Run the review e2e spec(s) and the location route integration file, if one exists, with `--workers=2`/`--maxWorkers=2`. Verify they pass.

## 6. Decisions, terms and checks

- [ ] 6.1 Write `docs/adr/0028-place-search-from-public-photon-in-the-browser.md`, one paragraph: Photon called from the Owner's browser behind `PLACE_SEARCH_URL`. It rejected public Nominatim (no autocomplete), keyed services (Geoapify, MapTiler, LocationIQ, OpenCage), maptoolkit (no geocoding) and a server proxy. The cost: a best-effort free service, and the Owner's search text and IP sent to komoot. Link it from ADR 0016. Verify the file is in the docs index of `README.md`, if ADRs are listed there.
- [ ] 6.2 Add **Place Search** to `GLOSSARY.md` under "Place and time" (finding a point by name on the Owner's pin maps; never stored; _Avoid_: geocoding, autocomplete, address lookup). Verify that no artifact uses an avoided synonym.
- [ ] 6.3 Check the `@feature` tags on every touched file. New and changed pin-map files carry `@feature Place Search (place-search)` plus their existing tags, and the review editor also carries `City Note Capture (city-note-capture)`. Verify with `grep -rn "@feature Place Search" apps/web`.
- [ ] 6.4 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2` (the budget check included, still 95 of 100), then `graphify update .`. Verify that all pass.

## Workflow follow-up

- Merge the worktree branch into `staging`, remove the worktree and the second stack (`down -v`).
- `openspec-verify-change`, then `openspec-archive-change` and commit the archive with the synced `place-search` and `city-note-capture` specs.
