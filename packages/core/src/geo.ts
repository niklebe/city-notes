// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// The Attica bounding area used to flag (not reject) uploads from elsewhere and to warn about
// manual coordinates. A rough, early answer: the official boundaries give the exact one
// (`recomputePlace`).
export const ATTICA_BBOX = { minLon: 22.85, minLat: 35.8, maxLon: 24.15, maxLat: 38.35 } as const;

export function isInAtticaArea(lon: number, lat: number): boolean {
  return (
    lon >= ATTICA_BBOX.minLon &&
    lon <= ATTICA_BBOX.maxLon &&
    lat >= ATTICA_BBOX.minLat &&
    lat <= ATTICA_BBOX.maxLat
  );
}
