// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { seedPlaces } from './places-seed';
import { athens } from './testing/cities';
import { startMigratedDb } from './testing/postgres';

let t: Awaited<ReturnType<typeof startMigratedDb>>;
let counts: Awaited<ReturnType<typeof seedPlaces>>;

beforeAll(async () => {
  t = await startMigratedDb();
  counts = await seedPlaces(t.pool, athens());
});
afterAll(async () => t?.stop());

describe('place seed', () => {
  it('seeds every level, idempotently', async () => {
    expect(counts).toEqual({
      municipalities: 66,
      districts: 124,
      quarters: 53,
      neighbourhoods: 143,
    });
    const snapshot = async () =>
      (
        await t.pool.query(
          `select 'm' as t, id, slug from municipality
           union all select 'd', id, slug from district
           union all select 'q', id, slug from quarter
           union all select 'n', id, slug from neighbourhood
           order by 1, 2`,
        )
      ).rows;
    const first = await snapshot();
    expect(first).toHaveLength(66 + 124 + 53 + 143);
    await seedPlaces(t.pool, athens());
    expect(await snapshot()).toEqual(first);
  });
});
