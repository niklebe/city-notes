// @feature Map And List Browsing (browse-map-and-list)
// The public look where it can be measured: steady tilt, touch targets, narrow screens, how high
// the photos start on a phone, the half-and-half home page and the photo in City Note details.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { showMap, stubMap } from './map-stub';
import { publicSeeder } from './public-seed';

const seeder = publicSeeder();
let id = '';

test.beforeAll(async ({ baseURL }) => {
  id = await seeder.seed({
    ridiculousness: 'legendary',
    captionEn: 'A print.',
    street: { el: 'Οδός Σόλωνος', en: 'Odos Solonos' },
  });
  for (let i = 0; i < 4; i++) await seeder.seed({ ridiculousness: 'mild' });
  await seeder.revalidate(baseURL!);
});
test.afterAll(() => seeder.cleanup());

const tilts = (page: Page) =>
  page
    .getByTestId('wall')
    .locator('li')
    .evaluateAll((els) =>
      els.map((el) => [el.getAttribute('data-note-id'), getComputedStyle(el).rotate]),
    );

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** The visible controls under 44×44, by what they are called. */
const small = (page: Page) =>
  page
    .locator('a, button, select, input:not([type="checkbox"], [type="radio"], [type="hidden"])')
    .evaluateAll((els) =>
      els.flatMap((el) => {
        // The map's own credit links are the providers' text.
        if (el.closest('.maplibregl-ctrl-attrib, [data-keepout]')) return [];
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || (r.width >= 43.5 && r.height >= 43.5)) return [];
        return [
          `${el.textContent || el.getAttribute('aria-label') || el.tagName} ${r.width}×${r.height}`,
        ];
      }),
    );

test('each print has its own gentle tilt, the same after a reload', async ({ page }) => {
  await page.goto('/en');
  const first = await tilts(page);
  for (const [, rotate] of first) {
    const degrees = Math.abs(parseFloat(rotate!));
    expect(degrees).toBeGreaterThanOrEqual(1);
    expect(degrees).toBeLessThanOrEqual(3);
  }
  await page.reload();
  await expect(page.getByTestId('wall')).toBeVisible();
  expect(await tilts(page)).toEqual(first);
  const print = page.locator(`[data-note-id="${id}"]`);
  await print.locator('a').focus();
  await expect(print).toHaveCSS('rotate', '0deg');
});

test('controls are at least 44×44 on the wall, a City Note and the board', async ({ page }) => {
  for (const path of ['/en', `/en/notes/${id}`, '/en/feedback']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    await expect(page.getByText('…', { exact: true })).toHaveCount(0);
    expect(await small(page), path).toEqual([]);
  }
});

test('nothing scrolls sideways at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['/en', '/el', `/en/notes/${id}`, `/el/notes/${id}`, '/el/feedback']) {
    await page.goto(path);
    await expect(page.getByText('…', { exact: true })).toHaveCount(0);
    expect(await sideways(page), path).toBeLessThanOrEqual(0);
  }
});

test('the first photo starts within the top quarter of a 390×844 screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');
  const first = page.getByTestId('wall').locator('img').first();
  await expect(first).toBeVisible();
  const box = (await first.boundingBox())!;
  expect(box.y).toBeLessThanOrEqual(844 / 4);
});

test('an unknown address and a missing City Note get the print-look not-found page', async ({
  page,
}) => {
  for (const path of ['/en/nowhere', '/en/notes/00000000-0000-4000-8000-000000000000']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing here');
    await page.getByRole('link', { name: 'Back to the wall' }).click();
    await expect(page).toHaveURL(/\/en$/);
  }
});

/** Every photo is a blank picture of this size. */
const photos = (page: Page, width: number, height: number) =>
  page.route('**/img/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`,
    }),
  );

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });

  test('wall and map take half each, and the map reaches the edges and stays', async ({ page }) => {
    await stubMap(page, []);
    await page.goto('/en');
    const map = page.getByTestId('city-map');
    await expect(map).toBeVisible();
    const half = (await page.evaluate(() => document.documentElement.clientWidth)) / 2;
    const header = (await page.getByRole('banner').boundingBox())!.height;
    const check = async () => {
      const box = (await map.boundingBox())!;
      expect(box.x).toBeCloseTo(half, 0);
      expect(box.width).toBeCloseTo(half, 0);
      expect(box.y).toBeCloseTo(header, 0);
      expect(box.height).toBeCloseTo(800 - header, 0);
    };
    await check();
    await expect(map).toHaveCSS('border-radius', '0px');
    for (const control of [page.getByRole('searchbox'), page.getByTestId('wall')]) {
      const box = (await control.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(half);
    }
    await page.evaluate(() => window.scrollBy(0, 100));
    await check();
  });

  test('the photo reaches both sides of the details panel', async ({ page }) => {
    await stubMap(page, []);
    await photos(page, 300, 400);
    await page.goto('/en');
    await page.locator(`[data-note-id="${id}"] a`).click();
    const panel = page.getByTestId('detail-panel');
    const frame = (await panel.boundingBox())!;
    const half = (await page.evaluate(() => document.documentElement.clientWidth)) / 2;
    expect(frame.width).toBeCloseTo(half, 0);
    const photo = (await panel.locator('img').first().boundingBox())!;
    expect(photo.x).toBeCloseTo(frame.x, 0);
    expect(photo.width).toBeCloseTo(frame.width, 0);
  });
});

for (const [shape, width, height, ratio] of [
  ['a tall photo is cropped to 4:5', 300, 400, 5 / 4],
  ['a landscape photo is shown whole', 400, 300, 3 / 4],
] as const) {
  test(`across the details, ${shape}`, async ({ page }) => {
    await stubMap(page, []);
    await photos(page, width, height);
    const check = async (article: Locator) => {
      const outer = (await article.boundingBox())!;
      const img = article.locator('img').first();
      await expect
        .poll(async () => {
          const box = (await img.boundingBox())!;
          return Math.abs(box.height - box.width * ratio);
        })
        .toBeLessThanOrEqual(1);
      const box = (await img.boundingBox())!;
      expect(box.x).toBeCloseTo(outer.x, 0);
      expect(box.width).toBeCloseTo(outer.width, 0);
    };
    await page.goto(`/en/notes/${id}`);
    await check(page.getByRole('main').getByRole('article'));
    await page.goto('/en');
    await page.locator(`[data-note-id="${id}"] a`).click();
    const modal = page.getByTestId('detail-modal');
    await check(modal.getByRole('article'));
  });
}

test('a phone switches between the wall and the map with "only this area"', async ({ page }) => {
  await stubMap(page, []);
  await page.goto('/en');
  const area = page.getByRole('checkbox', { name: 'Only this area' });
  await expect(page.getByTestId('wall')).toBeVisible();
  await expect(area).toHaveCount(0);
  await showMap(page);
  await expect(page.getByTestId('city-map')).toBeVisible();
  await expect(page.getByTestId('wall')).toBeHidden();
  await expect(area).toBeVisible();
});
