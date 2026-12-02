// @feature Platform Infrastructure (platform-infrastructure)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startMigratedDb } from '../testing/postgres';
import { cityNote, judgement, publicCityNote, triage } from './schema';

let t: Awaited<ReturnType<typeof startMigratedDb>>;
beforeAll(async () => {
  t = await startMigratedDb();
});
afterAll(async () => t?.stop());

async function note(
  status: (typeof cityNote.$inferInsert)['status'],
  extra: Partial<typeof cityNote.$inferInsert> = {},
) {
  const id = randomUUID();
  await t.db.insert(cityNote).values({
    id,
    status,
    capturedAt: new Date('2026-11-30T10:00:00Z'),
    location: { x: 23.7348, y: 37.9838 },
    locationDevice: { x: 23.7349, y: 37.9839 },
    accuracyM: 8,
    locationSource: 'device',
    originalExt: 'jpg',
    ...extra,
  });
  const [j] = await t.db
    .insert(judgement)
    .values({
      noteId: id,
      model: 'claude-sonnet-5-5',
      promptVersion: 'l2-v1',
      taxonomyVersion: 'v1',
      observation: 'private observation',
      category: 'other',
      severity: 'hazard',
      ridiculousness: 'notable',
      caption: { el: 'Λακούβα', en: 'Pothole' },
      joke: { el: 'αστείο', en: 'joke' },
      confidence: 'high',
    })
    .returning();
  const [tr] = await t.db
    .insert(triage)
    .values({
      noteId: id,
      model: 'jev-1.14.0',
      calibrated: true,
      promptVersion: 'l1-v1',
      taxonomyVersion: 'v1',
      attributes: { 'on-sidewalk': 'yes', 'vehicle-involved': 'no' },
      confidences: { problem_visible: 0.97 },
    })
    .returning();
  await t.db
    .update(cityNote)
    .set({ currentJudgementId: j!.id, currentTriageId: tr!.id })
    .where(eq(cityNote.id, id));
  return id;
}

describe('first migration', () => {
  it('installs postgis, pg_trgm and unaccent', async () => {
    const res = await t.pool.query(
      `select extname from pg_extension where extname in ('postgis','pg_trgm','unaccent') order by 1`,
    );
    expect(res.rows.map((r) => r.extname)).toEqual(['pg_trgm', 'postgis', 'unaccent']);
  });

  it('stores Locations as SRID 4326 points', async () => {
    const res = await t.pool.query(
      `select srid, type from geometry_columns where f_table_name = 'city_note' order by f_geometry_column`,
    );
    expect(res.rows).toEqual([
      { srid: 4326, type: 'POINT' },
      { srid: 4326, type: 'POINT' },
      { srid: 4326, type: 'POINT' },
    ]);
  });
});

describe('public_city_note view', () => {
  it('shows published City Notes and hides needs-review, failed and Hidden ones', async () => {
    const published = await note('published');
    const review = await note('needs-review');
    const failed = await note('failed');
    const hidden = await note('published', { hiddenAt: new Date() });

    const rows = await t.db.select({ id: publicCityNote.id }).from(publicCityNote);
    const ids = rows.map((r) => r.id);
    expect(ids).toContain(published);
    expect(ids).not.toContain(review);
    expect(ids).not.toContain(failed);
    expect(ids).not.toContain(hidden);
  });

  it('resolves Overrides and keeps the generated value stored', async () => {
    const id = await note('published', {
      overrideCategory: 'bad-parking',
      overrideAttributes: { 'vehicle-involved': 'yes' },
    });
    const [row] = await t.db.select().from(publicCityNote).where(eq(publicCityNote.id, id));
    expect(row!.category).toBe('bad-parking');
    expect(row!.severity).toBe('hazard');
    expect(row!.attributes).toEqual({ 'on-sidewalk': 'yes', 'vehicle-involved': 'yes' });
    expect(row!.lon).toBeCloseTo(23.7348);

    const [gen] = await t.db
      .select({ category: judgement.category })
      .from(judgement)
      .where(eq(judgement.noteId, id));
    expect(gen!.category).toBe('other');
  });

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

  it('rejects a Remark over 500 characters', async () => {
    await expect(note('uploaded', { remark: 'x'.repeat(501) })).rejects.toThrow();
  });
});
