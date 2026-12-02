#!/usr/bin/env bash
# @feature City Note Places (city-note-places)
# @feature City Configuration (city-configuration)
# Refreshes the source downloads of the Athens boundaries in cities/athens/source/:
#
#   dimotikes_koinotites.geojson  City of Athens Districts (Δημοτικές Κοινότητες)
#   synoikies.geojson             City of Athens Quarters (Συνοικίες)
#   geitonies.geojson             City of Athens Neighbourhoods (Γειτονιές)
#                                 all three: gis.cityofathens.gr, CC BY 3.0 GR
#   elstat_dimoi.geojson          Attica Municipalities, ELSTAT 2021
#   elstat_koinotites.geojson     Attica Municipal Communities, ELSTAT 2021
#
# Needs curl, unzip, ogr2ogr (GDAL) and python3. Run it from anywhere, then convert the
# downloads into the files the seed reads (needs Docker):
#
#   cities/athens/fetch-places.sh
#   pnpm --filter @city-notes/core exec tsx ../../cities/athens/convert-places.ts
#
# After refetching because a source changed, set FETCHED to the day you ran it.
set -euo pipefail

FETCHED=2026-12-02
ELSTAT=https://www.statistics.gr/documents/20181/1194366
DIMOI_URL="$ELSTAT/DHMOI_2021.zip/55e3ba79-3475-70b8-5f8a-b912eeee389c"
KOINOTITES_URL="$ELSTAT/DHM_KOIN_2021.zip/6a565d72-25e0-0c48-13f6-be61a0a452b8"
# The City's GeoServer answers over plain HTTP only.
city_layer() {
  echo "http://gis.cityofathens.gr/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=geonode:$1&outputFormat=application/json&srsName=EPSG:4326"
}

out="$(cd "$(dirname "$0")/source" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# curl's own User-Agent: statistics.gr refuses some others.
fetch() { curl -fsSL --retry 3 -m 300 -o "$2" "$1"; }

fetch "$(city_layer synoikia)" "$work/synoikia.json"
fetch "$(city_layer dimotikes_koinotites1)" "$work/dimotikes.json"
fetch "$(city_layer geitonies)" "$work/geitonies.json"
fetch "$DIMOI_URL" "$work/dimoi.zip"
fetch "$KOINOTITES_URL" "$work/koinotites.zip"
# The folder names inside the archives are not UTF-8, so they are flattened away.
mkdir "$work/dimoi" "$work/koinotites"
unzip -q -j "$work/dimoi.zip" -d "$work/dimoi"
unzip -q -j "$work/koinotites.zip" -d "$work/koinotites"

# ELSTAT: Attica is the codes starting 45 to 52; from the Greek Grid (EPSG:2100) to WGS 84.
attica() { # shapefile layer, code column, name columns, output
  ogr2ogr -f GeoJSON "$4" "$1/$2.shp" -t_srs EPSG:4326 -dialect SQLITE \
    -sql "select $3, geometry from $2 where substr($(cut -d, -f1 <<<"$3"), 1, 2) between '45' and '52'"
}
attica "$work/dimoi" Municipalities2021 'CODE, NAME_GR, NAME_ENG' "$work/dimoi.json"
attica "$work/koinotites" LAU2021 'KAL2022, LAU_LABEL3' "$work/koinotites.json"

# One compact layout for all: a header naming the source, one feature per line, sorted,
# 5 decimals (about a metre).
write() { # input, output, source, layer, sort key, kept properties (comma separated)
  python3 -I - "$@" "$FETCHED" <<'PY'
import json, sys

src, dst, source, layer, key, keep, fetched = sys.argv[1:]

def rounded(c):
    return round(c, 5) if isinstance(c, float) else [rounded(x) for x in c] if isinstance(c, list) else c

def compact(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))

features = []
for f in json.load(open(src, encoding="utf-8"))["features"]:
    props = {k: f["properties"][k] for k in keep.split(",")}
    geom = {"type": f["geometry"]["type"], "coordinates": rounded(f["geometry"]["coordinates"])}
    features.append({"type": "Feature", "properties": props, "geometry": geom})
features.sort(key=lambda f: f["properties"][key])
head = {"type": "FeatureCollection", "source": source, "layer": layer, "fetched": fetched}
with open(dst, "w", encoding="utf-8") as o:
    o.write(compact(head)[:-1] + ',"features":[\n')
    o.write(",\n".join(compact(f) for f in features))
    o.write("\n]}\n")
print(f"{dst.rsplit('/', 1)[-1]}: {len(features)} features")
PY
}

ELSTAT_SOURCE='Source: ELSTAT (https://www.statistics.gr), 2021 census boundaries, reused under its reuse policy. Modified: Attica only, reprojected to WGS 84, 5 decimals, columns dropped. ELSTAT bears no responsibility for the modified data.'

CITY_SOURCE='http://gis.cityofathens.gr (Δήμος Αθηναίων), licence CC BY 3.0 GR'

write "$work/synoikia.json" "$out/synoikies.geojson" \
  "$CITY_SOURCE" synoikia qid qid,name,name_en,dk,synoik_the
write "$work/dimotikes.json" "$out/dimotikes_koinotites.geojson" \
  "$CITY_SOURCE" dimotikes_koinotites1 no no,name,name_en,label
write "$work/geitonies.json" "$out/geitonies.geojson" \
  "$CITY_SOURCE" geitonies name_place geitonia,geiton_en,name_place,name_pl_en,synoikia,synoik_en,dk,dk_en,geit_thesm
write "$work/dimoi.json" "$out/elstat_dimoi.geojson" \
  "$ELSTAT_SOURCE" DHMOI_2021 CODE CODE,NAME_GR,NAME_ENG
write "$work/koinotites.json" "$out/elstat_koinotites.geojson" \
  "$ELSTAT_SOURCE" DHM_KOIN_2021 KAL2022 KAL2022,LAU_LABEL3
