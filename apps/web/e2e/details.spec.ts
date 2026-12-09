// @feature Map And List Browsing (browse-map-and-list)
// City Note details over the home page: the panel beside the map on wide screens, the modal on
// phones, their addresses, and what the map does meanwhile.
import { expect, test, type Page } from '@playwright/test';
import { CENTRE, showMap, stubMap } from './map-stub';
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
const photo = (page: Page, id: string) =>
  page.locator(`[data-testid="pinned-photo"][data-note-id="${id}"]`);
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

/** The full City Note page: no wall behind, no panel or modal. */
async function expectFullPage(page: Page, caption: string) {
  await expect(captionText(page)).toHaveText(caption);
  await expect(page.getByTestId('wall')).toHaveCount(0);
  await expect(page.getByTestId('detail-panel')).toHaveCount(0);
  await expect(page.getByTestId('detail-modal')).toHaveCount(0);
  await expect(page.getByTestId('mini-map')).toBeVisible();
}

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });
  const panel = (page: Page) => page.getByTestId('detail-panel');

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
      if (close === 'button') await panel(page).getByRole('button').first().click();
      else if (close === 'back') await page.goBack();
      else await page.keyboard.press('Escape');
      await expect(panel(page)).toHaveCount(0);
      await expect(page).toHaveURL(/\/en$/);
      await expect(page.getByTestId('wall')).toBeVisible();
      await expect.poll(() => scrollY(page)).toBe(before);
    }
    expect(await marked(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('another marker replaces the details, and one Back returns to the wall', async ({
    page,
  }) => {
    await openHome(page);
    await ready(page);
    await mark(page);
    await photo(page, a).click();
    await expect(panel(page)).toContainText('Alpha note.');
    await photo(page, b).click();
    await expect(page).toHaveURL(`/en/notes/${b}`);
    // The details left behind go once their hidden tree has re-rendered.
    await expect(panel(page)).toHaveCount(1);
    await expect(panel(page)).toContainText('Beta note.');
    await page.goBack();
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/en$/);
    // No stale details after closing.
    await tile(page, a).click();
    await expect(panel(page)).toContainText('Alpha note.');
    await expect(panel(page)).not.toContainText('Beta note.');
    expect(await marked(page)).toBe(true);
  });

  test('a filter or search change closes the panel', async ({ page }) => {
    await openHome(page);
    await tile(page, a).click();
    await expect(panel(page)).toBeVisible();
    await page.getByRole('combobox', { name: 'Order' }).selectOption('newest');
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL('/en?sort=newest');
    await expect(page.getByTestId('wall')).toBeVisible();

    await tile(page, a).click();
    await expect(panel(page)).toBeVisible();
    await page.getByRole('searchbox').fill('Alpha');
    await page.getByRole('searchbox').press('Enter');
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/en\?q=Alpha/);
    await expect(page.getByTestId('wall')).toBeVisible();
  });

  test('reload and a new tab show the full page', async ({ page, context }) => {
    await openHome(page);
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      tile(page, a).click({ modifiers: ['Control'] }),
    ]);
    await stubMap(tab, []);
    await tab.reload();
    await expectFullPage(tab, 'Alpha note.');
    await tab.close();

    await tile(page, a).click();
    await expect(panel(page)).toBeVisible();
    await page.reload();
    await expectFullPage(page, 'Alpha note.');
  });

  test('the selected City Note is marked, and the map moves only when it is out of view', async ({
    page,
  }) => {
    await openHome(page);
    const map = await ready(page);
    const start = await map.getAttribute('data-center');
    await tile(page, b).click();
    await expect(map).toHaveAttribute('data-selected', b);
    await expect(panel(page)).toBeVisible();
    await page.waitForTimeout(800);
    expect(await map.getAttribute('data-center')).toBe(start);
    await page.goBack();
    await expect(map).not.toHaveAttribute('data-selected');

    await tile(page, c).click();
    await expect(map).toHaveAttribute('data-selected', c);
    await expect(map).toHaveAttribute('data-center', `${far[0].toFixed(4)},${far[1].toFixed(4)}`);
  });

  test('"only this area" is applied after the panel closes', async ({ page }) => {
    await openHome(page);
    const map = await ready(page);
    await page.getByRole('checkbox', { name: 'Only this area' }).check();
    await expect(page).toHaveURL(/bbox=/);
    const bbox = new URL(page.url()).searchParams.get('bbox');
    await tile(page, a).click();
    await expect(panel(page)).toBeVisible();

    const box = (await map.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const centre = await map.getAttribute('data-center');
    await page.mouse.move(x, y + 100);
    await page.mouse.down();
    await page.mouse.move(x - 150, y + 100, { steps: 10 });
    await page.mouse.up();
    await expect(map).not.toHaveAttribute('data-center', centre!);
    await page.waitForTimeout(500);
    await expect(panel(page)).toBeVisible();
    await expect(page).toHaveURL(`/en/notes/${a}`);

    await panel(page).getByRole('button').first().click();
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/en\?.*bbox=/);
    await expect.poll(() => new URL(page.url()).searchParams.get('bbox')).not.toBe(bbox);
  });

  test('turning "only this area" off closes the panel and lifts the limit', async ({ page }) => {
    await openHome(page);
    await ready(page);
    const area = page.getByRole('checkbox', { name: 'Only this area' });
    await area.check();
    await expect(page).toHaveURL(/bbox=/);
    await tile(page, a).click();
    await expect(panel(page)).toBeVisible();
    await area.uncheck();
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByTestId('wall')).toBeVisible();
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

  test('closing the modal from the map shows it at the same centre and zoom', async ({ page }) => {
    await openHome(page);
    await showMap(page);
    const map = await ready(page);
    const view = [await map.getAttribute('data-center'), await map.getAttribute('data-zoom')];
    await photo(page, a).click();
    await expect(modal(page)).toContainText('Alpha note.');
    await modal(page).getByRole('button', { name: 'Close' }).click();
    await expect(modal(page)).toHaveCount(0);
    await expect(map).toBeVisible();
    await page.waitForTimeout(500);
    expect([await map.getAttribute('data-center'), await map.getAttribute('data-zoom')]).toEqual(
      view,
    );
  });

  test('reload and a new tab show the full page', async ({ page, context }) => {
    await openHome(page);
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      tile(page, a).click({ modifiers: ['Control'] }),
    ]);
    await stubMap(tab, []);
    await tab.reload();
    await expectFullPage(tab, 'Alpha note.');
    await tab.close();

    await tile(page, a).click();
    await expect(modal(page)).toBeVisible();
    await page.reload();
    await expectFullPage(page, 'Alpha note.');
  });

  test('switching language on a City Note page loads it in that language', async ({ page }) => {
    await stubMap(page, []);
    await page.goto(`/en/notes/${a}`);
    const greek = page.getByRole('link', { name: 'Ελληνικά' });
    // Until it hydrates, the switch is a plain link to that language's home page.
    await expect(greek).toHaveAttribute('href', `/el/notes/${a}`);
    await greek.click();
    await expect(page).toHaveURL(`/el/notes/${a}`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'el');
    await expect(captionText(page)).toHaveText('Δοκιμαστική λεζάντα.');
  });
});
