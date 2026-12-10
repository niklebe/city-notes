// @feature City Note Capture (city-note-capture)
import { athens } from './testing/cities';
import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote } from './db/schema';
import { originalKey } from './storage';
import { startMigratedDb } from './testing/postgres';
import { startS3 } from './testing/s3';
import { acceptUpload, MAX_UPLOAD_BYTES, type UploadPhoto } from './upload';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
let s3: Awaited<ReturnType<typeof startS3>>;
const queued: string[] = [];
const lookups: Array<{ id: string; lon: number; lat: number }> = [];
beforeAll(async () => {
  [pg, s3] = await Promise.all([startMigratedDb(), startS3()]);
});
afterAll(async () => Promise.all([pg?.stop(), s3?.stop()]));

const deps = () => ({
  db: pg.db,
  storage: s3.storage,
  city: athens(),
  enqueueIngest: async (id: string) => {
    queued.push(id);
  },
  enqueueGeocode: async (id: string, at: { lon: number; lat: number }) => {
    lookups.push({ id, ...at });
  },
});

function photo(
  bytes = Buffer.from('jpeg-bytes'),
  type = 'image/jpeg',
  size = bytes.length,
): UploadPhoto {
  return { type, size, stream: () => new Blob([bytes]).stream() };
}

function fields(over: Record<string, string | undefined> = {}) {
  return {
    id: randomUUID(),
    capturedAt: '2026-11-30T09:15:00+02:00',
    lat: '37.9838',
    lon: '23.7275', // Syntagma-ish
    accuracyM: '7.5',
    locationSource: 'device',
    remark: 'Η λακούβα μεγαλώνει',
    ...over,
  };
}

describe('acceptUpload', () => {
  it('stores the original, creates an uploaded City Note and queues ingest', async () => {
    const f = fields();
    const res = await acceptUpload({ fields: f, photo: photo() }, deps());
    expect(res).toEqual({
      ok: true,
      created: true,
      id: f.id,
      status: 'uploaded',
      outOfArea: false,
    });
    expect(await s3.storage.exists(originalKey(f.id, 'jpg'))).toBe(true);
    const [row] = await pg.db.select().from(cityNote).where(eq(cityNote.id, f.id));
    expect(row!.remark).toBe('Η λακούβα μεγαλώνει');
    expect(row!.capturedAt.toISOString()).toBe('2026-11-30T07:15:00.000Z');
    expect(row!.uploadedAt).toBeInstanceOf(Date);
    expect(row!.locationDevice).toEqual({ x: 23.7275, y: 37.9838 });
    expect(queued).toContain(f.id);
    expect(lookups).toContainEqual({ id: f.id, lon: 23.7275, lat: 37.9838 });
  });

  it('returns the existing City Note for a duplicate id and creates nothing new', async () => {
    const f = fields();
    await acceptUpload({ fields: f, photo: photo() }, deps());
    const again = await acceptUpload({ fields: f, photo: photo() }, deps());
    expect(again).toMatchObject({ ok: true, created: false, id: f.id });
    const [{ n }] = (
      await pg.db.execute(sql`select count(*)::int as n from city_note where id = ${f.id}`)
    ).rows as [{ n: number }];
    expect(n).toBe(1);
  });

  it('rejects a missing photo, an oversized photo and an unsupported type', async () => {
    expect(await acceptUpload({ fields: fields(), photo: null }, deps())).toMatchObject({
      status: 400,
      error: 'photo-missing',
    });
    expect(
      await acceptUpload(
        { fields: fields(), photo: photo(Buffer.from('x'), 'image/jpeg', MAX_UPLOAD_BYTES + 1) },
        deps(),
      ),
    ).toMatchObject({ status: 413 });
    expect(
      await acceptUpload(
        { fields: fields(), photo: photo(Buffer.from('%PDF'), 'application/pdf') },
        deps(),
      ),
    ).toMatchObject({
      status: 415,
    });
  });
});
