// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Owner review queue against the dev stack. Each test seeds its own City Note (photo variants
// in the bucket, Triage and Judgement rows) and deletes it afterwards.
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { DelayedError } from 'bullmq';
import { eq, inArray } from 'drizzle-orm';
import { Redis } from 'ioredis';
import type { JudgeModel, TriageModel } from '@city-notes/core/analysis/types';
import { resolveCity } from '@city-notes/core/city';
import { createDb } from '@city-notes/core/db';
import { cityNote, judgement, triage } from '@city-notes/core/db/schema';
import { recomputePlace } from '@city-notes/core/location';
import { runStage } from '@city-notes/core/pipeline/flow';
import { processPhoto } from '@city-notes/core/pipeline/image';
import {
  createAnalysisQueue,
  createGeocodeQueue,
  stageJobId,
  type Stage,
} from '@city-notes/core/queues';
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

const city = resolveCity('athens');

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
      joke: { el: 'Το πεζοδρόμιο παραιτήθηκε.', en: 'The pavement has resigned.' },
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

  await expect(page.getByText('Waste 90%')).toBeVisible();
  await page.getByLabel('Category').selectOption('illegal-dumping');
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
  await expect(page.getByLabel('Category')).toHaveValue('illegal-dumping');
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

test('Retry re-runs the Analysis and creates a new Judgement', async ({ page }) => {
  const id = await seedNote('needs-review', 23);
  await page.goto(`/owner/review/${id}`);
  await page.getByRole('button', { name: 'Retry analysis' }).click();
  await expect(page.getByRole('status')).toContainText('Analysis restarted');
  const n = await note(id);
  expect(n.status).toBe('analysing');
  const run = n.analysisRun!;
  const first = await queue.getJob(stageJobId(id, 'ingest', run));
  expect(first).toBeDefined();
  await first!.remove();

  // Play the worker for this City Note only, with stub models.
  const l1: TriageModel = {
    id: 'stub-jev',
    triage: async () => ({
      model: 'stub-jev',
      calibrated: true,
      problemVisible: true,
      family: 'road-surface',
      attributes: Object.fromEntries(ATTRIBUTE_IDS.map((a) => [a, 'no'])) as never,
      facesVisible: false,
      platesVisible: false,
      confidences: { problem_visible: 0.97, family: 0.96 },
      raw: {},
      usage: { inputTokens: 0, outputTokens: 0 },
      costUsd: 0,
    }),
  };
  const l2: JudgeModel = {
    id: 'stub-sonnet',
    judge: async () => ({
      model: 'stub-sonnet',
      output: {
        observation: 'A pothole.',
        category: 'pothole',
        severity: 'hazard',
        ridiculousness: 'mild',
        caption: { el: 'Λακούβα.', en: 'Pothole.' },
        joke: { el: 'Αστείο.', en: 'Joke.' },
        confidence: 'high',
        remark_conflict: false,
        unclassifiable_reason: null,
      },
      raw: {},
      usage: { inputTokens: 0, outputTokens: 0 },
      costUsd: 0,
    }),
  };
  const deps = {
    db,
    city,
    storage,
    redis,
    queue,
    geocodeQueue,
    l1,
    l1Fallback: null,
    l2,
    config: { l1High: 0.85, l1Low: 0.6, l2DailyCap: 1000 },
    revalidate: async () => {},
  };
  const ctx = {
    run,
    isLastAttempt: false,
    delayUntil: async (): Promise<never> => {
      throw new DelayedError();
    },
  };
  let stage: Stage | null = 'ingest';
  const order: Stage[] = ['ingest', 'triage', 'judge', 'settle'];
  while (stage) {
    await runStage(deps, stage, { noteId: id, run }, ctx);
    const nextStage: Stage | undefined = order[order.indexOf(stage) + 1];
    const job: Awaited<ReturnType<typeof queue.getJob>> = nextStage
      ? await queue.getJob(stageJobId(id, nextStage, run))
      : undefined;
    await job?.remove();
    stage = job ? nextStage! : null;
  }

  const after = await note(id);
  expect(after.status).toBe('published');
  const all = await db.select().from(judgement).where(eq(judgement.noteId, id));
  expect(all.map((j) => j.category).sort()).toEqual(['broken-pavement', 'pothole']);
  expect(after.currentJudgementId).toBe(all.find((j) => j.category === 'pothole')!.id);

  await page.reload();
  await expect(page.getByText('Pothole · confidence high · stub-sonnet')).toBeVisible();
});

test('the review page shows the places, the address and where its lookup stands', async ({
  page,
}) => {
  const id = await seedNote('needs-review', 61);
  const fact = (name: string) => page.locator(`dt:text-is("${name}") + dd`);
  const open = () => page.goto(`/owner/review/${id}`);

  await db.update(cityNote).set({ geocodedAt: null }).where(eq(cityNote.id, id));
  await recomputePlace(db, id, city);
  await open();
  await expect(fact('Address')).toHaveText('pending');
  await expect(fact('Municipality')).toHaveText('Athens');
  await expect(fact('District')).toHaveText('1st Municipal Community');
  await expect(fact('Quarter')).not.toHaveText('—');
  await expect(fact('Neighbourhood')).not.toHaveText('—');

  await db.update(cityNote).set({ geocodedAt: new Date() }).where(eq(cityNote.id, id));
  await open();
  await expect(fact('Address')).toHaveText('no address');

  await db
    .update(cityNote)
    .set({ addressRoadLocal: 'Ερμού', addressHouseNumber: '3', addressPostcode: '105 63' })
    .where(eq(cityNote.id, id));
  await open();
  await expect(fact('Address')).toHaveText('Ερμού 3, 105 63');
});

test('the review page shows the places, address and labels of its locale', async ({ page }) => {
  const id = await seedNote('needs-review', 62);
  // Tositsa street, Exarchia.
  await db
    .update(cityNote)
    .set({
      location: { x: 23.7325, y: 37.9885 },
      addressRoadLocal: 'Τοσίτσα',
      addressRoadLatin: 'Tositsa',
      addressHouseNumber: '19',
      addressPostcode: '106 83',
    })
    .where(eq(cityNote.id, id));
  await recomputePlace(db, id, city);
  // Moving the point clears the address, as a new lookup would be due: put it back.
  await db
    .update(cityNote)
    .set({
      addressRoadLocal: 'Τοσίτσα',
      addressRoadLatin: 'Tositsa',
      addressHouseNumber: '19',
      addressPostcode: '106 83',
      geocodedAt: new Date(),
    })
    .where(eq(cityNote.id, id));
  const fact = (name: string) => page.locator(`dt:text-is("${name}") + dd`);
  const overrideFields = async () => {
    for (const field of ['caption.el', 'caption.en', 'joke.el', 'joke.en'])
      await expect(page.locator(`textarea[id="${field}"]`)).toBeEditable();
  };

  await page.goto(`/en/owner/review/${id}`);
  await expect(page).toHaveTitle('Review City Note · Ridiculous Athens');
  await expect(fact('Address')).toHaveText('Tositsa 19, 106 83');
  await expect(fact('Municipality')).toHaveText('Athens');
  await expect(fact('District')).toHaveText('1st Municipal Community');
  await overrideFields();

  await page.goto(`/el/owner/review/${id}`);
  await expect(page).toHaveTitle('Έλεγχος καταγραφής · Ridiculous Athens');
  await expect(page.locator('html')).toHaveAttribute('lang', 'el');
  await expect(fact('Διεύθυνση')).toHaveText('Τοσίτσα 19, 106 83');
  await expect(fact('Δήμος')).toHaveText(/\p{Script=Greek}/u);
  await expect(fact('Λόγος')).toHaveText('Τα στάδια διαφωνούν');
  await expect(
    page.getByRole('option', { name: 'Αυτόματη τιμή: Σπασμένο πεζοδρόμιο' }),
  ).toBeAttached();
  await expect(page.getByRole('radiogroup', { name: 'Εμπλέκεται όχημα' })).toBeVisible();
  await overrideFields();

  await page.goto('/el/owner/review');
  const card = page.locator(`[data-note-id="${id}"]`);
  await expect(card).toContainText('Σπασμένο πεζοδρόμιο.');
});

test('a refused publish says why in Greek, and stays in Greek', async ({ page }) => {
  const id = await seedNote('needs-review', 63);
  await db
    .update(judgement)
    .set({ caption: { el: 'Σπασμένο πεζοδρόμιο.' } })
    .where(eq(judgement.noteId, id));
  await page.goto(`/el/owner/review/${id}`);
  await page.getByRole('button', { name: 'Δημοσίευση' }).click();
  // Next's route announcer is an empty alert of its own.
  await expect(page.getByRole('alert').filter({ hasText: 'Δεν μπορεί' })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/el/owner/review/${id}\\?error=not-publishable$`));
});

test('the review queue is never cached', async ({ request }) => {
  const res = await request.get('/owner/review');
  expect(res.headers()['cache-control']).toBe('private, no-store');
});
