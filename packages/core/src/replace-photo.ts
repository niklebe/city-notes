// @feature City Note Analysis (city-note-analysis)
// @feature City Note Capture (city-note-capture)
// The Owner replaces a City Note's photo: the same type and size rules as capture, the new original
// stored, the old files (a different original, the variants, the analysis JPEG) removed, the photo
// version bumped so cached image URLs change, and a new Analysis run started. Location, Captured
// at, Remark and Overrides are kept. The run goes through `retryAnalysis`, under the daily L2 cap.
import { Readable } from 'node:stream';
import { eq, sql } from 'drizzle-orm';
import type { Db } from './db';
import { cityNote } from './db/schema';
import { retryAnalysis } from './pipeline/retry';
import type { AnalysisQueue } from './queues';
import {
  analysisJpegKey,
  originalKey,
  VARIANT_WIDTHS,
  variantKey,
  type OriginalExt,
  type Storage,
} from './storage';
import { checkPhoto, type UploadPhoto } from './upload';

export type ReplacePhotoResult =
  | { ok: true; version: number }
  | { ok: false; error: 'not-found' | 'photo-missing' | 'photo-too-large' | 'photo-type-unsupported' };

export async function replacePhoto(
  db: Db,
  storage: Storage,
  queue: AnalysisQueue,
  id: string,
  photo: UploadPhoto | null,
): Promise<ReplacePhotoResult> {
  const checked = checkPhoto(photo);
  if (!checked.ok) return { ok: false, error: checked.error as 'photo-missing' };
  const [note] = await db
    .select({ ext: cityNote.originalExt })
    .from(cityNote)
    .where(eq(cityNote.id, id));
  if (!note) return { ok: false, error: 'not-found' };

  const { ext } = checked;
  await storage.put(
    originalKey(id, ext),
    Readable.fromWeb(photo!.stream() as import('node:stream/web').ReadableStream),
    photo!.type,
    photo!.size,
  );
  const [row] = await db
    .update(cityNote)
    .set({ originalExt: ext, photoVersion: sql`${cityNote.photoVersion} + 1` })
    .where(eq(cityNote.id, id))
    .returning({ version: cityNote.photoVersion });

  if (note.ext !== ext) await storage.delete(originalKey(id, note.ext as OriginalExt));
  await Promise.all([
    ...VARIANT_WIDTHS.map((w) => storage.delete(variantKey(id, w))),
    storage.delete(analysisJpegKey(id)),
  ]);
  await retryAnalysis(db, queue, id);
  return { ok: true, version: row!.version };
}
