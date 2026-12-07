// @feature Map And List Browsing (browse-map-and-list)
// The interactive map with a fixture basemap (no dependency on maptoolkit.org being reachable) and
// stubbed feeds, so clustering, the preview card, attribution and theming are deterministic.
import { expect, test, type Locator, type Page } from '@playwright/test';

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

/** `missing`: every photo answers 404, as when a City Note's image is gone. */
type StubOptions = { images?: 'ok' | 'missing' };

async function stubMap(page: Page, points: Point[], opts: StubOptions = {}) {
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
  await page.route('**/api/notes/*', (route) => {
    const id = route.request().url().split('/').pop()!.split('?')[0]!;
    return route.fulfill({
      json: {
        id,
        category: 'pothole',
        origin: 'neglect',
        caption: { en: `Caption for ${id}`, el: 'Λεζάντα' },
        joke: { en: 'Joke', el: 'Αστείο' },
      },
    });
  });
  return errors;
}

/** On a phone the map is a view of its own; from 60rem (960px) wide it sits beside the wall. */
async function showMap(page: Page) {
  if ((page.viewportSize()?.width ?? 0) >= 960) return;
  await page.getByRole('radio', { name: 'Map' }).click();
}

async function openMap(page: Page) {
  await page.goto('/en');
  await showMap(page);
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

// ---- Pinned Photos -------------------------------------------------------------------------

type Box = { left: number; top: number; right: number; bottom: number };

const shownPhotos = (page: Page) => page.locator('[data-testid="pinned-photo"][data-shown="true"]');
const boxOf = (l: Locator): Promise<Box> =>
  l.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });
const apart = (a: Box, b: Box) =>
  a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
const inside = (a: Box, b: Box) =>
  a.left >= b.left && a.top >= b.top && a.right <= b.right && a.bottom <= b.bottom;
const allBoxes = async (l: Locator) => {
  const out: Box[] = [];
  for (const one of await l.all()) out.push(await boxOf(one));
  return out;
};
/**
 * Requests for the photos of the given City Notes, to see how many a view asks for. Others (the
 * wall beside the map on a wide screen shows whatever the database holds) are not counted.
 */
const trackPhotoRequests = (page: Page, ids: string[]) => {
  const urls: string[] = [];
  page.on('request', (r) => {
    if (ids.some((id) => r.url().includes(`/img/${id}/`))) urls.push(r.url());
  });
  return urls;
};
const tiltOf = (l: Locator) =>
  l.evaluate((el) => getComputedStyle(el).getPropertyValue('--tilt').trim());

// At the default zoom (13.2) MapLibre draws about 13,400 px per degree of longitude and 17,000
// per degree of latitude, so 0.006 degrees of longitude is about 80 px.
const PX = 0.006;

/** `count` notes within about 100 m of a place: one cluster at the default zoom. */
const clusterAt = (first: number, count: number, lon: number, lat = CENTRE[1]): Point[] =>
  Array.from({ length: count }, (_, i) => ({
    id: uuid(first + i),
    lon: lon + ((i % 3) - 1) * 0.0004,
    lat: lat + (Math.floor(i / 3) - 1) * 0.0004,
  }));

test.describe('Pinned Photos', () => {
  test('a lone marker becomes a photo pinned at its Location that opens the card', async ({
    page,
  }) => {
    const id = uuid(500);
    await stubMap(page, [{ id, lon: CENTRE[0], lat: CENTRE[1] }]);
    const map = await openMap(page);
    const photo = shownPhotos(page);
    await expect(photo).toHaveCount(1);
    await expect(map).toHaveAttribute('data-photos', '1');
    // The dot is still there under the pin: the map counts it.
    await expect(map).toHaveAttribute('data-points', '1');
    await expect(photo).toHaveAttribute('data-note-id', id);
    await expect(photo).toHaveAccessibleName(/Photo of a City Note: .+\. Open its card/);

    // The pushpin (the marker's origin) sits at the middle of the map, where the Location is.
    const [pin, frame] = await Promise.all([
      photo.evaluate((el) => {
        const r = el.closest('.maplibregl-marker')!.getBoundingClientRect();
        return { x: r.left, y: r.top };
      }),
      map.boundingBox(),
    ]);
    expect(Math.abs(pin.x - (frame!.x + frame!.width / 2))).toBeLessThan(3);
    expect(Math.abs(pin.y - (frame!.y + frame!.height / 2))).toBeLessThan(3);

    await photo.click();
    const card = page.getByTestId('map-card');
    await expect(card).toBeVisible();
    await expect(card).toContainText(`Caption for ${id}`);
    await expect(card.getByRole('link', { name: 'Open City Note' })).toHaveAttribute(
      'href',
      `/en/notes/${id}`,
    );
  });

  test('a photo keeps its tilt across reloads, between 4 and 12 degrees', async ({ page }) => {
    await stubMap(page, [{ id: uuid(501), lon: CENTRE[0], lat: CENTRE[1] }]);
    await openMap(page);
    const first = await tiltOf(shownPhotos(page));
    expect(Math.abs(parseFloat(first))).toBeGreaterThanOrEqual(4);
    expect(Math.abs(parseFloat(first))).toBeLessThanOrEqual(12);
    await page.reload();
    await showMap(page);
    await expect(shownPhotos(page)).toHaveCount(1);
    expect(await tiltOf(shownPhotos(page))).toBe(first);
  });

  test('a photo that still fits after a small pan stays', async ({ page }) => {
    await stubMap(page, [{ id: uuid(502), lon: CENTRE[0], lat: CENTRE[1] }]);
    const map = await openMap(page);
    await expect(shownPhotos(page)).toHaveCount(1);
    const box = (await map.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 60);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 15, box.y + box.height / 2 + 75, { steps: 5 });
    await page.mouse.up();
    await expect(map).toHaveAttribute('data-ready', 'true');
    await expect(shownPhotos(page)).toHaveAttribute('data-note-id', uuid(502));
  });

  test('with only clusters in view, one to three of them carry a photo; tapping the circle still zooms', async ({
    page,
  }) => {
    const pts = [
      ...clusterAt(600, 9, CENTRE[0] - PX),
      ...clusterAt(620, 8, CENTRE[0]),
      ...clusterAt(640, 7, CENTRE[0] + PX),
    ];
    await stubMap(page, pts);
    const map = await openMap(page);
    await expect(map).toHaveAttribute('data-points', '0');
    await expect(map).toHaveAttribute('data-clusters', '3');
    const photos = shownPhotos(page);
    await expect.poll(() => photos.count()).toBeGreaterThanOrEqual(1);
    expect(await photos.count()).toBeLessThanOrEqual(3);
    const boxes = await allBoxes(photos);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));

    // The biggest cluster's circle (and so its count) is not covered by any photo.
    const [x, y] = (await map.getAttribute('data-biggest-cluster'))!.split(',').map(Number) as [
      number,
      number,
    ];
    const frame = (await map.boundingBox())!;
    const centre = { x: frame.x + x, y: frame.y + y };
    for (const b of boxes)
      expect(
        centre.x < b.left || centre.x > b.right || centre.y < b.top || centre.y > b.bottom,
      ).toBe(true);

    const zoomBefore = Number(await map.getAttribute('data-zoom'));
    await page.mouse.click(centre.x, centre.y);
    await expect
      .poll(async () => Number(await map.getAttribute('data-zoom')))
      .toBeGreaterThan(zoomBefore);
    await expect(page.getByTestId('map-card')).toHaveCount(0);
  });

  test('tapping the photo above a cluster opens the card of the pictured City Note', async ({
    page,
  }) => {
    const pts = clusterAt(700, 9, CENTRE[0]);
    await stubMap(page, pts);
    const map = await openMap(page);
    await expect(map).toHaveAttribute('data-points', '0');
    const photo = shownPhotos(page);
    await expect(photo).toHaveCount(1);
    // The cluster's first City Note in the feed is the one pictured.
    await expect(photo).toHaveAttribute('data-note-id', pts[0]!.id);
    const zoomBefore = await map.getAttribute('data-zoom');
    await photo.click();
    const card = page.getByTestId('map-card');
    await expect(card).toContainText(`Caption for ${pts[0]!.id}`);
    await expect(card.getByRole('link', { name: 'Open City Note' })).toBeVisible();
    // The map did not also zoom into the cluster beneath.
    await expect(map).toHaveAttribute('data-zoom', zoomBefore!);
  });

  test('no cluster carries a photo while a single marker is in view', async ({ page }) => {
    const lone = uuid(800);
    await stubMap(page, [
      ...clusterAt(750, 9, CENTRE[0] - PX),
      { id: lone, lon: CENTRE[0] + PX, lat: CENTRE[1] },
    ]);
    const map = await openMap(page);
    await expect(map).toHaveAttribute('data-points', '1');
    await expect(map).toHaveAttribute('data-clusters', '1');
    await expect(shownPhotos(page)).toHaveCount(1);
    await expect(shownPhotos(page)).toHaveAttribute('data-note-id', lone);
  });

  test('a photo that cannot load leaves the dot and no empty frame', async ({ page }) => {
    const urls = trackPhotoRequests(page, [uuid(900)]);
    await stubMap(page, [{ id: uuid(900), lon: CENTRE[0], lat: CENTRE[1] }], {
      images: 'missing',
    });
    const map = await openMap(page);
    await expect.poll(() => urls.length).toBeGreaterThan(0);
    await expect(page.getByTestId('pinned-photo')).toHaveCount(0);
    await expect(map).toHaveAttribute('data-photos', '0');
    await expect(map).toHaveAttribute('data-points', '1');
    // The dot still opens the card.
    const box = (await map.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.getByTestId('map-card')).toBeVisible();
    // And it is not asked for again.
    const requested = urls.length;
    await page.waitForTimeout(800);
    expect(urls.length).toBe(requested);
  });

  test('a theme change keeps the photo and the map at rest', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await stubMap(page, [{ id: uuid(910), lon: CENTRE[0], lat: CENTRE[1] }]);
    const map = await openMap(page);
    await expect(shownPhotos(page)).toHaveCount(1);
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(map).toHaveAttribute('data-style', /\/light\.json$/);
    await expect(map).toHaveAttribute('data-ready', 'true');
    await expect(shownPhotos(page)).toHaveCount(1);
    await expect(map).toHaveAttribute('data-photos', '1');
  });

  test.describe('on a wide screen', () => {
    test.use({ viewport: { width: 1100, height: 800 } });

    test('40 markers in view show at most 12 photos, none overlapping or covering controls', async ({
      page,
    }) => {
      const pts: Point[] = Array.from({ length: 40 }, (_, i) => ({
        id: uuid(1100 + i),
        lon: CENTRE[0] + ((i % 8) - 3.5) * 0.0045,
        lat: CENTRE[1] + (Math.floor(i / 8) - 2) * 0.0036,
      }));
      await stubMap(page, pts);
      const map = await openMap(page);
      // Most of the 40 fit in the map beside the wall: a crowd of unclustered markers.
      await expect
        .poll(async () => Number(await map.getAttribute('data-points')))
        .toBeGreaterThanOrEqual(20);
      await expect.poll(() => shownPhotos(page).count()).toBeGreaterThan(0);
      const photos = shownPhotos(page);
      expect(await photos.count()).toBeLessThanOrEqual(12);

      const boxes = await allBoxes(photos);
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
      const frame = (await map.boundingBox())!;
      const mapBox = {
        left: frame.x,
        top: frame.y,
        right: frame.x + frame.width,
        bottom: frame.y + frame.height,
      };
      for (const b of boxes) expect(inside(b, mapBox)).toBe(true);
      // Together at most about 15% of the map (the card areas, before tilt).
      const cardArea = await photos.evaluateAll((els) =>
        els.reduce(
          (sum, el) => sum + (el as HTMLElement).offsetWidth * (el as HTMLElement).offsetHeight,
          0,
        ),
      );
      expect(cardArea / (frame.width * frame.height)).toBeLessThanOrEqual(0.15);
      const keepOut = await allBoxes(map.locator('.maplibregl-ctrl, [data-keepout]'));
      for (const b of boxes) for (const k of keepOut) expect(apart(b, k)).toBe(true);
    });

    test('2,000 City Notes ask for at most 12 photos and settle', async ({ page }) => {
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const pts = Array.from({ length: 2000 }, (_, i) => ({
        id: uuid(3000 + i),
        lon: 23.7 + rnd() * 0.07,
        lat: 37.95 + rnd() * 0.06,
      }));
      const urls = trackPhotoRequests(
        page,
        pts.map((p) => p.id),
      );
      const errors = await stubMap(page, pts);
      const map = await openMap(page);
      // Mostly clusters with a few markers among other dots: few or no photos, never more than 12.
      await page.waitForTimeout(1500);
      expect(new Set(urls).size, urls.join('\n')).toBeLessThanOrEqual(12);
      // No repaint loop: nothing more is asked for once at rest.
      const settled = urls.length;
      await page.waitForTimeout(1000);
      expect(urls.length).toBe(settled);
      await expect(map).toHaveAttribute('data-ready', 'true');
      expect(errors).toEqual([]);
    });
  });

  test('photos are smaller on a phone than on a wide screen', async ({ page }) => {
    const width = async () => {
      await stubMap(page, [{ id: uuid(1300), lon: CENTRE[0], lat: CENTRE[1] }]);
      await openMap(page);
      await expect(shownPhotos(page)).toHaveCount(1);
      return shownPhotos(page).evaluate((el) => (el as HTMLElement).offsetWidth);
    };
    await page.setViewportSize({ width: 390, height: 800 });
    const phone = await width();
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.reload();
    await showMap(page);
    await expect(shownPhotos(page)).toHaveCount(1);
    const wide = await shownPhotos(page).evaluate((el) => (el as HTMLElement).offsetWidth);
    expect(phone).toBeLessThan(wide);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('photos appear without animation', async ({ page }) => {
      await stubMap(page, [{ id: uuid(1400), lon: CENTRE[0], lat: CENTRE[1] }]);
      await openMap(page);
      const photo = shownPhotos(page);
      await expect(photo).toHaveCount(1);
      expect(await photo.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    });
  });

  test('photos drop in when motion is welcome', async ({ page }) => {
    await stubMap(page, [{ id: uuid(1401), lon: CENTRE[0], lat: CENTRE[1] }]);
    await openMap(page);
    const photo = shownPhotos(page);
    await expect(photo).toHaveCount(1);
    expect(await photo.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
  });
});
