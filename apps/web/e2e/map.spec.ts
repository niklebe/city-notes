// @feature Map And List Browsing (browse-map-and-list)
// The interactive map with a fixture basemap (no dependency on maptoolkit.org being reachable) and
// stubbed feeds, so clustering is deterministic.
import { expect, test, type Page } from '@playwright/test';
import { CENTRE, showMap, stubMap, uuid } from './map-stub';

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
