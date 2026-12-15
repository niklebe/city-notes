# Proposal

## Why

When the Owner gives a Location by hand, they either type latitude and longitude or scroll and zoom the pin map until they find the street. Both are slow on a phone, and typing coordinates means first looking them up in another app. A place search above the pin map ("Ερμού 10", "Πλατεία Κυψέλης") that jumps the map to the result turns this into one search and one tap. The same picker is missing in review: the Owner can already move a City Note's Location through `PATCH /api/owner/notes/{id}/location`, but no screen calls it.

## What Changes

- A **place search** box above every pin map: the Owner types a street, square or landmark, picks one of a few suggestions, and the map centres on it with the pin placed there. The Owner can then adjust the pin as before. A typed or pasted `lat, lon` pair moves the pin directly and is never sent to the search service.
- The search uses **Photon** (komoot's open-source OpenStreetMap geocoder), called from the Owner's browser. Its public server at `photon.komoot.io` needs no key, allows search-as-you-type within fair use, and sends CORS headers. Results are limited to the City Entry's area and biased towards the current map view. The service address is a setting, so a self-hosted Photon can replace it without a code change. Leaving it empty turns the search off.
- Results are named in the Site Language when the search service supports it (English), and otherwise in the city's local language (Greek). This is set per language definition in `cities.config.ts`, so product code names no language.
- **Chosen photos:** the search box and the pin map become the main way to give a Location. The latitude and longitude fields move behind a closed-by-default "Enter coordinates" disclosure and keep their validation and paste behaviour.
- **Camera fallback** (device fix denied, timed out or worse than 50 m): the same search box appears above the pin map.
- **Review:** a City Note's review page gets a Location section. It has the pin map with the current public Location, the place search, and a Save Location button that calls the existing location route, so the places and the address are recomputed as they already are.
- The pin map keeps the maptoolkit.org basemap from the configurable style URL, as on the public map.
- If the search service fails, is slow or the device is offline, the search box says so, and the map and the coordinate fields still work. Saving never depends on the search.

## Capabilities

### New Capabilities
- `place-search`: finding a point by name for the Owner's pin maps. Which service is used and how it is configured, bounding to the city's area, language of results, request limits (debounce, cancelling, minimum length), coordinate pairs handled locally, behaviour when the service is unavailable, and attribution.

### Modified Capabilities
- `city-note-capture`: "Manual coordinates for chosen photos" changes (search and pin first, coordinate fields behind a disclosure). "Manual pin fallback" gains the search. "Owner can correct Location" gains its review screen (pin map with search and Save Location).

## Impact

- **Web:** `apps/web/components/capture/` (`pin-map.tsx`, `manual-location.tsx`, `capture-screen.tsx`, `capture.module.css`), a new shared place-search component and client in `apps/web/lib/`, the review page `apps/web/app/(owner)/[lang]/owner/review/[id]/`, and the Owner message packs (search label, no results, unavailable, enter coordinates, Save Location).
- **Configuration:** a new `PLACE_SEARCH_URL` (default `https://photon.komoot.io`, empty to turn off) in the web env schema, `compose.yaml` and `.env.example`, plus `DEPLOYMENT.md` and `docs/development.md`. Like the map style URLs, it is read on the server when the page renders and passed to the client, so a change needs a restart, not a rebuild. There is also an optional `placeSearchLanguage` on language definitions in `cities.config.ts`.
- **Core:** none. The location route, `moveLocation` and the address lookup queue are reused unchanged.
- **Privacy and third parties:** the Owner's search text and current map view go from the Owner's browser to komoot's server. Viewers never trigger it. City Note Locations are not sent (the address lookup is unchanged: Nominatim, ADR 0016).
- **Docs:** a new ADR for Photon place search in the browser, a GLOSSARY entry for Place Search, and vendored Photon docs in `docs/vendor/photon/`, indexed in `CLAUDE.md`.
- **Dependencies:** none. A plain `fetch` with `AbortController`, and no geocoder plugin for MapLibre.
- **Open questions settled:** how to give a Location for a chosen photo without typing coordinates, and how the Owner corrects a Location in review (the requirement existed with no screen). **Left open:** whether to self-host Photon if the public server throttles or changes its terms. The setting makes that a configuration change.
