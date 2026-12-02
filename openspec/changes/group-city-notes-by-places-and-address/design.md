# Design

## Context

See proposal.md. Today `seedPlaces` (`packages/core/src/places-seed.ts`) loads 7 City of Athens Districts and merges 144 neighbourhood features by English name into 142 rows. `recomputePlace` (`location.ts`) assigns them in `ingest` and after a pin move. The `city_note_search_refresh` trigger (migration 0004) indexes Captions, Jokes, Category, Neighbourhood and Remark. `ATHENS_BBOX` (`geo.ts`) drives the out-of-area flag and the phone warning. One BullMQ queue, `analysis`, runs the staged jobs and the 5-minute `sweep` (ADR 0003).

Data checked on 2026-12-02:
- The City's GeoServer (`gis.cityofathens.gr/geoserver/wfs`) publishes `geonode:synoikia`: 53 polygons, 38 with `synoik_the=1` (the 38 athenshoods shows) and 15 other areas. Every one of the 144 neighbourhood polygons lies at least 99% inside one of them.
- Neighbourhood `ΚΑΜΠΑ` carries the attribute `synoikia = ΑΝΩ ΠΕΤΡΑΛΩΝΑ` but lies entirely inside the `ΚΑΤΩ ΠΕΤΡΑΛΩΝΑ` polygon; athenshoods follows the geometry.
- Two features named `ΠΛΑΤΕΙΑ ΑΤΤΙΚΗΣ` are different neighbourhoods (4th and 6th District).
- ELSTAT 2021 boundaries (`statistics.gr/digital-cartographical-data`, `DHMOI_2021.zip` and `DHM_KOIN_2021.zip`, EPSG:2100) give 66 municipalities and 152 community polygons for Attica (codes `45`–`52`). 35 of the 152 are `ΨΕΥΔΟΔΗΜΟΤΙΚΗ ΚΟΙΝΟΤΗΤΑ` placeholders, City of Athens among them. ELSTAT states the boundaries are for census purposes.
- OpenStreetMap has about 400 suburb, quarter and neighbourhood places in Attica, all but about 45 as points.
- Nominatim reverse answers in Greek and English, but the road often stays Greek in the English answer.

## Goals / Non-Goals

**Goals:** consistent place levels from official data wherever it exists; an address on every City Note without coupling Analysis to an outside geocoder; stay well inside the provider's policy.

**Non-Goals:** drawing borders on the map or a drill-down place explorer; forward geocoding or address autocomplete; invented areas outside the City of Athens; giving the address to Triage or Judgement; changing the Analysis prompts, the map's opening view or the capture pin's default; hand-editing addresses.

## Decisions

### D1. Four tables, one assignment function
New `municipality` and `quarter` tables beside `district` and `neighbourhood`. `district.municipality_id`, `quarter.{district_id, municipality_id, official}`, `neighbourhood.{quarter_id, municipality_id}`, and `city_note.{municipality_id, quarter_id}`. `quarter.geom` and `neighbourhood.geom` become nullable for geocoder-named areas (D4).

`recomputePlace` stays the only writer of a City Note's places:
1. District: City of Athens district containing the point, else ELSTAT community. Municipality: Athens if a City district matched, else the ELSTAT municipality containing the point. If neither contains it, the nearest municipality within 100 m (`ST_DWithin` on geography), and that municipality's nearest district within 100 m.
2. Neighbourhood: smallest official polygon containing the point. Quarter: that neighbourhood's quarter, else the quarter polygon containing the point.
3. Outside the City of Athens municipality only: Quarter and Neighbourhood from the stored geocoder names.
4. `out_of_area` = no municipality.

It is idempotent and derives everything from the Location plus stored columns, so `ingest`, the geocode job, pin moves and the seed can all call it in any order.

Alternative: independent point-in-polygon per level. Rejected: border slivers would give hierarchies that contradict each other.

### D2. Terms
**Municipality** and **Quarter** are new glossary terms. **District** now means a Municipal Community anywhere in Attica. "quarter" leaves Neighbourhood's avoid list. "Synoikia" as the English term was rejected as unreadable for English Viewers.

### D3. Seed data
Committed GeoJSON under `packages/core/seed/athens/` (directory name kept, since the images set `SEED_DIR` to it): the two existing City files, `synoikies.geojson`, `elstat_dimoi.geojson`, `elstat_koinotites.geojson` (Attica only, EPSG:4326, 5 decimals, about 3.5 MB). A script, `packages/core/scripts/fetch-places.sh`, reproduces them with `curl` and `ogr2ogr`.
- City of Athens ELSTAT municipality maps to the same row as the City layers; placeholder communities are skipped.
- Municipality names drop the `ΔΗΜΟΣ` / `Municipality of` prefix. ELSTAT communities keep their Greek label; their English name is "<transliterated name> Municipal Community". Slugs: `dk-1`…`dk-7` unchanged, others `dk-<ELSTAT code>`.
- A neighbourhood's quarter is the quarter polygon covering the largest share of it (so Καμπά follows geometry).
- Neighbourhoods merge by (name, quarter), not by name. Where a name occurs in two quarters, the one whose quarter shares its name keeps the plain slug; the other gets `<slug>-<quarter-slug>`.
- After upserting, the seed runs `recomputePlace` over all City Notes, so existing rows follow new boundaries.

Alternatives: OpenStreetMap admin boundaries (community coverage in Attica is incomplete); fetching from the servers at deploy time (a deploy would depend on two public GIS servers).

### D4. Geocoder-named areas are ordinary rows
Outside the City of Athens, `recomputePlace` upserts a `quarter` / `neighbourhood` row with `source = 'openstreetmap'`, no geometry, keyed by slug `<municipality-slug>-<transliterated-name>`. Filters, search and joins then need no special case. Field mapping from the answer: Neighbourhood ← `neighbourhood`; Quarter ← `quarter`, else `suburb`.

Alternatives: free-text columns on `city_note` (a second filter and search path); nearest-node Voronoi areas (invented borders; the Owner chose geocoder names).

### D5. Public Nominatim behind a small adapter
`createGeocoder({ baseUrl, userAgent })` in `packages/core` calls `/reverse?format=jsonv2&zoom=18&layer=address&addressdetails=1` once with `accept-language=el` and once with `en`, at least 1.1 s apart, and returns a typed result. Street ← `road`, else `pedestrian`, else `square`. The Latin street and area names are the English answer when it has no Greek letters, else an ELOT 743 style transliteration of the Greek. The house number is kept only when the answer's point is within 40 m; no distance test applies to streets, whose point may be far along the way. `{"error": "Unable to geocode"}` is a completed lookup with no address. Any other non-200 or malformed body throws. Tests use recorded answers and a fake; nothing automated calls the public service.

Config (worker): `GEOCODER_URL` (default `https://nominatim.openstreetmap.org`), `GEOCODER_USER_AGENT` (default `rediculous-athens/1.0`; no personal contact details).

Alternatives: LocationIQ free (results may be kept only 48 hours); OpenCage (permanent storage, but the free tier is for testing; paid); self-hosted Nominatim (much more disk and RAM on the one server). OSMF's geocoding guideline allows storing individual results with attribution.

### D6. A separate `geocode` queue, outside Analysis Status
A second BullMQ queue in the same worker, concurrency 1, `limiter: { max: 1, duration: 2500 }` (global across workers, so a rolling deploy cannot double the rate). Job id `{noteId}_geocode_{lon5}_{lat5}`, 3 attempts with exponential backoff from 60 s, removed on completion and on failure: Postgres is the truth. On HTTP 429 the worker calls `rateLimit` for 15 minutes.

The job sets `geocode_attempted_at`, looks up the current Location, writes the result only `WHERE location` still equals the point it asked about, calls `recomputePlace`, and revalidates the public cache tags. The upload and location routes enqueue it; the existing `sweep` also enqueues, at most 20 per run, City Notes with `geocoded_at IS NULL` and no attempt in the last 6 hours.

ADR 0003 holds: Status is untouched. Alternatives: a fifth Analysis stage (a geocoder outage would stall or fail publishing, and the limiter would throttle model calls); calling inline in the upload request (slow, and no retry).

### D7. Storage and search
`city_note` gains `address_road_el`, `address_road_en`, `address_house_number`, `address_postcode`, `geocoded_at`, `geocoded_location`, `geocode_attempted_at` and `geocode_result jsonb` (area names plus raw answers, private). `moveLocation` clears all of them in the same update. A new migration replaces the trigger function: all four place names and the address join `search_doc` (weight B) and `search_text` (ADR 0011), and recreates `public_city_note` with the address and the slug and names of each level; raw answers stay out of the view.

### D8. Browsing
URL parameters `muni`, `district`, `quarter`, `nbhd`, OR-ed together as one "place" condition. The filter dialog uses native multi-selects with `optgroup` for parents, as the Neighbourhood list does today, laid out with the Utopia scales (ADR 0010). The map feed is unchanged. `ATHENS_BBOX` becomes `ATTICA_BBOX` (about 22.85–24.15 E, 35.8–38.35 N), used for the phone warning and the provisional flag at upload; `recomputePlace` gives the exact answer. Site copy that says "Outside Athens" says "Outside Attica".

## Risks / Trade-offs

- [Public Nominatim is best-effort and may block or change terms] → configurable URL, 6-hour retry, publishing never waits.
- [The attached house number can be wrong with a 50 m GPS fix] → 40 m rule; moving the pin corrects it.
- [Latin spellings from transliteration differ from common ones] → trigram matching tolerates small differences; Greek search is exact.
- [ELSTAT borders are drawn at about 1:50 000] → City of Athens data wins inside the city; near other borders a City Note can land next door.
- [ELSTAT reuse terms not yet confirmed] → first task; fallback is the CC BY 4.0 community layer on data.gov.gr, which needs its own check of codes and names.
- [Quarter and Neighbourhood outside the city are uneven] → accepted by the Owner; empty is shown as the next level up.
- [`run-dev-stack-with-compose` adds a test that keeps compose, `.env.example` and env schemas in step] → add the new variables in all three.

## Migration Plan

1. Apply after the two open changes; take the next free migration and ADR numbers.
2. Migrate, then seed (both run in the entrypoints): existing City Notes are re-placed, and the sweep looks up their addresses 20 per cycle.
3. Rollback: revert the commits. The added columns and tables are harmless to the old code except the replaced view and trigger, which a reverting migration restores. Nothing is deployed yet.
