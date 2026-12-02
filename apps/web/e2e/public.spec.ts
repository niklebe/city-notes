// @feature Map And List Browsing (browse-map-and-list)
// Locale routing, the photo wall and the detail page against the dev stack.
import { expect, test } from '@playwright/test';
import { envExample } from '../playwright.config';
import { publicSeeder } from './public-seed';

const seeder = publicSeeder();
let detailId = '';

test.beforeAll(async ({ baseURL }) => {
  const t0 = Date.now();
  // Enough to need a second page (24 per page) whatever else is in the dev database.
  for (let i = 0; i < 30; i++) {
    await seeder.seed({
      ridiculousness: i % 3 === 0 ? 'legendary' : i % 3 === 1 ? 'notable' : 'mild',
      capturedAt: new Date(t0 - i * 60_000),
    });
  }
  detailId = await seeder.seed({
    ridiculousness: 'notable',
    category: 'bad-parking',
    captionEn: 'A car parked across the whole ramp.',
  });
  await seeder.revalidate(baseURL!);
});

test.afterAll(async () => {
  await seeder.cleanup();
});

test.describe('locale routing', () => {
  test.use({ locale: 'el-GR' });

  test('a Greek browser lands on /el, and the switch to English persists', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/el$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'el');

    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // The browser still asks for Greek, but the remembered choice wins.
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
    await page.goto('/feedback');
    await expect(page).toHaveURL(/\/en\/feedback$/);
  });
});

test('the wall puts legendary City Notes first and loads the next page on scroll', async ({
  page,
}) => {
  await page.goto('/en');
  const tiles = page.getByTestId('wall').locator('[data-note-id]');
  await expect(tiles).toHaveCount(24);
  await expect(tiles.first()).toHaveAttribute('data-ridiculousness', 'legendary');

  const rank = { legendary: 3, notable: 2, mild: 1 } as Record<string, number>;
  const seq = (
    await tiles.evaluateAll((els) => els.map((e) => e.getAttribute('data-ridiculousness') ?? ''))
  ).map((r) => rank[r] ?? 0);
  expect(seq).toEqual([...seq].sort((a, b) => b - a));

  const before = page.url();
  await page.mouse.wheel(0, 20_000);
  await expect.poll(() => tiles.count(), { timeout: 10_000 }).toBeGreaterThan(24);
  expect(page.url()).toBe(before); // no full reload, no navigation
});

test('ordering by newest puts the latest capture first', async ({ page }) => {
  await page.goto('/en?sort=newest');
  await expect(page.getByLabel('Order')).toHaveValue('newest');
  await expect(page.getByTestId('wall').locator('[data-note-id]').first()).toHaveAttribute(
    'data-note-id',
    detailId,
  );
});

test('a filtered view is shared through the URL and applies to the wall', async ({ page }) => {
  await page.goto('/en?origin=misuse');
  const tiles = page.getByTestId('wall').locator('[data-note-id]');
  await expect(tiles.first()).toBeVisible();
  const origins = await tiles.evaluateAll((els) => els.map((e) => e.getAttribute('data-origin')));
  expect(new Set(origins)).toEqual(new Set(['misuse']));
  await expect(page.getByRole('button', { name: /Filters/ })).toContainText('1');
});

test('the detail page carries social preview metadata', async ({ page, request }) => {
  const res = await request.get(`/en/notes/${detailId}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toMatch(
    new RegExp(
      `<meta property="og:image" content="${envExample.SITE_URL}/img/${detailId}/1600.webp"`,
    ),
  );
  expect(html).toContain(
    '<meta property="og:description" content="A car parked across the whole ramp."',
  );

  await page.goto(`/en/notes/${detailId}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'A car parked across the whole ramp.',
  );
  await expect(page.getByRole('main').getByText('Bad parking', { exact: true })).toBeVisible();
  await expect(page.getByTestId('mini-map')).toBeVisible();
});

test('an unknown or unpublished City Note shows the not-found page, never indexed', async ({
  page,
}) => {
  // The prerendered shell streams first, so the status stays 200 (a soft 404); Next.js marks the
  // page noindex and renders the not-found UI.
  await page.goto('/en/notes/00000000-0000-4000-8000-000000000000');
  await expect(page.getByText('This page could not be found')).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', 'noindex');
});
