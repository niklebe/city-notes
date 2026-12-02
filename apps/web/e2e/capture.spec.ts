// @feature City Note Capture (city-note-capture)
import { expect, test } from '@playwright/test';
import { signInAsOwner, TINY_JPEG } from './helpers';

test.beforeEach(async ({ context }) => {
  await signInAsOwner(context);
});

test('capture with a mocked device fix uploads the City Note', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 37.9838, longitude: 23.7275, accuracy: 12 });
  const uploads: string[] = [];
  await page.route('**/api/upload', async (route) => {
    uploads.push(route.request().postData() ?? '');
    await route.fulfill({ status: 201, json: { created: true } });
  });

  await page.goto('/owner/capture');
  await page.getByText('Take photo').click();
  await page
    .getByTestId('camera-input')
    .setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
  await expect(page.getByTestId('location-fix')).toHaveText(/±12 m/);
  await page.getByRole('textbox').fill('Λακούβα στη Σταδίου');
  await page.getByRole('button', { name: 'Save City Note' }).click();

  await expect.poll(() => uploads.length).toBe(1);
  expect(uploads[0]).toContain('name="locationSource"');
  expect(uploads[0]).toContain('device');
  expect(uploads[0]).toContain('Λακούβα στη Σταδίου');
  await expect(page.getByTestId('outbox-count')).toHaveCount(0);
});

test('denied geolocation falls back to a manual pin', async ({ page }) => {
  // no geolocation permission granted -> denied
  await page.goto('/owner/capture');
  await page.getByText('Take photo').click();
  await page
    .getByTestId('camera-input')
    .setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
  await expect(page.getByTestId('pin-reason')).toContainText('Place the pin');
  await expect(page.getByRole('button', { name: 'Save City Note' })).toBeDisabled();
  await page.getByRole('button', { name: 'Confirm pin' }).click();
  await expect(page.getByRole('button', { name: 'Save City Note' })).toBeEnabled();
});

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 390, height: 844 }],
] as const) {
  test.describe(`gallery or files, ${name} viewport`, () => {
    test.use({ viewport, isMobile: name === 'phone', hasTouch: name === 'phone' });

    test('a chosen photo uploads with typed coordinates and the entered date', async ({
      page,
      context,
    }) => {
      // Permission is granted, so only the screen itself keeps the device Location out.
      await context.grantPermissions(['geolocation']);
      await context.setGeolocation({ latitude: 37.99, longitude: 23.74, accuracy: 12 });
      const uploads: string[] = [];
      await page.route('**/api/upload', async (route) => {
        uploads.push(route.request().postData() ?? '');
        await route.fulfill({ status: 201, json: { created: true } });
      });

      await page.goto('/owner/capture');
      await expect(page.getByText('Choose from gallery or files')).toBeVisible();
      await page.getByTestId('library-input').setInputFiles({
        name: 'old.jpg',
        mimeType: 'image/jpeg',
        buffer: TINY_JPEG,
      });
      const save = page.getByRole('button', { name: 'Save City Note' });
      await expect(page.getByText(/file’s date\. Please check it/)).toBeVisible();
      await expect(save).toBeDisabled();
      await page.getByLabel('Latitude').fill('37.9838');
      await page.getByLabel('Longitude').fill('23.7275');
      await expect(page.locator('.maplibregl-marker')).toBeVisible();
      await page.getByLabel(/Captured at \(/).fill('2026-07-14T18:30:05');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      await save.click();

      await expect.poll(() => uploads.length).toBe(1);
      const value = (field: string) =>
        new RegExp(`name="${field}"\\r\\n\\r\\n([^\\r]*)`).exec(uploads[0]!)?.[1];
      expect(value('locationSource')).toBe('manual-pin');
      expect(value('lat')).toBe('37.9838');
      expect(value('lon')).toBe('23.7275');
      expect(value('capturedAt')).toBe('2026-07-14T15:30:05.000Z');
      expect(uploads[0]).not.toContain('name="accuracyM"');
    });
  });
}

test('visitors without the Owner cookie are sent to sign-in', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/owner/capture');
  await expect(page).toHaveURL(/\/owner\/sign-in$/);
  await ctx.close();
});
