<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/5 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #5 Research: map stack and basemap for Athens visualisations [CLOSED]

## Body

Part of #1

## Question

Which map library (MapLibre GL, Leaflet, deck.gl...) and basemap tile source (hosted vs self-hosted vector tiles, OSM-based, licensing/cost) suit a Next.js PWA with photo markers, clustering, filters and experimental visualisations like heatmaps? Include Athens-relevant data sources (OSM, municipal open data).


## Comment (2026-10-11T11:01:16Z)

## Research findings: map stack and basemap for Athens visualisations

Date researched: 2026-10-11. Primary sources only (library docs, provider terms, OSM Foundation, Greek municipal portal). Claims that I could not confirm are marked **unverified**.

### Recommendation (short)

| Layer | Pick | Why |
|---|---|---|
| Map library | **MapLibre GL JS** via **react-map-gl/maplibre** | WebGL vector rendering, built-in clustering + heatmap + filters + time slider examples, BSD-3, no API key, no vendor lock |
| Advanced viz (later, optional) | **deck.gl** via `MapLibreOverlay` | MIT, GPU HeatmapLayer / HexagonLayer, interleaves with MapLibre; add only when an experiment needs it |
| Basemap v1 | **OpenFreeMap** public style (`liberty` / `positron`) | Free, no key, no request limit, commercial use allowed, MapLibre-native |
| Basemap v2 (if control/custom cartography wanted) | **Protomaps PMTiles** Athens extract on own storage, custom style | Fully self-hosted, one static file, no tile server, own the styling (fits cartographer goal) |
| Do not use | `tile.openstreetmap.org` for production; Mapbox GL (billing + token); MapTiler free tier (non-commercial) | see below |

### 1. Map library

**MapLibre GL JS** (v6.13.x as of this research; v6 ships as ES modules only).
- Licence: BSD-3-Clause. [LICENSE](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt)
- Needs everything the issue asks for, all as first-party examples: [clusters](https://maplibre.org/maplibre-gl-js/docs/examples/create-and-style-clusters/) (`cluster: true`, `clusterRadius` default 50, `clusterMaxZoom`, `point_count`, `getClusterExpansionZoom()`), [heatmap layer](https://maplibre.org/maplibre-gl-js/docs/examples/create-a-heatmap-layer/) (native `heatmap` layer type; the example fades heatmap into a circle layer by zoom), [time slider and layer filters](https://maplibre.org/maplibre-gl-js/docs/examples/), [custom image/HTML markers](https://maplibre.org/maplibre-gl-js/docs/examples/add-custom-icons-with-markers/), [3D buildings](https://maplibre.org/maplibre-gl-js/docs/examples/display-buildings-in-3d/), globe and terrain.
- Photo markers: use HTML markers or HTML clusters for the (small) set of visible photos with thumbnails, and symbol/circle layers for the bulk. HTML markers do not scale to thousands; there is an official [HTML clusters](https://maplibre.org/maplibre-gl-js/docs/examples/display-html-clusters-with-custom-properties/) example for the hybrid pattern. Per-marker scaling limits are **unverified** in the docs I read; a prototype (#9) should test it.
- Docs: https://maplibre.org/maplibre-gl-js/docs/

**React/Next.js integration**
- [react-map-gl](https://visgl.github.io/react-map-gl/docs/get-started): `npm i react-map-gl maplibre-gl`, import `Map` from `react-map-gl/maplibre`, import `maplibre-gl/dist/maplibre-gl.css`. With MapLibre v6 use a namespace import and configure the bundler worker (`setWorkerUrl`) per MapLibre's install guide, so check this against the Next.js bundler at build time. The react-map-gl page has no Next.js/SSR guidance (**unverified** beyond the following).
- MapLibre needs the browser (WebGL). In the App Router, load the map component as a Client Component and use `next/dynamic(..., { ssr: false })` from inside a Client Component; `ssr: false` is rejected in Server Components. [Next.js lazy-loading guide](https://nextjs.org/docs/app/guides/lazy-loading)

**Alternatives considered**
- **Leaflet**: ~42 KB, simple, but no WebGL and no native vector tiles; clustering/heatmap need plugins; 2.0 only in alpha (2.0.0-alpha.1, Aug 2025) on the homepage. Weaker fit for viz experiments. [leafletjs.com](https://leafletjs.com/)
- **deck.gl** alone: great for analytic layers, not a basemap/interaction library; best used as an overlay (below).
- **Mapbox GL JS**: billed per "Map Load for Web"; I could not extract free-tier numbers from the pricing guide page ([docs](https://docs.mapbox.com/mapbox-gl-js/guides/pricing/)); needs a token. No upside over MapLibre here.

**deck.gl (optional experiments layer)**
- MIT, "Copyright Vis.gl contributors". [LICENSE](https://github.com/visgl/deck.gl/blob/master/LICENSE)
- For MapLibre v4.5.1/v5/v6 use `MapLibreOverlay` from `@deck.gl/maplibre`; modes: interleaved (needs WebGL2; layers can sit under labels), overlaid, reverse-controlled; with react-map-gl attach via `useControl`. [Using deck.gl with MapLibre](https://deck.gl/docs/developer-guide/base-maps/using-with-maplibre)
- [HeatmapLayer](https://deck.gl/docs/api-reference/aggregation-layers/heatmap-layer): GPU Gaussian KDE; on iOS Safari it falls back to an 8-bit mode where weights must be integers and accumulated weight per pixel is capped at 255. Also in the same module: HexagonLayer, GridLayer, ContourLayer, ScreenGridLayer.
- Caveat: deck.gl's own demos use CARTO free basemaps, which that page says are non-commercial; do not copy that basemap choice.

Practical split: native MapLibre heatmap + clusters cover v1. Reach for deck.gl only for hex-binning/3D/arcs experiments.

### 2. Basemap tile source

**Not production-grade: OSM Foundation standard tiles.** The [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) is best-effort, donation-funded, no SLA, access can be withdrawn; requires a valid User-Agent and Referer, caching per headers (min 7 days), visible attribution; forbids bulk download/prefetch and "download for offline" features (relevant to the PWA offline question). Raster only. Fine for a dev placeholder, not for the deployed site.

**OpenFreeMap (recommended v1).** [openfreemap.org](https://openfreemap.org/), [quick start](https://openfreemap.org/quick_start/), [repo](https://github.com/hyperknot/openfreemap)
- Public instance: "no limits on the number of map views or requests", no API key, no registration, no cookies; commercial use allowed; attribution required (MapLibre adds it automatically: OpenFreeMap, OpenMapTiles, OpenStreetMap).
- Styles: `https://tiles.openfreemap.org/styles/liberty`, `.../bright`, `.../positron` (also dark, fiord, 3D styles listed).
- Risks: **no SLA**, funded by donations, one tile-gen server + two hosts per the repo; planet rebuilt weekly. MIT-licensed code, so self-hosting is a documented escape hatch (Ubuntu 24.04, Btrfs images, ~300M tiny files, nginx; heavy for one app, so the PMTiles route below is the more realistic fallback).
- For a single-owner hobby site its risk profile is acceptable; the style URL is one config line, so swapping later is cheap.

**Protomaps / PMTiles (recommended if/when custom cartography or zero third-party dependency is wanted).** [docs](https://docs.protomaps.com/)
- Format: one static archive, served with HTTP range requests from any S3-compatible bucket or plain nginx/Caddy; no tile server. [Cloud storage](https://docs.protomaps.com/pmtiles/cloud-storage) (needs CORS for `range`, `if-match`; expose `etag` when cross-origin).
- Data: OSM-based basemap; the daily planet build is ~120 GB (z0-15), so use `pmtiles extract` with a bounding box and `--maxzoom` (each zoom level roughly doubles size) for central Athens only, which should be tiny. [Downloads](https://docs.protomaps.com/basemaps/downloads). The size of an Athens extract is **unverified**; measure it.
- Licence: tool BSD, basemap an ODbL Produced Work, so OSM attribution required. Do not hotlink the daily builds; copy to own storage.
- MapLibre: `npm i pmtiles`, `maplibregl.addProtocol('pmtiles', new Protocol().tile)`, source `url: "pmtiles://https://.../athens.pmtiles"`; in React register once in a root effect and `removeProtocol` on cleanup. [Guide](https://docs.protomaps.com/pmtiles/maplibre)
- Fits the Coolify deployment: file on the same host or object storage (#4), with a PMTiles extract refreshed manually/occasionally.
- Cost: you must also write/choose a style and serve glyphs and sprites (the page did not cover these; **unverified** in what I read), which is real work but is the cartographic playground the owner wants.

**Commercial hosted options (viable, but not needed)**
- **MapTiler Cloud**: Free plan = 100k API requests/mo, 5k sessions/mo; described as "Suitable for testing, PoC, prototyping, personal, or non-commercial use"; MapTiler logo on map; service pauses at quota; Flex $30/mo. [pricing](https://www.maptiler.com/cloud/pricing/). A comedic public hobby site is arguably personal, but the ToS boundary is theirs to judge; I did not verify the full terms.
- **Stadia Maps**: free sign-up, no card; I could not extract the free-tier/non-commercial terms from the docs hub fetched. [docs](https://docs.stadiamaps.com/). **Unverified**, check their pricing page before choosing.
- **Geofabrik** also publishes experimental Shortbread-schema `.mbtiles` for Greece ([page](https://download.geofabrik.de/europe/greece.html)), but it is not a hosted service.

### 3. Athens-relevant data

**OpenStreetMap (primary source for infrastructure context)**
- Licence ODbL; attribution "© OpenStreetMap contributors" and make the licence clear. [copyright](https://www.openstreetmap.org/copyright)
- Greece extract: [Geofabrik](https://download.geofabrik.de/europe/greece.html) `greece-latest.osm.pbf` 325 MB (data to 2026-10-08), also `.shp.zip` 642 MB and `.gpkg.zip` 661 MB; `.poly` and daily-ish update diffs; ODbL. Clip to Athens with osmium/ogr2ogr.
- Useful for viz and for reverse-referencing a photo to a street: roads, `sidewalk=*` tagging on road ways or separate `highway=footway + footway=sidewalk` ways (plus `surface`, `kerb`), so sidewalk coverage and quality can be an overlay or a "this street has no sidewalk" fact. [Key:sidewalk](https://wiki.openstreetmap.org/wiki/Key:sidewalk). Completeness of sidewalk tagging in central Athens is **unverified**; check with a sample query (Overpass/osmium) before designing around it.

**City of Athens open data portal** ([opendata.cityofathens.gr](https://opendata.cityofathens.gr), CKAN + GeoNode)
- [Municipal Districts](https://opendata.cityofathens.gr/en/dataset/municipal-districts-athens) (list) and [Municipal Districts GIS](https://opendata.cityofathens.gr/en/dataset/gis-athens-b847ef70-6446-11ee-82d3-0242ac120004): polygons in GeoJSON/shapefile/GML/CSV plus WMS/WFS.
- [Administrative Boundaries](https://opendata.cityofathens.gr/en/dataset/geonode-map-4f9b635e-644f-11ee-9378-0242ac120004) (dynamic layer).
- [Athens Neighbourhoods](https://opendata.cityofathens.gr/en/dataset/neighbourhoods-athens): boundary polygons (WKT inside JSON), names, district assignment, centre points; CKAN datastore API; publisher Δήμος Αθηναίων. **No licence stated** on the record (only "public" access and EU Directive 2019/1024 reference), frequency "not planned", no modified date. Treat licence as an open question; the data is low-risk (boundaries) but cite it and, if it matters, ask the portal.
- Immediate uses: district/neighbourhood choropleths of complaint density; a "which neighbourhood" field derived by point-in-polygon at ingest.

**National portals**: [data.gov.gr](https://data.gov.gr) and [geodata.gov.gr](https://geodata.gov.gr) surfaced in search; I did not open them, so their content and licences are **unverified**. Candidates to check later: national datasets (e.g. cadastral/road network); likely not needed for v1.

I did not find (and did not verify the absence of) a municipal open dataset of street defects/complaints. Searching was limited to the portal's own listing via a search engine, not its full catalogue.

### 4. Implications for neighbouring tickets

- **PWA/offline (#3)**: if offline map tiles are wanted, OSM's own tiles are prohibited for prefetch; PMTiles/OpenFreeMap vector tiles are the only compliant route. Uploader needs a map mostly for confirming position, so a cached small PMTiles extract is a fit.
- **Architecture/data model (#7)**: store photo location as lon/lat plus derived `neighbourhood`/`district` from the Athens polygons; the map should consume one GeoJSON endpoint (clusterable and heatmap-able directly by MapLibre) for the public site.
- **Hosting (#4)**: PMTiles can sit on the Coolify host behind nginx/Caddy with range-request support or in S3-compatible storage.
- **Prototype (#9)**: should verify HTML-marker photo thumbnails performance with cluster and heatmap on real Athens points and iOS Safari behaviour of any deck.gl HeatmapLayer.

### Open questions / not verified
1. Athens-extract PMTiles size and glyph/sprite hosting steps for a custom style.
2. Stadia Maps and MapTiler exact commercial/non-commercial terms for a free, public, hobby site.
3. Licence of the City of Athens datasets.
4. OSM sidewalk/kerb tagging completeness in central Athens.
5. MapLibre v6 + Next.js bundler worker setup in practice (docs describe Vite-style; confirm for Next.js/Turbopack).


## Comment (2026-10-11T11:19:28Z)

**Resolved.** MapLibre GL JS via react-map-gl/maplibre (client component, `ssr:false`); native clusters, heatmap, filters, time slider for v1; deck.gl via MapLibreOverlay only for later experiments. Basemap v1: OpenFreeMap public styles (no key, commercial OK, no SLA); v2 for custom cartography/offline: Protomaps PMTiles Athens extract on own storage. Not OSM tile servers, Mapbox, or MapTiler free tier. Data: OSM (ODbL) + City of Athens open-data neighbourhood/district polygons (licence unstated) for point-in-polygon `neighbourhood`. Unverified: HTML-marker scaling, sidewalk tagging completeness, PMTiles size. Detail in the findings comment above.

