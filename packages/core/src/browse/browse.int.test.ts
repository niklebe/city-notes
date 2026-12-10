// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// Wall, map and search queries against a migrated PostGIS container.
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote, judgement, triage } from '../db/schema';

import { startMigratedDb } from '../testing/postgres';
import { EMPTY_FILTERS, type Filters, type WallOrder } from './filters';
import { getPublicCityNote, listWall } from './queries';

const ZONE = 'Europe/Athens';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;

type Seed = {
  status?: 'published' | 'needs-review';
  hidden?: boolean;
  category?: string;
  severity?: 'nuisance' | 'hazard' | 'dangerous';
  ridiculousness?: 'mild' | 'notable' | 'legendary';
  captionEl?: string;
  captionEn?: string;
  remark?: string;
  at?: [number, number];
  nbhd?: number | null;
  muni?: number;
  district?: number;
  quarter?: number;
  address?: Partial<typeof cityNote.$inferInsert>;
  capturedAt?: Date;
  attributes?: Record<string, 'yes' | 'no' | 'unsure'>;
};

async function seed(s: Seed = {}) {
  const id = randomUUID();
  const [lon, lat] = s.at ?? [23.735, 37.975];
  await pg.db.insert(cityNote).values({
    id,
    status: s.status ?? 'published',
    hiddenAt: s.hidden ? new Date() : null,
    capturedAt: s.capturedAt ?? new Date(),
    location: { x: lon, y: lat },
    locationSource: 'device',
    originalExt: 'jpg',
    remark: s.remark ?? null,
    neighbourhoodId: s.nbhd ?? null,
    municipalityId: s.muni ?? null,
    districtId: s.district ?? null,
    quarterId: s.quarter ?? null,
    ...s.address,
  });
  const [t] = await pg.db
    .insert(triage)
    .values({
      noteId: id,
      model: 'stub',
      calibrated: true,
      promptVersion: 'p',
      taxonomyVersion: 't',
      attributes: s.attributes ?? {},
    })
    .returning();
  const [j] = await pg.db
    .insert(judgement)
    .values({
      noteId: id,
      model: 'stub',
      promptVersion: 'p',
      taxonomyVersion: 't',
      category: s.category ?? 'broken-pavement',
      severity: s.severity ?? 'nuisance',
      ridiculousness: s.ridiculousness ?? 'mild',
      caption: { el: s.captionEl ?? 'Σπασμένες πλάκες.', en: s.captionEn ?? 'Broken slabs.' },
      confidence: 'high',
      observation: 'private observation',
    })
    .returning();
  await pg.db
    .update(cityNote)
    .set({ currentTriageId: t!.id, currentJudgementId: j!.id })
    .where(eq(cityNote.id, id));
  return id;
}

const ids = async (f: Partial<Filters>, order: WallOrder = 'newest') =>
  (await listWall(pg.db, ZONE, { ...EMPTY_FILTERS, ...f }, order, 0, 100)).items.map((t) => t.id);

beforeAll(async () => {
  pg = await startMigratedDb();
});
afterAll(async () => pg?.stop());

describe('wall query', () => {
  it('shows only published, not Hidden City Notes, without private fields', async () => {
    const pub = await seed();
    const review = await seed({ status: 'needs-review' });
    const hidden = await seed({ hidden: true });
    const all = await ids({});
    expect(all).toContain(pub);
    expect(all).not.toContain(review);
    expect(all).not.toContain(hidden);
    expect(await getPublicCityNote(pg.db, review)).toBeNull();
    const n = await getPublicCityNote(pg.db, pub);
    expect(n).not.toBeNull();
    expect(JSON.stringify(n)).not.toMatch(/confidence|observation|accuracy/);
  });
});

describe('search', () => {
  it('matches Greek text without accents ("λακουβα" finds "λακούβα")', async () => {
    const id = await seed({ captionEl: 'Μια τεράστια λακούβα στη μέση του δρόμου.' });
    expect(await ids({ q: 'λακουβα' })).toContain(id);
    expect(await ids({ q: 'ΛΑΚΟΥΒΑ' })).toContain(id);
  });
});

describe('places and addresses', () => {
  it('keeps the address of a City Note that is not public out of search', async () => {
    const address = { addressRoadLocal: 'Μυστική', addressRoadLatin: 'Mystiki' };
    const hidden = await seed({ hidden: true, address });
    const review = await seed({ status: 'needs-review', address });
    const got = await ids({ q: 'mystiki' });
    expect(got).not.toContain(hidden);
    expect(got).not.toContain(review);
  });
});
