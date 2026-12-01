// @feature City Note Analysis (city-note-analysis)
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote, neighbourhood } from './db/schema';
import { recomputePlace } from './location';
import { seedPlaces, titleCaseEn } from './places-seed';
import { startMigratedDb } from './testing/postgres';

let t: Awaited<ReturnType<typeof startMigratedDb>>;
beforeAll(async () => {
  t = await startMigratedDb();
});
afterAll(async () => t?.stop());

async function placeOf(lon: number, lat: number) {
  const id = randomUUID();
  await t.db.insert(cityNote).values({
    id,
    capturedAt: new Date(),
    location: { x: lon, y: lat },
    locationSource: 'device',
    originalExt: 'jpg',
  });
  await recomputePlace(t.db, id);
  const [row] = await t.db
    .select({
      slug: neighbourhood.slug,
      nameEl: neighbourhood.nameEl,
      districtId: cityNote.districtId,
    })
    .from(cityNote)
    .leftJoin(neighbourhood, eq(neighbourhood.id, cityNote.neighbourhoodId))
    .where(eq(cityNote.id, id));
  return row!;
}

describe('City of Athens places', () => {
  it('seeds 7 districts and the neighbourhoods, idempotently', async () => {
    const first = await seedPlaces(t.pool);
    expect(first.districts).toBe(7);
    expect(first.neighbourhoods).toBeGreaterThanOrEqual(129);
    await seedPlaces(t.pool); // re-run upserts, no duplicates
    const n = await t.pool.query(
      'select count(*)::int as n, count(distinct source_version)::int as v from neighbourhood',
    );
    expect(n.rows[0]).toEqual({ n: first.neighbourhoods, v: 1 });
  });

  it('resolves a point in Exarchia to Εξάρχεια', async () => {
    // Exarchia Square
    expect(await placeOf(23.7347, 37.9866)).toMatchObject({
      slug: 'exarcheia',
      nameEl: 'ΕΞΑΡΧΕΙΑ',
    });
  });

  it('resolves a point in Piraeus to no Neighbourhood', async () => {
    expect(await placeOf(23.6465, 37.942)).toEqual({ slug: null, nameEl: null, districtId: null });
  });

  it('title-cases English names, keeping Roman numerals', () => {
    expect(titleCaseEn('NEAPOLI I')).toBe('Neapoli I');
    expect(titleCaseEn('AKADIMIA PLATONOS II')).toBe('Akadimia Platonos II');
  });
});
