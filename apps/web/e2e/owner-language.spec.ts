// @feature Owner Dashboard (owner-dashboard)
// @feature Owner Interface Language (owner-interface-language)
// @feature Site Navigation (site-navigation)
// The Owner's addresses and language against the dev stack: the redirect, sign-in, caching, the
// installed app's start URL, the language switch and the offline page.
import { createDb } from '@city-notes/core/db';
import { rateLimit } from '@city-notes/core/db/auth-schema';
import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { envExample } from '../playwright.config';
import { signInAsOwner, TINY_JPEG } from './helpers';
import { OWNER } from './owner-session';

async function forgetAttempts() {
  const { db, pool } = createDb(envExample.DATABASE_URL!, { max: 1 });
  await db.delete(rateLimit);
  await pool.end();
}

const remember = (context: BrowserContext, locale: 'el' | 'en', baseURL: string) =>
  context.addCookies([{ name: 'cn_locale', value: locale, url: baseURL }]);

const serviceWorkerReady = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 15_000 })
    .toBe(true);

test.describe('a Greek browser', () => {
  test.use({ locale: 'el-GR' });

  test('follows an old bookmark to the Greek address, keeping the query', async ({
    page,
    context,
  }) => {
    await signInAsOwner(context);
    await page.goto('/owner/review?filter=failed');
    await expect(page).toHaveURL(/\/el\/owner\/review\?filter=failed$/);
    await expect(page.getByRole('heading', { name: 'Έλεγχος' })).toBeVisible();
    await expect(page).toHaveTitle('Έλεγχος · Ridiculous Athens');
  });

  test('is sent to the Greek sign-in without a session, then captures in Greek', async ({
    page,
  }) => {
    await forgetAttempts();
    await page.goto('/el/owner/review');
    await expect(page).toHaveURL(/\/el\/owner\/sign-in$/);
    await expect(page).toHaveTitle('Σύνδεση διαχειριστή · Ridiculous Athens');
    await page.getByLabel('Email').fill(OWNER.email);
    await page.getByLabel('Κωδικός').fill(OWNER.password);
    await page.getByRole('button', { name: 'Σύνδεση' }).click();
    await expect(page).toHaveURL(/\/el\/owner\/capture$/);
    await expect(page.getByRole('heading', { name: 'Νέα καταγραφή' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'el');
    await forgetAttempts();
  });
});

test('Owner pages are private at their localised addresses; public pages are not', async ({
  context,
}) => {
  await signInAsOwner(context);
  for (const path of ['/el/owner/review', '/en/owner/review', '/el/owner', '/en/owner/sign-in']) {
    const res = await context.request.get(path);
    expect(res.headers()['cache-control'], path).toBe('private, no-store');
  }
  const pub = await context.request.get('/el/feedback');
  expect(pub.headers()['cache-control']).toContain('s-maxage=60');
});

test('the installed app opens the dashboard in the remembered language', async ({
  page,
  context,
  request,
  baseURL,
}) => {
  const { start_url } = await (await request.get('/manifest.webmanifest')).json();
  await signInAsOwner(context);
  await remember(context, 'el', baseURL!);
  await page.goto(start_url);
  await expect(page).toHaveURL(/\/el\/owner$/);
  await expect(page.getByRole('heading', { name: 'Διαχείριση' })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Νέα καταγραφή' }).click();
  await expect(page).toHaveURL(/\/el\/owner\/capture$/);
});

test('a Viewer who installs the app gets the wall, with the way to sign in', async ({
  page,
  context,
  baseURL,
}) => {
  await remember(context, 'el', baseURL!);
  await page.goto('/start');
  await expect(page).toHaveURL(/\/el$/);
  await page.getByRole('link', { name: 'Σύνδεση διαχειριστή' }).click();
  await expect(page).toHaveURL(/\/el\/owner\/sign-in$/);
});

test('the language switch keeps the screen and query, and carries to the public site', async ({
  page,
  context,
}) => {
  await signInAsOwner(context);
  await page.goto('/en/owner/review?filter=failed');
  const greek = page.getByRole('link', { name: 'Ελληνικά' });
  // Until it hydrates, the switch is a plain link to that language's home page.
  await expect(greek).toHaveAttribute('href', '/el/owner/review?filter=failed');
  await greek.click();
  await expect(page).toHaveURL(/\/el\/owner\/review\?filter=failed$/);
  await expect(page.getByRole('heading', { name: 'Έλεγχος' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'el');
  await page.goto('/');
  await expect(page).toHaveURL(/\/el$/);
});

test('the language cannot be switched while a chosen photo is unsaved', async ({
  page,
  context,
}) => {
  await signInAsOwner(context);
  await page.goto('/en/owner/capture');
  const other = page.getByRole('link', { name: 'Ελληνικά' });
  await expect(other).toHaveCount(1);
  await page
    .getByTestId('library-input')
    .setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
  await expect(page.getByText('Save or discard the photo first.')).toBeVisible();
  await expect(other).toHaveCount(0);
  await page.getByRole('button', { name: 'Discard photo' }).click();
  await other.click();
  await expect(page).toHaveURL(/\/el\/owner\/capture$/);
  await expect(page.getByRole('heading', { name: 'Νέα καταγραφή' })).toBeVisible();
});

test('offline, the offline page follows the address, else the remembered choice', async ({
  page,
  context,
  baseURL,
}) => {
  await signInAsOwner(context);
  await remember(context, 'el', baseURL!);
  await page.goto('/owner/capture');
  await serviceWorkerReady(page);
  await context.setOffline(true);

  // The installed app's start URL carries no locale.
  await page.goto('/start');
  await expect(page.getByRole('heading', { name: 'Είστε εκτός σύνδεσης' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'You are offline' })).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'el');
  await expect(page).toHaveTitle('Εκτός σύνδεσης · Ridiculous Athens');
  const header = page.getByRole('banner');
  await expect(header.getByRole('link', { name: 'Τοίχος' })).toBeVisible();
  await expect(header.getByRole('link', { name: 'English' })).toHaveCount(0);

  await page.goto('/en/owner/capture');
  await expect(page.getByRole('heading', { name: 'You are offline' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Είστε εκτός σύνδεσης' })).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
