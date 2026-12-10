// @feature Feedback Board (feedback-board)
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
