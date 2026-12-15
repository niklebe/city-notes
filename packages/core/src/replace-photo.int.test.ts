// @feature City Note Analysis (city-note-analysis)
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { cityNote, judgement } from './db/schema';
import type { AnalysisQueue } from './queues';
import { replacePhoto } from './replace-photo';
import { analysisJpegKey, originalKey, variantKey } from './storage';
import { startMigratedDb } from './testing/postgres';
import { startS3 } from './testing/s3';
import type { UploadPhoto } from './upload';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
let s3: Awaited<ReturnType<typeof startS3>>;
beforeAll(async () => {
  [pg, s3] = await Promise.all([startMigratedDb(), startS3()]);
});
afterAll(async () => Promise.all([pg?.stop(), s3?.stop()]));

const photo = (type = 'image/png', bytes = Buffer.from('new-bytes')): UploadPhoto => ({
  type,
  size: bytes.length,
  stream: () => new Blob([bytes]).stream(),
});

describe('replacePhoto', () => {
  it('removes the old files, keeps Location and Overrides and the earlier Judgement, starts one new run, and refuses a bad file without a run', async () => {
    const id = randomUUID();
    const add = vi.fn(async () => undefined);
    const queue = { add } as unknown as AnalysisQueue;
    await pg.db.insert(cityNote).values({
      id,
      status: 'published',
      capturedAt: new Date(),
      location: { x: 23.73, y: 37.98 },
      locationSource: 'manual-pin',
      originalExt: 'jpg',
      overrideCategory: 'pothole',
      analysisRun: 'old',
    });
    const [j] = await pg.db
      .insert(judgement)
      .values({
        noteId: id,
        model: 'stub',
        promptVersion: 'p',
        taxonomyVersion: 't',
        category: 'broken-pavement',
        severity: 'hazard',
        ridiculousness: 'mild',
        caption: { en: 'x' },
        confidence: 'high',
      })
      .returning();
    const keys = [
      originalKey(id, 'jpg'),
      variantKey(id, 320),
      variantKey(id, 800),
      variantKey(id, 1600),
      analysisJpegKey(id),
    ];
    for (const k of keys) await s3.storage.put(k, Buffer.from('old'), 'image/jpeg');

    // A bad file changes nothing and starts nothing.
    const bad = await replacePhoto(pg.db, s3.storage, queue, id, photo('application/pdf'));
    expect(bad).toEqual({ ok: false, error: 'photo-type-unsupported' });
    expect(add).not.toHaveBeenCalled();
    expect(await s3.storage.exists(originalKey(id, 'jpg'))).toBe(true);

    const res = await replacePhoto(pg.db, s3.storage, queue, id, photo());
    expect(res).toEqual({ ok: true, version: 1 });
    expect(add).toHaveBeenCalledTimes(1);
    expect(await s3.storage.exists(originalKey(id, 'png'))).toBe(true);
    for (const k of keys) expect(await s3.storage.exists(k)).toBe(false);

    const [row] = await pg.db.select().from(cityNote).where(eq(cityNote.id, id));
    expect(row).toMatchObject({
      status: 'analysing',
      originalExt: 'png',
      photoVersion: 1,
      overrideCategory: 'pothole',
      location: { x: 23.73, y: 37.98 },
      currentJudgementId: null,
    });
    expect(row!.analysisRun).not.toBe('old');
    const kept = await pg.db.select().from(judgement).where(eq(judgement.noteId, id));
    expect(kept.map((k) => k.id)).toEqual([j!.id]);
  });
});
