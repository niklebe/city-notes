#!/usr/bin/env bash
# @feature City Note Places (city-note-places)
# Reproduces the committed boundary files of packages/core/seed/athens that come from outside the
# two original City of Athens layers:
#
#   synoikies.geojson          City of Athens Quarters (Συνοικίες), gis.cityofathens.gr, CC BY 3.0 GR
#   elstat_dimoi.geojson       Attica Municipalities, ELSTAT 2021
#   elstat_koinotites.geojson  Attica Municipal Communities, ELSTAT 2021
#
# Needs curl, unzip, ogr2ogr (GDAL) and python3. Run it from anywhere:
#
#   packages/core/scripts/fetch-places.sh
#
# After refetching because a source changed, set FETCHED to the day you ran it.
set -euo pipefail

FETCHED=2026-12-02
ELSTAT=https://www.statistics.gr/documents/20181/1194366
DIMOI_URL="$ELSTAT/DHMOI_2021.zip/55e3ba79-3475-70b8-5f8a-b912eeee389c"
KOINOTITES_URL="$ELSTAT/DHM_KOIN_2021.zip/6a565d72-25e0-0c48-13f6-be61a0a452b8"
# The City's GeoServer answers over plain HTTP only.
SYNOIKIES_URL='http://gis.cityofathens.gr/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=geonode:synoikia&outputFormat=application/json&srsName=EPSG:4326'

out="$(cd "$(dirname "$0")/../seed/athens" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# curl's own User-Agent: statistics.gr refuses some others.
fetch() { curl -fsSL --retry 3 -m 300 -o "$2" "$1"; }

fetch "$SYNOIKIES_URL" "$work/synoikia.json"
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

# One compact layout for all three: a header naming the source, one feature per line, sorted,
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

write "$work/synoikia.json" "$out/synoikies.geojson" \
  'http://gis.cityofathens.gr (Δήμος Αθηναίων), licence CC BY 3.0 GR' synoikia qid qid,name,name_en,dk,synoik_the
write "$work/dimoi.json" "$out/elstat_dimoi.geojson" \
  "$ELSTAT_SOURCE" DHMOI_2021 CODE CODE,NAME_GR,NAME_ENG
write "$work/koinotites.json" "$out/elstat_koinotites.geojson" \
  "$ELSTAT_SOURCE" DHM_KOIN_2021 KAL2022 KAL2022,LAU_LABEL3
