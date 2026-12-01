// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// The Athens bounding area used to flag (not reject) uploads from elsewhere. Generous around the
// City of Athens municipality; Neighbourhood polygons give the precise answer later (L0).
export const ATHENS_BBOX = { minLon: 23.68, minLat: 37.94, maxLon: 23.8, maxLat: 38.04 } as const;

export function isInAthensArea(lon: number, lat: number): boolean {
  return (
    lon >= ATHENS_BBOX.minLon &&
    lon <= ATHENS_BBOX.maxLon &&
    lat >= ATHENS_BBOX.minLat &&
    lat <= ATHENS_BBOX.maxLat
  );
}
