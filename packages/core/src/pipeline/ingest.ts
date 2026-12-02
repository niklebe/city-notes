// @feature City Note Analysis (city-note-analysis)
// @feature City Configuration (city-configuration)
// `ingest` (L0): deterministic checks, no model call. Variants and the analysis JPEG go to the
// bucket, then phash, quality flags, Neighbourhood and the near-duplicate link go to Postgres.
import { eq, sql } from 'drizzle-orm';
import { cityNote } from '../db/schema';
import { recomputePlace } from '../location';
import { analysisJpegKey, originalKey, VARIANT_WIDTHS, variantKey } from '../storage';
import { setStatus, type PipelineDeps, type StageResult } from './context';
import { PHASH_MAX_DISTANCE, processPhoto, UnreadablePhotoError } from './image';

/** Radius within which a similar photo counts as a possible duplicate. */
export const DUPLICATE_RADIUS_M = 30;

export async function ingest(deps: PipelineDeps, noteId: string): Promise<StageResult> {
  const { db, storage } = deps;
  const [note] = await db.select().from(cityNote).where(eq(cityNote.id, noteId));
  if (!note) return { next: null };
  if (note.status === 'uploaded') await setStatus(db, noteId, 'analysing');
  if (note.ingestedAt) return { next: 'triage' };

  const original = await storage.getBuffer(originalKey(noteId, note.originalExt as 'jpg'));
  if (!original) {
    await setStatus(db, noteId, 'needs-review', { reviewReason: 'original_missing' });
    return { next: null };
  }
  let images;
  try {
    images = await processPhoto(original);
  } catch (err) {
    if (!(err instanceof UnreadablePhotoError)) throw err;
    await setStatus(db, noteId, 'needs-review', { reviewReason: 'unreadable_photo' });
    return { next: null };
  }

  await Promise.all([
    ...VARIANT_WIDTHS.map((w) =>
      storage.put(variantKey(noteId, w), images.variants[w], 'image/webp'),
    ),
    storage.put(analysisJpegKey(noteId), images.analysisJpeg, 'image/jpeg'),
  ]);
  await recomputePlace(db, noteId, deps.city);

  const h = images.phash.toString();
  const dup = await db.execute<{ id: string }>(sql`
    select o.id from city_note o, city_note c
    where c.id = ${noteId} and o.id <> c.id and o.phash is not null
      and (o.captured_at, o.id) < (c.captured_at, c.id)
      and ST_DWithin(o.location::geography, c.location::geography, ${DUPLICATE_RADIUS_M})
      and bit_count((o.phash # ${h}::bigint)::bit(64)) <= ${PHASH_MAX_DISTANCE}
    order by bit_count((o.phash # ${h}::bigint)::bit(64)), o.captured_at desc
    limit 1
  `);

  await db
    .update(cityNote)
    .set({
      phash: images.phash,
      qualityFlags: images.qualityFlags,
      duplicateOf: dup.rows[0]?.id ?? null,
      ingestedAt: sql`now()`,
    })
    .where(eq(cityNote.id, noteId));
  return { next: 'triage' };
}
