// @feature City Note Capture (city-note-capture)
import { expect, test } from '@playwright/test';
import { signInAsOwner, TINY_JPEG } from './helpers';

test('a capture made offline waits in the outbox and uploads when the network returns', async ({
  page,
  context,
}) => {
  await signInAsOwner(context);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 37.9838, longitude: 23.7275, accuracy: 10 });
  // page.route bypasses offline emulation, so the handler mirrors the network state itself.
  let networkUp = true;
  let uploads = 0;
  await page.route('**/api/upload', async (route) => {
    if (!networkUp) return route.abort('internetdisconnected');
    uploads++;
    await route.fulfill({ status: 201, json: { created: true } });
  });

  await page.goto('/owner/capture');
  networkUp = false;
  await context.setOffline(true);

  await page.getByText('Take photo').click();
  await page
    .getByTestId('camera-input')
    .setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
  await expect(page.getByTestId('location-fix')).toBeVisible();
  await page.getByRole('button', { name: 'Save City Note' }).click();

  await expect(page.getByTestId('outbox-count')).toHaveText(/1 waiting/);
  expect(uploads).toBe(0);

  networkUp = true;
  await context.setOffline(false); // fires the 'online' event the outbox listens for
  await expect.poll(() => uploads, { timeout: 10_000 }).toBe(1);
  await expect(page.getByTestId('outbox-count')).toHaveCount(0);
});

test('an upload after the session has ended is reported as signed out', async ({
  page,
  context,
}) => {
  await signInAsOwner(context);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 37.9838, longitude: 23.7275, accuracy: 10 });
  await page.goto('/owner/capture');
  await page.getByText('Take photo').click();
  await page
    .getByTestId('camera-input')
    .setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
  await expect(page.getByTestId('location-fix')).toBeVisible();
  // Not signOut(): that would end the session the other tests share.
  await context.clearCookies();
  await page.getByRole('button', { name: 'Save City Note' }).click();
  await expect(page.getByText('failed: signed-out')).toBeVisible();
});
