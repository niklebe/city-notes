// @feature City Note Analysis (city-note-analysis)
// Blur (ADR 0033): the Owner marks rectangles on a City Note's photo and they are pixelated into
// the stored original, every variant and the analysis JPEG. No unblurred copy is kept, no new
// Analysis runs, and the photo version is bumped so cached image URLs change. A wrong Blur is
// undone only with Change photo.
import { eq, sql } from 'drizzle-orm';
import sharp, { type OutputInfo, type OverlayOptions } from 'sharp';
import { z } from 'zod';
import type { Db } from './db';
import { cityNote } from './db/schema';
import { processPhoto, UnreadablePhotoError, type IngestImages } from './pipeline/image';
import {
  analysisJpegKey,
  originalKey,
  VARIANT_WIDTHS,
  variantKey,
  type OriginalExt,
  type Storage,
} from './storage';

/** At most this many rectangles per Blur. */
export const BLUR_MAX_RECTS = 20;
/** Each rectangle grows by this share of its size on every side: hand-drawn boxes run tight. */
export const BLUR_GROW = 0.08;
/** The smallest side of a grown rectangle, in pixels of the original. */
export const BLUR_MIN_SIDE = 24;
/** The pixelated area keeps at most this many blocks across its shorter side. */
export const BLUR_BLOCKS = 6;

/** A rectangle as fractions (0..1) of the oriented photo, so it does not depend on display size. */
export const blurRectSchema = z
  .object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
    w: z.number().gt(0).max(1),
    h: z.number().gt(0).max(1),
  })
  .strict();
export type BlurRect = z.infer<typeof blurRectSchema>;
export const blurRectsSchema = z.array(blurRectSchema).min(1).max(BLUR_MAX_RECTS);

type Box = { left: number; top: number; width: number; height: number };

/** Grow, enforce the minimum side, and clamp to the image; null when nothing is left. */
export function pixelBox(r: BlurRect, width: number, height: number): Box | null {
  let w = r.w * width;
  let h = r.h * height;
  const cx = (r.x + r.w / 2) * width;
  const cy = (r.y + r.h / 2) * height;
  w = Math.max(w * (1 + 2 * BLUR_GROW), BLUR_MIN_SIDE);
  h = Math.max(h * (1 + 2 * BLUR_GROW), BLUR_MIN_SIDE);
  const left = Math.max(0, Math.floor(cx - w / 2));
  const top = Math.max(0, Math.floor(cy - h / 2));
  const right = Math.min(width, Math.ceil(cx + w / 2));
  const bottom = Math.min(height, Math.ceil(cy + h / 2));
  if (right - left < 1 || bottom - top < 1) return null;
  return { left, top, width: right - left, height: bottom - top };
}

/**
 * The blurred original (JPEG, orientation applied, no metadata) and the images built from it.
 * Pure: no storage or database, so the one rule that matters (nothing readable is left in any
 * output) can be tested directly.
 */
export async function blurImages(
  original: Buffer,
  rects: BlurRect[],
): Promise<{ original: Buffer; images: IngestImages }> {
  let oriented: { data: Buffer; info: OutputInfo };
  try {
    // Decode as ingest does; rotate runs before composite in one pipeline, so orient first.
    oriented = await sharp(original, { failOn: 'error' })
      .rotate()
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
  } catch (err) {
    throw new UnreadablePhotoError(`photo cannot be decoded: ${(err as Error).message}`);
  }
  const { width, height, channels } = oriented.info;
  const raw = { width, height, channels };
  const overlays: OverlayOptions[] = [];
  for (const r of rects) {
    const box = pixelBox(r, width, height);
    if (!box) continue;
    const scale = BLUR_BLOCKS / Math.min(box.width, box.height);
    const small = await sharp(oriented.data, { raw })
      .extract(box)
      // Shrinking averages each block (no stray character pixel survives); enlarging with
      // nearest keeps the blocks square.
      .resize(
        Math.max(1, Math.round(box.width * scale)),
        Math.max(1, Math.round(box.height * scale)),
        { fit: 'fill' },
      )
      .png() // raw in gives raw out; the next pipeline needs an encoded image
      .toBuffer();
    const patch = await sharp(small)
      .resize(box.width, box.height, { fit: 'fill', kernel: 'nearest' })
      .png()
      .toBuffer();
    overlays.push({ input: patch, left: box.left, top: box.top });
  }
  // sharp writes no metadata unless asked, so EXIF and GPS are dropped here too.
  const blurred = await sharp(oriented.data, { raw })
    .composite(overlays)
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
  return { original: blurred, images: await processPhoto(blurred) };
}

export type BlurPhotoResult =
  | { ok: true; version: number }
  | { ok: false; error: 'not-found' | 'invalid-rects' | 'photo-unreadable' };

export async function blurPhoto(
  db: Db,
  storage: Pick<Storage, 'getBuffer' | 'put' | 'delete'>,
  id: string,
  rects: unknown,
): Promise<BlurPhotoResult> {
  const parsed = blurRectsSchema.safeParse(rects);
  if (!parsed.success) return { ok: false, error: 'invalid-rects' };
  const [note] = await db
    .select({ ext: cityNote.originalExt })
    .from(cityNote)
    .where(eq(cityNote.id, id));
  if (!note) return { ok: false, error: 'not-found' };
  const oldKey = originalKey(id, note.ext as OriginalExt);
  const original = await storage.getBuffer(oldKey);
  if (!original) return { ok: false, error: 'not-found' };

  let out: Awaited<ReturnType<typeof blurImages>>;
  try {
    out = await blurImages(original, parsed.data);
  } catch (err) {
    if (err instanceof UnreadablePhotoError) return { ok: false, error: 'photo-unreadable' };
    throw err;
  }
  // Public-facing copies first: a crash part-way never leaves a variant less blurred than the
  // original. Repeating the action is safe.
  await Promise.all(
    VARIANT_WIDTHS.map((w) => storage.put(variantKey(id, w), out.images.variants[w], 'image/webp')),
  );
  await storage.put(analysisJpegKey(id), out.images.analysisJpeg, 'image/jpeg');
  await storage.put(originalKey(id, 'jpg'), out.original, 'image/jpeg');
  if (note.ext !== 'jpg') await storage.delete(oldKey);
  const [row] = await db
    .update(cityNote)
    .set({ originalExt: 'jpg', photoVersion: sql`${cityNote.photoVersion} + 1` })
    .where(eq(cityNote.id, id))
    .returning({ version: cityNote.photoVersion });
  return { ok: true, version: row!.version };
}
