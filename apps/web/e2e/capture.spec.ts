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

test('visitors without the Owner cookie are sent to sign-in', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/owner/capture');
  await expect(page).toHaveURL(/\/owner\/sign-in$/);
  await ctx.close();
});
