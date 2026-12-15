// @feature City Note Analysis (city-note-analysis)
// Owner review queue against the dev stack. Each test seeds its own City Note (photo variants
// in the bucket, Triage and Judgement rows) and deletes it afterwards.
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

import { eq, inArray } from 'drizzle-orm';
import { Redis } from 'ioredis';

import { createDb } from '@city-notes/core/db';
import { cityNote, judgement, triage } from '@city-notes/core/db/schema';

import { processPhoto } from '@city-notes/core/pipeline/image';
import { createAnalysisQueue, createGeocodeQueue } from '@city-notes/core/queues';
import {
  analysisJpegKey,
  createStorage,
  originalKey,
  VARIANT_WIDTHS,
  variantKey,
} from '@city-notes/core/storage';
import { ATTRIBUTE_IDS } from '@city-notes/core/taxonomy';
import { testPhoto } from '@city-notes/core/testing/photos';
import { envExample } from '../playwright.config';
import { signInAsOwner } from './helpers';

const env = envExample as Record<string, string>;
const { db, pool } = createDb(env.DATABASE_URL!);
const storage = createStorage({ ...env, S3_FORCE_PATH_STYLE: true } as never);
const redis = new Redis(env.REDIS_URL!, { maxRetriesPerRequest: null });
const queue = createAnalysisQueue(redis);
const geocodeQueue = createGeocodeQueue(redis);
const seeded: string[] = [];

test.beforeEach(async ({ context }) => {
  await signInAsOwner(context);
});

test.afterAll(async () => {
  if (seeded.length) {
    await db
      .update(cityNote)
      .set({ currentJudgementId: null, currentTriageId: null })
      .where(inArray(cityNote.id, seeded));
    await db.delete(judgement).where(inArray(judgement.noteId, seeded));
    await db.delete(triage).where(inArray(triage.noteId, seeded));
    await db.delete(cityNote).where(inArray(cityNote.id, seeded));
  }
  await Promise.all([queue.close(), geocodeQueue.close()]);
  redis.disconnect();
  await pool.end();
});

async function seedNote(status: 'needs-review' | 'published', seed: number) {
  const id = randomUUID();
  seeded.push(id);
  const photo = await testPhoto(seed);
  const images = await processPhoto(photo);
  await storage.put(originalKey(id, 'jpg'), photo, 'image/jpeg');
  await storage.put(analysisJpegKey(id), images.analysisJpeg, 'image/jpeg');
  for (const w of VARIANT_WIDTHS)
    await storage.put(variantKey(id, w), images.variants[w], 'image/webp');
  await db.insert(cityNote).values({
    id,
    status,
    capturedAt: new Date(),
    location: { x: 23.7348, y: 37.9755 },
    locationSource: 'device',
    originalExt: 'jpg',
    ingestedAt: new Date(),
    // So a running stack's worker never looks up test rows.
    geocodedAt: new Date(),
    phash: images.phash,
    reviewReason: status === 'needs-review' ? 'layer_disagreement' : null,
    agreement: status === 'needs-review' ? 'disagree' : 'agree',
  });
  const [t] = await db
    .insert(triage)
    .values({
      noteId: id,
      model: 'seed-jev',
      calibrated: true,
      promptVersion: 'l1p1',
      taxonomyVersion: 'tax1',
      problemVisible: true,
      family: 'waste',
      attributes: Object.fromEntries(ATTRIBUTE_IDS.map((a) => [a, 'no'])),
      confidences: { problem_visible: 0.95, family: 0.9 },
    })
    .returning();
  const [j] = await db
    .insert(judgement)
    .values({
      noteId: id,
      model: 'seed-sonnet',
      promptVersion: 'l2p1',
      taxonomyVersion: 'tax1',
      category: 'broken-pavement',
      severity: 'hazard',
      ridiculousness: 'notable',
      caption: { el: 'Σπασμένο πεζοδρόμιο.', en: 'Broken pavement.' },
      confidence: 'high',
      observation: 'Cracked paving slabs.',
    })
    .returning();
  await db
    .update(cityNote)
    .set({ currentTriageId: t!.id, currentJudgementId: j!.id })
    .where(eq(cityNote.id, id));
  return id;
}

const note = async (id: string) =>
  (await db.select().from(cityNote).where(eq(cityNote.id, id)))[0]!;
const publicRow = async (id: string) =>
  (await pool.query('select category from public_city_note where id = $1', [id])).rows[0];

test('overriding the Category publishes the City Note and keeps the generated value', async ({
  page,
}) => {
  const id = await seedNote('needs-review', 21);
  await page.goto('/owner/review');
  const card = page.locator(`[data-note-id="${id}"]`);
  await expect(card).toContainText('Layers disagree');
  await expect(card.locator('img')).toHaveJSProperty('naturalWidth', 320);
  await card.click();

  await page.getByRole('button', { name: 'See more' }).first().click();
  await expect(page.getByText('Waste 90%')).toBeVisible();
  const category = page.getByRole('combobox', { name: 'Category' });
  await category.click();
  await page.getByRole('option', { name: 'Illegal dumping', exact: true }).click();
  await page.getByRole('button', { name: /See all \d+ attributes/ }).click();
  await page
    .getByRole('radiogroup', { name: 'Vehicle involved' })
    .getByRole('radio', { name: 'yes' })
    .check();
  await page.getByRole('button', { name: 'Save overrides' }).click();
  await expect(page.getByRole('status')).toHaveText('Published.');

  const n = await note(id);
  expect(n).toMatchObject({
    status: 'published',
    reviewReason: null,
    overrideCategory: 'illegal-dumping',
  });
  expect(n.overrideAttributes).toEqual({ 'vehicle-involved': 'yes' });
  const [j] = await db.select().from(judgement).where(eq(judgement.id, n.currentJudgementId!));
  expect(j!.category).toBe('broken-pavement');
  expect(await publicRow(id)).toEqual({ category: 'illegal-dumping' });
  // The form shows the Override and still names the generated value.
  await expect(category).toContainText('Illegal dumping');
  await page.getByRole('button', { name: /See all \d+ attributes/ }).click();
  await expect(
    page.getByRole('radiogroup', { name: 'Vehicle involved' }).getByRole('radio', { name: 'yes' }),
  ).toBeChecked();
  await category.click();
  await expect(page.getByRole('option', { name: 'Generated: Broken pavement' })).toBeAttached();
});

test('Hide removes the City Note from public views and Unhide restores it', async ({ page }) => {
  const id = await seedNote('published', 22);
  expect(await publicRow(id)).toEqual({ category: 'broken-pavement' });
  await page.goto(`/owner/review/${id}`);
  await page.getByRole('button', { name: 'Hide' }).click();
  await expect(page.getByRole('status')).toHaveText('Hidden from all public views.');
  expect(await publicRow(id)).toBeUndefined();
  expect((await note(id)).status).toBe('published');

  await page.getByRole('button', { name: 'Unhide' }).click();
  await expect(page.getByRole('status')).toHaveText('Visible again.');
  expect(await publicRow(id)).toEqual({ category: 'broken-pavement' });
});
