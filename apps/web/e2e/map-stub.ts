// @feature Map And List Browsing (browse-map-and-list)
// A fixture basemap and a stubbed map feed, so the map is deterministic and needs no maptoolkit.org.
import type { Page } from '@playwright/test';

const ATTRIBUTION =
  '<a href="https://www.maptoolkit.com/copyright/">© Maptoolkit</a> <a href="https://www.openstreetmap.org/copyright">© Openstreetmap</a>';
export const CENTRE: [number, number] = [23.7317, 37.9792];
const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

export type Point = { id: string; lon: number; lat: number; origin?: string };

const feature = (p: Point) => ({
  type: 'Feature',
  id: p.id,
  geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
  properties: {
    id: p.id,
    origin: p.origin ?? 'neglect',
    category: 'pothole',
    ridiculousness: 'notable',
  },
});

export const uuid = (i: number) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;

/** `missing`: every photo answers 404, as when a City Note's image is gone. */
type StubOptions = { images?: 'ok' | 'missing' };

export async function stubMap(page: Page, points: Point[], opts: StubOptions = {}) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('https://styles.maptoolkit.org/*.json', (route) => {
    const dark = route.request().url().endsWith('dark.json');
    return route.fulfill({
      json: {
        version: 8,
        glyphs: 'https://fonts.maptoolkit.org/{fontstack}/{range}.pbf',
        sources: {
          mtk: {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
            attribution: ATTRIBUTION,
          },
        },
        // MapLibre only credits sources that a layer uses, as the real style's layers use `mtk`.
        layers: [
          {
            id: 'bg',
            type: 'background',
            paint: { 'background-color': dark ? '#202020' : '#eeeeee' },
          },
          { id: 'mtk-points', type: 'circle', source: 'mtk' },
        ],
      },
    });
  });
  await page.route('https://fonts.maptoolkit.org/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/x-protobuf', body: Buffer.alloc(0) }),
  );
  await page.route('https://www.maptoolkit.org/assets/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: PNG_1PX }),
  );
  await page.route('**/img/**', (route) =>
    opts.images === 'missing'
      ? route.fulfill({ status: 404 })
      : route.fulfill({ status: 200, contentType: 'image/png', body: PNG_1PX }),
  );
  await page.route('**/api/map*', (route) =>
    route.fulfill({ json: { type: 'FeatureCollection', features: points.map(feature) } }),
  );
  return errors;
}

/** On a phone the map is a view of its own; from 60rem (960px) wide it sits beside the wall. */
export async function showMap(page: Page) {
  if ((page.viewportSize()?.width ?? 0) >= 960) return;
  await page.getByRole('link', { name: 'Map', exact: true }).click();
}
