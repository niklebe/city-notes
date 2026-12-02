// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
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

  it('rejects a missing Location and stores nothing', async () => {
    const f = fields({ lat: undefined, lon: undefined });
    const res = await acceptUpload({ fields: f, photo: photo() }, deps());
    expect(res).toMatchObject({ ok: false, status: 400, error: 'location-missing' });
    expect(await s3.storage.exists(originalKey(f.id, 'jpg'))).toBe(false);
    const rows = await pg.db.select().from(cityNote).where(eq(cityNote.id, f.id));
    expect(rows).toHaveLength(0);
    expect(lookups.filter((l) => l.id === f.id)).toEqual([]);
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

  it('asks again for a retried upload only while its lookup is missing', async () => {
    const f = fields();
    await acceptUpload({ fields: f, photo: photo() }, deps());
    lookups.length = 0;
    // The retry may carry another point; the stored one is what gets looked up.
    await acceptUpload({ fields: { ...f, lat: '38.0' }, photo: photo() }, deps());
    expect(lookups).toEqual([{ id: f.id, lon: 23.7275, lat: 37.9838 }]);
    await pg.db.update(cityNote).set({ geocodedAt: new Date() }).where(eq(cityNote.id, f.id));
    lookups.length = 0;
    await acceptUpload({ fields: f, photo: photo() }, deps());
    expect(lookups).toEqual([]);
  });

  it('accepts but flags an out-of-area Location', async () => {
    const f = fields({ lat: '40.6401', lon: '22.9444' }); // Thessaloniki
    const res = await acceptUpload({ fields: f, photo: photo() }, deps());
    expect(res).toMatchObject({ ok: true, created: true, outOfArea: true });
  });

  it('does not flag a Location elsewhere in Attica', async () => {
    const f = fields({ lat: '37.7141', lon: '24.0564' }); // Lavrio
    const res = await acceptUpload({ fields: f, photo: photo() }, deps());
    expect(res).toMatchObject({ ok: true, created: true, outOfArea: false });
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

  it('rejects a Remark over 500 characters', async () => {
    const res = await acceptUpload(
      { fields: fields({ remark: 'x'.repeat(501) }), photo: photo() },
      deps(),
    );
    expect(res).toMatchObject({ ok: false, status: 400, error: 'invalid-fields' });
  });
});
