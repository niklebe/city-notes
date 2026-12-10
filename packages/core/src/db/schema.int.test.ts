// @feature Platform Infrastructure (platform-infrastructure)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startMigratedDb } from '../testing/postgres';

let t: Awaited<ReturnType<typeof startMigratedDb>>;
beforeAll(async () => {
  t = await startMigratedDb();
});
afterAll(async () => t?.stop());

describe('public_city_note view', () => {
  it('never exposes private columns', async () => {
    const res = await t.pool.query(
      `select column_name from information_schema.columns where table_name = 'public_city_note'`,
    );
    const cols = res.rows.map((r) => r.column_name);
    for (const priv of [
      'observation',
      'confidence',
      'confidences',
      'raw',
      'location_device',
      'accuracy_m',
      'status',
    ]) {
      expect(cols).not.toContain(priv);
    }
  });
});
