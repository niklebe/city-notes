// @feature Site Navigation (site-navigation)
// The header and the Owner row on every page, sign-out, and both at the narrowest width.
import { createDb } from '@city-notes/core/db';
import { rateLimit } from '@city-notes/core/db/auth-schema';
import { expect, type Page, test } from '@playwright/test';
import { envExample } from '../playwright.config';
import { signInAsOwner, TINY_JPEG } from './helpers';
import { OWNER } from './owner-session';

async function forgetAttempts() {
  const { db, pool } = createDb(envExample.DATABASE_URL!, { max: 1 });
  await db.delete(rateLimit);
  await pool.end();
}

const OWNER_ROW = { en: 'Owner screens', el: 'Οθόνες διαχειριστή' };
const ownerRow = (page: Page, locale: 'en' | 'el' = 'en') =>
  page.getByRole('navigation', { name: OWNER_ROW[locale] });

test('an unknown address answers 404 with the header; real routes still answer', async ({
  page,
  context,
}) => {
  const res = await page.goto('/en/no-such-page');
  expect(res!.status()).toBe(404);
  await expect(page.getByRole('banner').getByRole('link', { name: 'Wall' })).toBeVisible();

  await page.goto('/en/start');
  await expect(page).toHaveURL(/\/en$/);
  await signInAsOwner(context);
  expect((await page.goto('/en/owner'))!.status()).toBe(200);
  await expect(ownerRow(page)).toBeVisible();
});

test('the Owner row leads from review to capture, and is on no public or sign-in page', async ({
  page,
  context,
}) => {
  await page.goto('/en/owner/sign-in');
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(ownerRow(page)).toHaveCount(0);

  await signInAsOwner(context);
  await page.goto('/el/owner/review');
  const row = ownerRow(page, 'el');
  await expect(row.getByRole('link', { name: 'Έλεγχος' })).toHaveAttribute('aria-current', 'page');
  await row.getByRole('link', { name: 'Νέα καταγραφή' }).click();
  await expect(page).toHaveURL(/\/el\/owner\/capture$/);
  await expect(page.getByRole('heading', { name: 'Νέα καταγραφή' })).toBeVisible();

  await page.goto('/el');
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(ownerRow(page, 'el')).toHaveCount(0);
});

test.describe('sign out', () => {
  // A session of its own: signing out the shared one would fail the other tests.
  test.beforeEach(async ({ context, baseURL }) => {
    await forgetAttempts();
    const res = await context.request.post('/api/auth/sign-in/email', {
      data: OWNER,
      headers: { origin: baseURL! },
    });
    expect(res.ok()).toBe(true);
    await forgetAttempts();
  });

  test('ends the session and opens the home page in the same language', async ({ page }) => {
    await page.goto('/el/owner/review');
    await ownerRow(page, 'el').getByRole('button', { name: 'Αποσύνδεση' }).click();
    await expect(page).toHaveURL(/\/el$/);
    await page.goto('/el/owner/review');
    await expect(page).toHaveURL(/\/el\/owner\/sign-in$/);
  });

  test('says so without a connection, and stays', async ({ page, context }) => {
    await page.goto('/en/owner/review');
    const button = ownerRow(page).getByRole('button', { name: 'Sign out' });
    await expect(button).toBeEnabled();
    await context.setOffline(true);
    await button.click();
    await expect(ownerRow(page).getByRole('alert')).toHaveText(/Sign-out failed/);
    await expect(page).toHaveURL(/\/en\/owner\/review$/);
  });
});

/** Entries that are off screen or smaller than a touch target. */
const misfits = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('body > header a, body > nav :is(a, button)')]
      .map((e) => ({ text: e.textContent, box: e.getBoundingClientRect() }))
      .filter(
        ({ box }) =>
          box.width < 43.5 || box.height < 43.5 || box.left < 0 || box.right > innerWidth + 0.5,
      )
      .map(({ text, box }) => `${text} ${box.left},${box.width}×${box.height}`),
  );

for (const locale of ['en', 'el']) {
  test(`header and Owner row fit 320 pixels (${locale})`, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await signInAsOwner(context);
    const owner = ['', '/capture', '/review', '/feedback', '/sign-in'].map((p) => `/owner${p}`);
    for (const path of ['', '/feedback', '/nowhere', ...owner].map((p) => `/${locale}${p}`)) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
      expect(await misfits(page), path).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        path,
      ).toBeLessThanOrEqual(0);
    }
  });
}

test('an unsaved photo holds the header and the Owner row', async ({ page, context }) => {
  await signInAsOwner(context);
  await page.goto('/en/owner/capture');
  await page
    .getByTestId('library-input')
    .setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
  await expect(page.getByText('Save or discard the photo first.')).toBeVisible();
  await expect(page.getByRole('banner').getByRole('link')).toHaveCount(0);
  await expect(ownerRow(page).getByRole('link')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeDisabled();
  await page.getByRole('button', { name: 'Discard photo' }).click();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Wall' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeEnabled();
});
