// @feature Map And List Browsing (browse-map-and-list)
// The photo wall and the not-found page against the dev stack.
import { expect, test } from '@playwright/test';

import { publicSeeder } from './public-seed';

const seeder = publicSeeder();

test.beforeAll(async ({ baseURL }) => {
  const t0 = Date.now();
  // Enough to need a second page (24 per page) whatever else is in the dev database.
  for (let i = 0; i < 30; i++) {
    await seeder.seed({
      ridiculousness: i % 3 === 0 ? 'legendary' : i % 3 === 1 ? 'notable' : 'mild',
      capturedAt: new Date(t0 - i * 60_000),
    });
  }
  // One City Note of another Origin, for the filtered view.
  await seeder.seed({ ridiculousness: 'notable', category: 'bad-parking' });
  await seeder.revalidate(baseURL!);
});

test.afterAll(async () => {
  await seeder.cleanup();
});

test('a filtered view is shared through the URL and applies to the wall', async ({ page }) => {
  await page.goto('/en?origin=misuse');
  const tiles = page.getByTestId('wall').locator('[data-note-id]');
  await expect(tiles.first()).toBeVisible();
  const origins = await tiles.evaluateAll((els) => els.map((e) => e.getAttribute('data-origin')));
  expect(new Set(origins)).toEqual(new Set(['misuse']));
  await expect(page.getByRole('button', { name: /Filters/ })).toContainText('1');
});

test('an unknown or unpublished City Note shows the not-found page, never indexed', async ({
  page,
}) => {
  // The prerendered shell streams first, so the status stays 200 (a soft 404); Next.js marks the
  // page noindex and renders the not-found UI.
  await page.goto('/en/notes/00000000-0000-4000-8000-000000000000');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', 'noindex');
});
