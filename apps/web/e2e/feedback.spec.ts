// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// The public board and voting against the dev stack. Suggestions are seeded in the database
// (the Turnstile submission path is covered by core integration tests).
import { expect, test } from '@playwright/test';
import { inArray } from 'drizzle-orm';
import { createDb } from '@city-notes/core/db';
import { suggestion, suggestionVote } from '@city-notes/core/db/schema';
import { envExample } from '../playwright.config';
import { signInAsOwner } from './helpers';

const { db, pool } = createDb((envExample as Record<string, string>).DATABASE_URL!);
const ids: string[] = [];
const stamp = Date.now();

async function add(title: string, status: 'pending' | 'approved', body?: string) {
  const [row] = await db
    .insert(suggestion)
    .values({ title, status, body })
    .returning({ id: suggestion.id });
  ids.push(row!.id);
  return row!.id;
}

test.afterAll(async () => {
  if (ids.length) {
    await db.delete(suggestionVote).where(inArray(suggestionVote.suggestionId, ids));
    await db.update(suggestion).set({ mergedInto: null }).where(inArray(suggestion.id, ids));
    await db.delete(suggestion).where(inArray(suggestion.id, ids));
  }
  await pool.end();
});

test('the board shows approved Suggestions as plain text, and a vote toggles and persists', async ({
  page,
}) => {
  const approvedId = await add(
    `Approved idea ${stamp}`,
    'approved',
    '<script>window.pwned = 1</script>',
  );
  await add(`Pending idea ${stamp}`, 'pending');

  // First board render of this server run, so the cache cannot hold an older list.
  await page.goto('/en/feedback');
  const card = page.locator(`[data-suggestion-id="${approvedId}"]`);
  await expect(card).toBeVisible();
  await expect(page.getByText(`Pending idea ${stamp}`)).toHaveCount(0);
  await expect(card.getByText('<script>window.pwned = 1</script>')).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { pwned?: number }).pwned),
  ).toBeUndefined();

  const vote = card.getByRole('button', { name: /Upvote/ });
  await expect(vote).toHaveAttribute('aria-pressed', 'false');
  await vote.click();
  await expect(card.getByRole('button', { name: /Remove upvote: 1 vote/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.reload();
  await expect(card.getByRole('button', { name: /Remove upvote/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await card.getByRole('button', { name: /Remove upvote/ }).click();
  await expect(card.getByRole('button', { name: /Upvote: 0 votes/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

test('the Owner approves a pending Suggestion and it appears on the board', async ({
  page,
  context,
}) => {
  await signInAsOwner(context);
  const id = await add(`Needs approval ${stamp}`, 'pending');
  await page.goto('/owner/feedback');
  const item = page.locator(`[data-suggestion-id="${id}"]`);
  await item.getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByRole('status')).toHaveText('Approved.');
  await page.goto('/en/feedback');
  await expect(page.locator(`[data-suggestion-id="${id}"]`)).toBeVisible();
});

test('the Owner moderates in Greek and stays in Greek', async ({ page, context }) => {
  await signInAsOwner(context);
  const id = await add(`Needs rejection ${stamp}`, 'pending');
  await page.goto('/el/owner/feedback');
  await expect(page).toHaveTitle('Προτάσεις · Ridiculous Athens');
  await expect(page.getByRole('heading', { name: 'Προτάσεις', level: 1 })).toBeVisible();
  const item = page.locator(`[data-suggestion-id="${id}"]`);
  await item.getByRole('button', { name: 'Απόρριψη' }).click();
  await expect(page.getByRole('status')).toHaveText('Απορρίφθηκε.');
  await expect(page).toHaveURL(/\/el\/owner\/feedback\?done=rejected$/);
});
