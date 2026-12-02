// @feature Platform Infrastructure (platform-infrastructure)
// The sign-in form on a phone viewport, against the real endpoint.
import { createDb } from '@city-notes/core/db';
import { rateLimit } from '@city-notes/core/db/auth-schema';
import { expect, type Page, test } from '@playwright/test';
import { envExample } from '../playwright.config';
import { OWNER } from './owner-session';

async function forgetAttempts() {
  const { db, pool } = createDb(envExample.DATABASE_URL!, { max: 1 });
  await db.delete(rateLimit);
  await pool.end();
}
test.beforeEach(forgetAttempts);
test.afterAll(forgetAttempts);

async function submit(page: Page, password: string) {
  await page.getByLabel('Email').fill(OWNER.email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test('the Owner signs in and lands on capture', async ({ page, context }) => {
  await page.goto('/owner/sign-in');
  await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'username');
  await expect(page.getByLabel('Password')).toHaveAttribute('autocomplete', 'current-password');
  await submit(page, OWNER.password);
  await expect(page).toHaveURL(/\/owner\/capture$/);
  const cookie = (await context.cookies()).find((c) => c.name === 'cn.session_token');
  expect(cookie?.httpOnly).toBe(true);
});

test('wrong credentials are reported, then repeated attempts are throttled', async ({ page }) => {
  await page.goto('/owner/sign-in');
  // The form has its own alert; Next's route announcer is an empty one.
  const error = page.locator('#sign-in-error');
  for (let attempt = 0; attempt < 5; attempt++) {
    const answered = page.waitForResponse('**/api/auth/sign-in/email');
    await submit(page, 'not-the-password-at-all');
    await answered;
    await expect(error).toHaveText('That email or password is not right.');
  }
  await submit(page, OWNER.password);
  await expect(error).toHaveText(/Too many attempts\. Try again in \d+ min\./);
  await expect(page).toHaveURL(/\/owner\/sign-in$/);
});
