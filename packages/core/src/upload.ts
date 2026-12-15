// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Accepting an Owner upload (design.md D5): validate, store the original, insert the City Note
// idempotently by the id generated on the phone, and queue `ingest`. Returns as soon as the City
// Note is stored; Analysis happens in the worker.
import { Readable } from 'node:stream';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { City } from './city';
import type { Db } from './db';
import { cityNote } from './db/schema';
import { isInArea } from './geo';
import { originalKey, type OriginalExt, type Storage } from './storage';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_REMARK_CHARS = 500;

export const PHOTO_TYPES: Record<string, OriginalExt> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/heic': 'heic',
  'image/heif': 'heic',
  'image/webp': 'webp',
};

export const uploadFieldsSchema = z.object({
  id: z.uuid(),
  capturedAt: z.iso.datetime({ offset: true }),
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  accuracyM: z.coerce.number().nonnegative().optional(),
  locationSource: z.enum(['device', 'manual-pin']),
  remark: z
    .string()
    .trim()
    .max(MAX_REMARK_CHARS)
    .optional()
    .transform((s) => (s ? s : undefined)),
});
export type UploadFields = z.infer<typeof uploadFieldsSchema>;

export type UploadPhoto = { type: string; size: number; stream: () => ReadableStream<Uint8Array> };

export type PhotoCheck =
  | { ok: true; ext: OriginalExt }
  | { ok: false; status: 400 | 413 | 415; error: string };

/** The type and size rules for a photo, shared by capture and the Owner's photo replacement. */
export function checkPhoto(photo: UploadPhoto | null): PhotoCheck {
  if (!photo || photo.size === 0) return { ok: false, status: 400, error: 'photo-missing' };
  if (photo.size > MAX_UPLOAD_BYTES) return { ok: false, status: 413, error: 'photo-too-large' };
  const ext = PHOTO_TYPES[photo.type];
  if (!ext) return { ok: false, status: 415, error: 'photo-type-unsupported' };
  return { ok: true, ext };
}

export type UploadResult =
  | { ok: true; created: boolean; id: string; status: string; outOfArea: boolean }
  | { ok: false; status: 400 | 413 | 415; error: string; issues?: string[] };

export async function acceptUpload(
  raw: { fields: Record<string, string | undefined>; photo: UploadPhoto | null },
  deps: {
    db: Db;
    storage: Storage;
    city: Pick<City, 'area'>;
    enqueueIngest: (id: string) => Promise<void>;
    /** Queues the street address lookup of the stored Location. */
    enqueueGeocode: (id: string, at: { lon: number; lat: number }) => Promise<void>;
  },
): Promise<UploadResult> {
  const checked = checkPhoto(raw.photo);
  if (!checked.ok) return checked;
  const { ext } = checked;
  const photo = raw.photo!;

  if (
    raw.fields.lat === undefined ||
    raw.fields.lon === undefined ||
    raw.fields.lat === '' ||
    raw.fields.lon === ''
  ) {
    return { ok: false, status: 400, error: 'location-missing' };
  }
  const parsed = uploadFieldsSchema.safeParse(raw.fields);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: 'invalid-fields',
      issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  const f = parsed.data;

  // Idempotency: a retried upload whose first response was lost returns the existing City Note.
  const existing = await deps.db
    .select({
      id: cityNote.id,
      status: cityNote.status,
      outOfArea: cityNote.outOfArea,
      location: cityNote.location,
      geocodedAt: cityNote.geocodedAt,
    })
    .from(cityNote)
    .where(eq(cityNote.id, f.id));
  if (existing[0]) {
    const { location, geocodedAt, ...found } = existing[0];
    await deps.enqueueIngest(f.id); // harmless if already queued (deterministic job id)
    if (!geocodedAt) await deps.enqueueGeocode(f.id, { lon: location.x, lat: location.y });
    return { ok: true, created: false, ...found };
  }

  await deps.storage.put(
    originalKey(f.id, ext),
    Readable.fromWeb(photo.stream() as import('node:stream/web').ReadableStream),
    photo.type,
    photo.size,
  );

  const outOfArea = !isInArea(deps.city.area, f.lon, f.lat);
  const inserted = await deps.db
    .insert(cityNote)
    .values({
      id: f.id,
      status: 'uploaded',
      capturedAt: new Date(f.capturedAt),
      remark: f.remark ?? null,
      location: { x: f.lon, y: f.lat },
      locationDevice: f.locationSource === 'device' ? { x: f.lon, y: f.lat } : null,
      accuracyM: f.accuracyM ?? null,
      locationSource: f.locationSource,
      outOfArea,
      originalExt: ext,
    })
    .onConflictDoNothing({ target: cityNote.id })
    .returning({ id: cityNote.id, status: cityNote.status, outOfArea: cityNote.outOfArea });

  await deps.enqueueIngest(f.id);
  if (inserted[0]) {
    await deps.enqueueGeocode(f.id, { lon: f.lon, lat: f.lat });
    return { ok: true, created: true, ...inserted[0] };
  }
  // Lost a race with a concurrent identical upload: report the winner's row.
  const [row] = await deps.db
    .select({ id: cityNote.id, status: cityNote.status, outOfArea: cityNote.outOfArea })
    .from(cityNote)
    .where(eq(cityNote.id, f.id));
  return { ok: true, created: false, ...row! };
}
