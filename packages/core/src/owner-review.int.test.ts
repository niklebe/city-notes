// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote, judgement, triage } from './db/schema';
import {
  applyOverrides,
  countReviewQueue,
  getReviewNote,
  listReviewQueue,
  publishNote,
  setHidden,
} from './owner-review';
import { startMigratedDb } from './testing/postgres';

const LANGUAGES = ['el', 'en'];

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
beforeAll(async () => {
  pg = await startMigratedDb();
});
afterAll(async () => pg?.stop());

async function note(opts: {
  status: 'needs-review' | 'published' | 'failed';
  category?: string | null;
  confidence?: 'low' | 'medium' | 'high';
  familyConfidence?: number;
}) {
  const id = randomUUID();
  await pg.db.insert(cityNote).values({
    id,
    status: opts.status,
    capturedAt: new Date(),
    location: { x: 23.73, y: 37.98 },
    locationSource: 'device',
    originalExt: 'jpg',
    reviewReason: opts.status === 'needs-review' ? 'layer_disagreement' : null,
  });
  const [t] = await pg.db
    .insert(triage)
    .values({
      noteId: id,
      model: 'stub',
      calibrated: true,
      promptVersion: 'l1p1',
      taxonomyVersion: 'tax1',
      problemVisible: true,
      family: 'waste',
      attributes: { 'on-sidewalk': 'yes' },
      confidences: { family: opts.familyConfidence ?? 0.95 },
    })
    .returning();
  const [j] = await pg.db
    .insert(judgement)
    .values({
      noteId: id,
      model: 'stub',
      promptVersion: 'l2p1',
      taxonomyVersion: 'tax1',
      category: opts.category === undefined ? 'broken-pavement' : opts.category,
      severity: 'hazard',
      ridiculousness: 'notable',
      caption: { el: 'Σπασμένο πεζοδρόμιο.', en: 'Broken pavement.' },
      joke: { el: 'Αστείο.', en: 'Joke.' },
      confidence: opts.confidence ?? 'high',
    })
    .returning();
  await pg.db
    .update(cityNote)
    .set({ currentTriageId: t!.id, currentJudgementId: j!.id })
    .where(eq(cityNote.id, id));
  return id;
}

const publicRow = async (id: string) =>
  (await pg.pool.query('select category, attributes from public_city_note where id = $1', [id]))
    .rows[0];

describe('review queue', () => {
  it('lists needs-review, failed and low-confidence City Notes separately', async () => {
    const review = await note({ status: 'needs-review' });
    const failed = await note({ status: 'failed' });
    const medium = await note({ status: 'published', confidence: 'medium' });
    const weakL1 = await note({ status: 'published', familyConfidence: 0.4 });
    const fine = await note({ status: 'published' });
    const ids = async (f: Parameters<typeof listReviewQueue>[1]) =>
      (await listReviewQueue(pg.db, f)).map((r) => r.id);
    expect(await ids('needs-review')).toContain(review);
    expect(await ids('failed')).toEqual([failed]);
    const low = await ids('low-confidence');
    expect(low).toEqual(expect.arrayContaining([medium, weakL1]));
    expect(low).not.toContain(fine);
    expect((await countReviewQueue(pg.db))['failed']).toBe(1);
    const item = await getReviewNote(pg.db, review);
    expect(item).toMatchObject({
      reviewReason: 'layer_disagreement',
      generated: { category: 'broken-pavement' },
      triage: { family: 'waste' },
    });
  });
});

describe('review data in both languages', () => {
  it('returns every place level and the street in both scripts', async () => {
    const id = await note({ status: 'needs-review' });
    await pg.db
      .update(cityNote)
      .set({
        addressRoadLocal: 'Τοσίτσα',
        addressRoadLatin: 'Tositsa',
        addressHouseNumber: '19',
        addressPostcode: '106 83',
        geocodedAt: new Date(),
      })
      .where(eq(cityNote.id, id));
    const item = (await getReviewNote(pg.db, id))!;
    expect(item.address).toMatchObject({
      roadLocal: 'Τοσίτσα',
      roadLatin: 'Tositsa',
      houseNumber: '19',
      postcode: '106 83',
    });
    for (const level of ['neighbourhood', 'quarter', 'district', 'municipality'] as const) {
      expect(item).toHaveProperty(`${level}Names`);
    }
  });
});

describe('Overrides', () => {
  it('overriding the Category publishes a needs-review City Note and keeps the generated value', async () => {
    const id = await note({ status: 'needs-review' });
    const res = await applyOverrides(pg.db, LANGUAGES, id, {
      category: 'illegal-dumping',
      caption: { en: '  ' },
      attributes: { 'vehicle-involved': 'yes' },
    });
    expect(res).toEqual({ ok: true, published: true });
    const n = await getReviewNote(pg.db, id);
    expect(n).toMatchObject({ status: 'published', reviewReason: null });
    expect(n!.override).toMatchObject({
      category: 'illegal-dumping',
      caption: null,
      attributes: { 'vehicle-involved': 'yes' },
    });
    expect(n!.generated.category).toBe('broken-pavement');
    expect(await publicRow(id)).toEqual({
      category: 'illegal-dumping',
      attributes: { 'on-sidewalk': 'yes', 'vehicle-involved': 'yes' },
    });
  });

  it('does not publish when only other fields change, or the Category is unclassifiable', async () => {
    const a = await note({ status: 'needs-review' });
    expect(await applyOverrides(pg.db, LANGUAGES, a, { joke: { en: 'Better joke.' } })).toEqual({
      ok: true,
      published: false,
    });
    const b = await note({ status: 'needs-review' });
    expect(await applyOverrides(pg.db, LANGUAGES, b, { category: 'unclassifiable' })).toEqual({
      ok: true,
      published: false,
    });
    expect((await getReviewNote(pg.db, a))!.status).toBe('needs-review');
  });

  it('rejects unknown values', async () => {
    const id = await note({ status: 'needs-review' });
    expect(await applyOverrides(pg.db, LANGUAGES, id, { category: 'spaceship' })).toMatchObject({
      ok: false,
      error: 'invalid',
    });
    expect(
      await applyOverrides(pg.db, LANGUAGES, id, { joke: { en: 'x'.repeat(500) } }),
    ).toMatchObject({
      ok: false,
      error: 'invalid',
    });
    expect(await applyOverrides(pg.db, LANGUAGES, randomUUID(), {})).toEqual({
      ok: false,
      error: 'not-found',
    });
  });
});

describe('publish and hide', () => {
  it('publishes as is, but refuses a City Note with no usable Category or Captions', async () => {
    const ok = await note({ status: 'needs-review' });
    expect(await publishNote(pg.db, LANGUAGES, ok)).toEqual({ ok: true, published: true });
    const bad = await note({ status: 'needs-review', category: 'unclassifiable' });
    expect(await publishNote(pg.db, LANGUAGES, bad)).toEqual({
      ok: false,
      error: 'not-publishable',
    });
    await applyOverrides(pg.db, LANGUAGES, bad, { category: 'pothole' });
    expect((await getReviewNote(pg.db, bad))!.status).toBe('published');
  });

  it('Hide removes a City Note from the public view and Unhide restores it unchanged', async () => {
    const id = await note({ status: 'published' });
    const before = await publicRow(id);
    await setHidden(pg.db, id, true);
    expect(await publicRow(id)).toBeUndefined();
    expect((await getReviewNote(pg.db, id))!.status).toBe('published');
    await setHidden(pg.db, id, false);
    expect(await publicRow(id)).toEqual(before);
  });
});
