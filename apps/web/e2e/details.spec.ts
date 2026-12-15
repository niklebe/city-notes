// @feature Map And List Browsing (browse-map-and-list)
// City Note details over the home page: the panel beside the map on wide screens, the modal on
// phones, their addresses, and what the map does meanwhile.
import { expect, test, type Page } from '@playwright/test';
import { CENTRE, stubMap } from './map-stub';
import { publicSeeder } from './public-seed';

const seeder = publicSeeder();
const ids: string[] = [];
/** A and B are near the map's start; C is out of its view. */
let a = '';
let b = '';
let c = '';
const near: [number, number] = [CENTRE[0] + 0.01, CENTRE[1]];
const far: [number, number] = [CENTRE[0] + 0.09, CENTRE[1]];

test.beforeAll(async ({ baseURL }) => {
  const seed = (captionEn: string, at: [number, number], hoursAgo: number) =>
    seeder.seed({
      ridiculousness: 'legendary',
      captionEn,
      at,
      capturedAt: new Date(Date.now() - hoursAgo * 3_600_000),
    });
  a = await seed('Alpha note.', CENTRE, 0);
  b = await seed('Beta note.', near, 0.1);
  c = await seed('Gamma note.', far, 0.2);
  // Enough prints to scroll.
  for (let i = 0; i < 8; i++) ids.push(await seed(`Filler ${i}.`, CENTRE, 1 + i));
  // Older prints below them, so the last filler sits past the first screen.
  for (let i = 0; i < 8; i++) await seed(`Older ${i}.`, CENTRE, 20 + i);
  await seeder.revalidate(baseURL!);
});
test.afterAll(() => seeder.cleanup());

const point = (id: string, [lon, lat]: [number, number]) => ({ id, lon, lat });

async function openHome(page: Page, path = '/en') {
  const errors = await stubMap(page, [point(a, CENTRE), point(b, near), point(c, far)]);
  await page.goto(path);
  return errors;
}

const tile = (page: Page, id: string) => page.locator(`[data-note-id="${id}"] a`);
/** The details' own heading: the wall keeps a hidden one. */
const heading = (page: Page) => page.getByRole('article').getByRole('heading', { level: 1 });
const captionText = (page: Page) => page.getByTestId('caption');
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);
const ready = async (page: Page) => {
  const map = page.getByTestId('city-map');
  await expect(map).toHaveAttribute('data-ready', 'true', { timeout: 15_000 });
  await expect(map).toHaveAttribute('data-center', /,/);
  return map;
};
/** Where the window was when the Viewer clicked: the click itself may have scrolled to its target. */
const recordClicks = (page: Page) =>
  page.evaluate(() =>
    document.addEventListener(
      'click',
      () => ((window as unknown as { at: number }).at = window.scrollY),
      true,
    ),
  );
const clickedAt = (page: Page) => page.evaluate(() => (window as unknown as { at: number }).at);
/** Marks the document, to tell a client navigation from a reload. */
const mark = (page: Page) =>
  page.evaluate(() => ((window as unknown as { mark: number }).mark = 1));
const marked = (page: Page) =>
  page.evaluate(() => (window as unknown as { mark?: number }).mark === 1);

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });
  const panel = (page: Page) => page.getByTestId('detail-panel');
  const filters = (page: Page) => page.getByRole('button', { name: 'Filters', exact: true });

  test('a print opens a panel beside the map; closing restores the wall and its scroll', async ({
    page,
  }) => {
    const errors = await openHome(page);
    await ready(page);
    await mark(page);
    const last = tile(page, ids[7]!);
    await last.scrollIntoViewIfNeeded();
    await recordClicks(page);

    for (const close of ['button', 'back', 'Escape'] as const) {
      await last.click();
      const before = await clickedAt(page);
      expect(before).toBeGreaterThan(0);
      await expect(panel(page)).toBeVisible();
      await expect(captionText(page)).toHaveText('Filler 7.');
      await expect(heading(page)).toBeFocused();
      await expect(page).toHaveURL(`/en/notes/${ids[7]}`);
      await expect(page.getByTestId('city-map')).toBeVisible();
      await expect(page.getByTestId('mini-map')).toHaveCount(0);
      await expect(page.getByTestId('wall')).toBeHidden();
      // The wall's toolbar steps aside while the details are open.
      await expect(filters(page)).toBeHidden();
      if (close === 'button') await panel(page).getByRole('button').first().click();
      else if (close === 'back') await page.goBack();
      else await page.keyboard.press('Escape');
      await expect(panel(page)).toHaveCount(0);
      await expect(page).toHaveURL(/\/en$/);
      await expect(page.getByTestId('wall')).toBeVisible();
      await expect(filters(page)).toBeVisible();
      await expect.poll(() => scrollY(page)).toBe(before);
    }
    expect(await marked(page)).toBe(true);
    expect(errors).toEqual([]);
  });
});

test.describe('on a phone', () => {
  const modal = (page: Page) => page.getByTestId('detail-modal');

  test('a print opens a modal over the wall; every way of closing keeps the position', async ({
    page,
  }) => {
    const errors = await openHome(page);
    await mark(page);
    const last = tile(page, ids[7]!);
    await last.scrollIntoViewIfNeeded();
    await recordClicks(page);

    for (const close of ['button', 'back', 'Escape'] as const) {
      await last.click();
      const before = await clickedAt(page);
      expect(before).toBeGreaterThan(0);
      await expect(modal(page)).toBeVisible();
      await expect(captionText(page)).toHaveText('Filler 7.');
      await expect(page).toHaveURL(`/en/notes/${ids[7]}`);
      await expect(modal(page).getByTestId('mini-map')).toBeVisible();
      if (close === 'button') await modal(page).getByRole('button', { name: 'Close' }).click();
      else if (close === 'back') await page.goBack();
      else await page.keyboard.press('Escape');
      await expect(modal(page)).toHaveCount(0);
      await expect(page).toHaveURL(/\/en$/);
      await expect.poll(() => scrollY(page)).toBe(before);
    }
    expect(await marked(page)).toBe(true);
    expect(errors).toEqual([]);
  });
});
