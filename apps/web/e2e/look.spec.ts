// @feature Map And List Browsing (browse-map-and-list)
// The instant-print look where it can be measured: steady tilt, touch targets, narrow screens and
// how high the photos start on a phone.
import { expect, test, type Page } from '@playwright/test';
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
