// @feature Owner Dashboard (owner-dashboard)
// @feature City Note Capture (city-note-capture)
// Installability: Lighthouse dropped its PWA audits in v12, so this asks Chrome itself
// (DevTools protocol Page.getInstallabilityErrors), the same check behind the install prompt.
import { expect, test } from '@playwright/test';
import { signInAsOwner } from './helpers';

test('the manifest opens standalone and the app is installable', async ({
  page,
  context,
  request,
}) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest).toMatchObject({
    name: 'Ridiculous Athens',
    display: 'standalone',
    start_url: '/start',
  });
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );

  await signInAsOwner(context);
  await page.goto('/owner/capture');
  await expect
    .poll(
      () => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.active),
      { timeout: 15_000 },
    )
    .toBe(true);

  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = (await cdp.send('Page.getInstallabilityErrors')) as {
    installabilityErrors: { errorId: string }[];
  };
  expect(installabilityErrors).toEqual([]);
});
