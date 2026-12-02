# Proposal

## Why

City Notes are placed in two levels (District and Neighbourhood) and only inside the City of Athens, and nobody can find one by its street. The Owner wants City Notes from all of Attica, joined to place levels the way [athenshoods.gr](https://athenshoods.gr/) shows Athens (Δημοτική Κοινότητα, Συνοικία, Γειτονιά), each with a stored, searchable street address.

## What Changes

- A City Note is placed in four levels: **Municipality** (Δήμος, new), **District** (Δημοτική Κοινότητα), **Quarter** (Συνοικία, new) and **Neighbourhood** (Γειτονιά), anywhere in the Attica region.
- Municipality and District come from official polygons for all of Attica (ELSTAT 2021; City of Athens geodata inside the city). 35 municipalities have no subdivision into communities, so their City Notes have no District.
- Inside the City of Athens, Quarter (38 official plus 15 parks and other areas) and Neighbourhood come from the City's official polygons. Outside it no official polygons exist, so both names come from the reverse-geocoding answer when it has them, and stay empty otherwise.
- Every City Note's Location is reverse-geocoded through the public Nominatim service (free, no token). The street, house number and postcode are stored in Greek and Latin script, shown publicly and searchable. A lookup that fails is retried until it succeeds; it never holds back or changes a City Note's Status. Moving the pin looks the address up again.
- Viewers can filter by any of the four levels, and search finds street addresses and place names in Greek or Latin letters.
- "Outside the area" now means outside Attica, not outside central Athens. **BREAKING** (nothing is deployed): the out-of-area flag and warning change meaning.
- Fix: two different neighbourhoods both named Πλατεία Αττικής are currently merged into one, giving some City Notes the wrong District.

## Capabilities

### New Capabilities

- `city-note-places`: which place levels a City Note belongs to, where the names and borders come from, and how its street address is looked up, kept current and credited.

### Modified Capabilities

- `city-note-analysis`: L0 computes the four place levels and judges "outside" against Attica.
- `city-note-capture`: out-of-area warning and flag cover Attica; moving the pin also refreshes places and address.
- `browse-map-and-list`: filters at four levels, address search, place and address on tiles and detail page, map coverage of Attica.

## Impact

- **Data**: new `municipality` and `quarter` tables, new columns on `city_note`, new `public_city_note` columns, search trigger rewrite, new seed files (about 3.5 MB of GeoJSON).
- **Code**: `packages/core` (seed, place assignment, geocoder client, transliteration, queues, browse queries and filters, env), `apps/worker` (second queue), `apps/web` (upload and location routes, filters, detail page, Owner review, copy).
- **External service**: `nominatim.openstreetmap.org` under its [usage policy](https://operations.osmfoundation.org/policies/nominatim/) (at most 1 request per second, identifying User-Agent, OpenStreetMap attribution, no autocomplete or systematic queries, access can be withdrawn). The City Note's coordinates are sent to it. The URL is configurable.
- **Data licences**: City of Athens geodata (CC BY 3.0 GR), ELSTAT boundaries (reuse terms to be confirmed before the files are committed), OpenStreetMap results (ODbL attribution).
- **Order**: `run-dev-stack-with-compose` and `replace-handmade-auth-with-better-auth` are open and also touch env files, compose, upload and location routes. Apply this after them.
- **Open questions**: settles none of the open questions of earlier designs. Leaves open: drawing the place borders on the map as athenshoods does, widening the product copy and Analysis prompts beyond central Athens, letting the Owner correct an address by hand, and moving off the public geocoder if volume grows.
