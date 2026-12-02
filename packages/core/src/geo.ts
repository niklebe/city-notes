// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The City Entry's area flags (not rejects) uploads from elsewhere and drives the warning about
// manual coordinates. A rough, early answer: Municipality boundaries, where a city has them, give
// the exact one (`recomputePlace`). No imports at runtime: client components use this.
import type { City } from './city';

export function isInArea(area: City['area'], lon: number, lat: number): boolean {
  const { minLon, minLat, maxLon, maxLat } = area.bbox;
  return lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
}
