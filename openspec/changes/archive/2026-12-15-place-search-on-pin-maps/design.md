# Design

## Context

- `PinMap` ([pin-map.tsx](../../../apps/web/components/capture/pin-map.tsx)) is a react-map-gl/MapLibre map with a draggable marker, loaded with `next/dynamic` only when a pin is needed. It is used twice on the capture screen: inside `ManualLocation` for chosen photos (beside the always-visible latitude and longitude fields), and alone in the camera fallback, with a confirm button.
- The style URL (`NEXT_PUBLIC_MAP_STYLE_LIGHT`, maptoolkit.org by default) is read with `serverEnv()` in the page and passed as a prop, so it applies on restart, not at build time.
- The review page `app/(owner)/[lang]/owner/review/[id]/page.tsx` is a server component built from plain forms and Server Actions. It has no map. `PATCH /api/owner/notes/{id}/location` (Owner guard, `moveLocation`, `enqueueGeocode`) already exists and has no caller in the UI.
- Address lookups stay on public Nominatim in the worker (ADR 0016). Its usage policy forbids autocomplete, so it cannot back a search box.
- Photon's public server (see `docs/vendor/photon/`) needs no key, sends `Access-Control-Allow-Origin: *`, supports `bbox`, a `lat`/`lon` bias and `limit`, and accepts `lang` only as `default`, `de`, `en` or `fr` (`el` gets HTTP 400).

## Goals / Non-Goals

**Goals:**
- One place-search component that every pin map uses, with no new dependency.
- Keep requests to the free service light enough to stay within "fair use".
- No city or language named in product code.

**Non-Goals:**
- Search on public pages, or for Viewers.
- Replacing Nominatim for stored addresses, or reverse geocoding the pin while dragging.
- Offline search, caching results, or self-hosting Photon now (the setting allows it later).
- Showing the device Location next to the public one in review.

## Decisions

**1. Photon, called from the Owner's browser.** Photon is the only keyless OpenStreetMap geocoder whose public server allows search-as-you-type. Rejected alternatives:
- Public Nominatim: the policy forbids autocomplete.
- Geoapify, MapTiler, LocationIQ, OpenCage: they need a key and account, and some limit how long results may be stored.
- maptoolkit.org: offers no geocoding.
- A server proxy route: it would let us set a User-Agent and cache answers, but it adds a route, puts all Owner searches behind one server IP (easier to throttle), and gains little for one Owner. Browser calls keep the web server out of the path. The Owner's IP and search text go to komoot, which the ADR records.

**2. Setting `PLACE_SEARCH_URL`.** It is optional in the web env schema, defaults to `https://photon.komoot.io`, and an empty string turns the search off. It is read in the capture and review pages with `serverEnv()` and passed as a prop, like the style URL. Any Photon-compatible `/api` endpoint works, including a self-hosted one.

**3. Language through the language definition.** Language definitions in `cities.config.ts` get an optional `placeSearchLanguage` (set to `'en'` for `en`, unset for `el`). The client sends `lang=<placeSearchLanguage>` for the page's Site Language, or `lang=default` (local names) when it is unset. This keeps "nothing names a language" and makes the public server's language list a configuration fact. The schema accepts any short string, because a self-hosted Photon may support more languages.

**4. Request shape and limits.** `GET {url}/api/?q=…&limit=5&bbox=<city.area.bbox>&lat=…&lon=…&zoom=<map zoom>&lang=…`:
- Search starts at 3 characters, after a 350 ms pause in typing, and each new query aborts the previous request with `AbortController`.
- A request that takes longer than 8 s counts as unavailable.
- The bbox comes from `city.area.bbox`, and the bias from the map's current centre and zoom.
- Text that `splitPair` (from `lib/capture/coordinates.ts`) accepts is handled locally and never sent.
- Results map to `{ label, context, lat, lon }`: `label` is the name, or street plus house number; `context` is the first of locality, district or city that differs from the label.

**5. Component split.**
- `lib/place-search.ts` builds the URL, parses Photon GeoJSON and handles the coordinate pair. It is pure functions plus a `search(query, opts, signal)` fetch.
- `components/capture/place-search.tsx` is the input and suggestion list, using an ARIA combobox (`role="combobox"`, `aria-activedescendant`, arrow keys, Enter, Escape). Radix Primitives has no combobox, and a Popover with a listbox would fight the input for focus. It is styled with the Utopia scale and the existing `ui.field` class, with the © OpenStreetMap credit under the list.
- `PinMap` gets an optional `search` prop (`{ url, lang }`). With it, the map renders `PlaceSearch` above itself. Choosing a result calls `onChange` and `flyTo` at zoom 17. This keeps the search inside the dynamically loaded chunk, so the capture screen's first load does not grow.

**6. Coordinates behind a disclosure.** `ManualLocation` keeps its fields, paste handling and out-of-area warning, but wraps the fields in a native `<details>`/`<summary>` ("Enter coordinates"), closed by default. It needs no Radix and is accessible by default. It opens on its own if the fields already hold an invalid value, so the error is never hidden.

**7. Review location editor.** A client component `location-editor.tsx` in the review route renders `PinMap` (dynamic) with the current public Location and the search, plus a Save Location button that is enabled only once the pin has moved. Save sends `PATCH /api/owner/notes/{id}/location` and then calls `router.refresh()`, so the server-rendered places and the "address pending" state update. It uses the existing route rather than a new Server Action, because the route already holds the guard, validation and queueing. An out-of-area pin gets the same warning as at capture.

## Risks / Trade-offs

- [The public Photon server throttles or changes its terms] → The search degrades to "unavailable" and capture still works. `PLACE_SEARCH_URL` can point at a self-hosted Photon (a Greece-only extract is small) without a code change.
- [The Owner's search text and IP go to komoot] → Only the Owner's typing is sent, never City Note Locations and nothing from Viewers. This is recorded in the ADR and `docs/operations.md`.
- [OSM street names in Greek only, so English searches may miss] → Photon matches transliterated and `name:en` names where they exist. The Owner can search in Greek on the English page too, because the language only affects how results are named.
- [A single result point for a long street] → The pin lands at the street's centre point, and the Owner drags it. The scenarios expect adjustment.
- [A CSP added later would block the request] → There is no CSP today. If one is added, `connect-src` must include the `PLACE_SEARCH_URL` origin (noted in `DEPLOYMENT.md`).

## Migration Plan

No data migration. Deploy as usual. `PLACE_SEARCH_URL` defaults to the public server, so production needs no new secret, and Coolify only needs the variable when you override it. To roll back, set `PLACE_SEARCH_URL=` (empty) to hide the search without redeploying, or revert the commit.
