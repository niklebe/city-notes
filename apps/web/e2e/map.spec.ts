// @feature Map And List Browsing (browse-map-and-list)
// The interactive map with a fixture basemap (no dependency on maptoolkit.org being reachable) and
// stubbed feeds, so clustering, the preview card, attribution and theming are deterministic.
import { expect, test, type Page } from '@playwright/test';

const ATTRIBUTION =
  '<a href="https://www.maptoolkit.com/copyright/">© Maptoolkit</a> <a href="https://www.openstreetmap.org/copyright">© Openstreetmap</a>';
const CENTRE: [number, number] = [23.7317, 37.9792];
const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

type Point = { id: string; lon: number; lat: number; origin?: string };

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

const uuid = (i: number) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;

async function stubMap(page: Page, points: Point[]) {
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
  await page.route('**/api/map*', (route) =>
    route.fulfill({ json: { type: 'FeatureCollection', features: points.map(feature) } }),
  );
  await page.route('**/api/notes/*', (route) => {
    const id = route.request().url().split('/').pop()!.split('?')[0]!;
    return route.fulfill({
      json: {
        id,
        category: 'pothole',
        origin: 'neglect',
        captionEn: `Caption for ${id}`,
        captionEl: 'Λεζάντα',
        jokeEn: 'Joke',
        jokeEl: 'Αστείο',
      },
    });
  });
  return errors;
}

async function openMap(page: Page) {
  await page.goto('/en');
  await page.getByRole('radio', { name: 'Map' }).click();
  const map = page.getByTestId('city-map');
  await expect(map).toHaveAttribute('data-ready', 'true', { timeout: 15_000 });
  return map;
}

test('a cluster of 12 City Notes splits into smaller clusters and markers on zoom', async ({
  page,
}) => {
  // 12 points within about 150 m: one cluster at the default zoom.
  const pts = Array.from({ length: 12 }, (_, i) => ({
    id: uuid(i + 1),
    lon: CENTRE[0] + ((i % 4) - 1.5) * 0.0004,
    lat: CENTRE[1] + (Math.floor(i / 4) - 1) * 0.0004,
  }));
  await stubMap(page, pts);
  const map = await openMap(page);
  await expect(map).toHaveAttribute('data-biggest-cluster', /,12$/);
  const [x, y] = (await map.getAttribute('data-biggest-cluster'))!.split(',').map(Number) as [
    number,
    number,
  ];
  const zoomBefore = Number(await map.getAttribute('data-zoom'));

  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + x, box.y + y);

  await expect
    .poll(async () => Number(await map.getAttribute('data-zoom')))
    .toBeGreaterThan(zoomBefore);
  await expect
    .poll(async () => {
      const points = Number(await map.getAttribute('data-points'));
      const biggest = (await map.getAttribute('data-biggest-cluster'))?.split(',')[2];
      return points > 0 || (biggest !== undefined && Number(biggest) < 12);
    })
    .toBe(true);
});

test('a marker opens its preview card with a link to the City Note', async ({ page }) => {
  const id = uuid(99);
  await stubMap(page, [{ id, lon: CENTRE[0], lat: CENTRE[1] }]);
  const map = await openMap(page);
  await expect(map).toHaveAttribute('data-points', '1');
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const card = page.getByTestId('map-card');
  await expect(card).toBeVisible();
  await expect(card).toContainText(`Caption for ${id}`);
  await expect(card.getByRole('link', { name: 'Open City Note' })).toHaveAttribute(
    'href',
    `/en/notes/${id}`,
  );
  await expect(card.locator('img')).toHaveAttribute('src', `/img/${id}/320.webp`);
});

test('attribution and the Maptoolkit logo stay visible', async ({ page }) => {
  await stubMap(page, []);
  const map = await openMap(page);
  const attrib = map.locator('.maplibregl-ctrl-attrib');
  await expect(attrib).toBeVisible();
  await expect(attrib).not.toHaveClass(/maplibregl-compact/);
  await expect(attrib.getByRole('link', { name: '© Maptoolkit' })).toBeVisible();
  await expect(attrib.getByRole('link', { name: '© Openstreetmap' })).toBeVisible();
  await expect(map.getByRole('link', { name: 'Maptoolkit' }).locator('img')).toBeVisible();
});

test('"only this area" limits the wall to the visible map area through the URL', async ({
  page,
}) => {
  await stubMap(page, []);
  await openMap(page);
  await page.getByRole('checkbox', { name: 'Only this area' }).check();
  await expect(page).toHaveURL(/[?&]bbox=23\.\d+%2C37\.\d+%2C23\.\d+%2C37\.\d+/);
  const bbox = new URL(page.url()).searchParams.get('bbox')!.split(',').map(Number);
  expect(bbox[0]).toBeLessThan(CENTRE[0]);
  expect(bbox[2]).toBeGreaterThan(CENTRE[0]);
  // Off again: the area filter is dropped.
  await page.getByRole('checkbox', { name: 'Only this area' }).uncheck();
  await expect(page).not.toHaveURL(/bbox=/);
});

test.describe('dark theme', () => {
  test.use({ colorScheme: 'dark' });

  test('the map follows the device theme', async ({ page }) => {
    await stubMap(page, []);
    const map = await openMap(page);
    await expect(map).toHaveAttribute('data-style', /\/dark\.json$/);
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(map).toHaveAttribute('data-style', /\/light\.json$/);
  });
});

test('2,000 City Notes render with clustering and no errors', async ({ page }) => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const origins = ['neglect', 'misuse', 'municipal-made', 'none'];
  const pts = Array.from({ length: 2000 }, (_, i) => ({
    id: uuid(1000 + i),
    lon: 23.7 + rnd() * 0.07,
    lat: 37.95 + rnd() * 0.06,
    origin: origins[i % 4],
  }));
  const errors = await stubMap(page, pts);
  const map = await openMap(page);
  expect(Number(await map.getAttribute('data-clusters'))).toBeGreaterThan(0);
  // Pan around: the map keeps rendering.
  const box = (await map.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 3, { steps: 10 });
  await page.mouse.up();
  await expect(map).toHaveAttribute('data-ready', 'true');
  expect(errors).toEqual([]);
});
