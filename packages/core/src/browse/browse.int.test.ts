// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Wall, map and search queries against a migrated PostGIS container.
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote, judgement, triage } from '../db/schema';
import { CATEGORY_LABELS } from '../taxonomy';
import { fixtureCity } from '../testing/cities';
import { startMigratedDb } from '../testing/postgres';
import { EMPTY_FILTERS, parseFilters, type Filters, type WallOrder } from './filters';
import { countWall, getPublicCityNote, listPlaceOptions, listWall, mapFeed } from './queries';

const ZONE = 'Europe/Athens';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
let exarcheia: number;
let plaka: number;

const square = (lon: number, lat: number, d = 0.005) =>
  JSON.stringify({
    type: 'MultiPolygon',
    coordinates: [
      [
        [
          [lon - d, lat - d],
          [lon + d, lat - d],
          [lon + d, lat + d],
          [lon - d, lat + d],
          [lon - d, lat - d],
        ],
      ],
    ],
  });

async function place(slug: string, el: string, en: string, lon: number, lat: number) {
  const r = await pg.pool.query<{ id: number }>(
    `insert into neighbourhood (slug, names, geom, source, source_version)
     values ($1, $2, ST_SetSRID(ST_GeomFromGeoJSON($3), 4326), 'test', '1') returning id`,
    [slug, JSON.stringify({ el, en }), square(lon, lat)],
  );
  return r.rows[0]!.id;
}

type Seed = {
  status?: 'published' | 'needs-review';
  hidden?: boolean;
  category?: string;
  severity?: 'nuisance' | 'hazard' | 'dangerous';
  ridiculousness?: 'mild' | 'notable' | 'legendary';
  captionEl?: string;
  captionEn?: string;
  jokeEn?: string;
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
      joke: { el: 'Αστείο.', en: s.jokeEn ?? 'A joke.' },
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
  exarcheia = await place('exarcheia', 'ΕΞΑΡΧΕΙΑ', 'Exarcheia', 23.736, 37.986);
  plaka = await place('plaka', 'ΠΛΑΚΑ', 'Plaka', 23.729, 37.972);
});
afterAll(async () => pg?.stop());

describe('Category names for search', () => {
  it('category_name holds exactly CATEGORY_LABELS', async () => {
    const rows = (await pg.pool.query('select id, names from category_name')).rows;
    const fromDb = Object.fromEntries(rows.map((r) => [r.id, r.names]));
    expect(fromDb).toEqual(CATEGORY_LABELS);
  });
});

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

  it('runs a combined filter query', async () => {
    const day = (d: string) => new Date(`${d}T12:00:00+03:00`);
    const base: Seed = {
      category: 'unfinished-works',
      severity: 'dangerous',
      nbhd: exarcheia,
      at: [23.736, 37.986],
      capturedAt: day('2026-05-10'),
      attributes: { 'forces-walking-on-road': 'yes' },
    };
    const match = await seed(base);
    const wrongOrigin = await seed({ ...base, category: 'bad-parking' });
    const wrongSeverity = await seed({ ...base, severity: 'hazard' });
    const wrongPlace = await seed({ ...base, nbhd: plaka, at: [23.729, 37.972] });
    const wrongDate = await seed({ ...base, capturedAt: day('2026-07-01') });
    const wrongAttr = await seed({ ...base, attributes: { 'forces-walking-on-road': 'unsure' } });

    const f = parseFilters(
      new URLSearchParams(
        'origin=municipal-made&severity=dangerous&nbhd=exarcheia&attr=forces-walking-on-road' +
          '&from=2026-05-01&to=2026-05-31&bbox=23.73,37.98,23.74,37.99',
      ),
    );
    const got = await ids(f);
    expect(got).toEqual([match]);
    expect(await countWall(pg.db, ZONE, f)).toBe(1);
    for (const other of [wrongOrigin, wrongSeverity, wrongPlace, wrongDate, wrongAttr])
      expect(got).not.toContain(other);

    // The date range is inclusive of the last Athens day (23:30 local on 31 May).
    const lateMay = await seed({ ...base, capturedAt: new Date('2026-05-31T23:30:00+03:00') });
    expect(await ids(f)).toContain(lateMay);
  });

  it('applies Overrides to filters', async () => {
    const id = await seed({ severity: 'nuisance', category: 'pothole' });
    await pg.db
      .update(cityNote)
      .set({ overrideSeverity: 'dangerous', overrideCategory: 'botched-repair' })
      .where(eq(cityNote.id, id));
    expect(await ids({ severity: ['dangerous'], origin: ['municipal-made'] })).toContain(id);
    expect(await ids({ category: ['pothole'] })).not.toContain(id);
  });

  it('orders legendary first by default, then by recency, and pages', async () => {
    const t0 = Date.now() - 86_400_000;
    const mild = await seed({ ridiculousness: 'mild', capturedAt: new Date(t0 + 3000) });
    const legendary = await seed({ ridiculousness: 'legendary', capturedAt: new Date(t0) });
    const notable = await seed({ ridiculousness: 'notable', capturedAt: new Date(t0 + 1000) });
    const f = EMPTY_FILTERS;
    const wall = (await listWall(pg.db, ZONE, f, 'ridiculousness', 0, 500)).items;
    const rank = { legendary: 3, notable: 2, mild: 1 } as const;
    const seq = wall.map((t) => rank[t.ridiculousness!]);
    expect(seq).toEqual([...seq].sort((a, b) => b - a));
    const pos = (id: string) => wall.findIndex((t) => t.id === id);
    expect(pos(legendary)).toBeLessThan(pos(notable));
    expect(pos(notable)).toBeLessThan(pos(mild));

    const newest = (await listWall(pg.db, ZONE, f, 'newest', 0, 500)).items.map((t) => t.id);
    expect(newest.indexOf(mild)).toBeLessThan(newest.indexOf(legendary));

    const p0 = await listWall(pg.db, ZONE, f, 'ridiculousness', 0, 2);
    const p1 = await listWall(pg.db, ZONE, f, 'ridiculousness', 1, 2);
    expect(p0.hasMore).toBe(true);
    expect(p0.items).toHaveLength(2);
    expect(p1.items.map((t) => t.id)).not.toContain(p0.items[0]!.id);
  });

  it('orders by Severity', async () => {
    const f = EMPTY_FILTERS;
    const wall = (await listWall(pg.db, ZONE, f, 'severity', 0, 500)).items;
    const rank = { dangerous: 3, hazard: 2, nuisance: 1 } as const;
    const seq = wall.map((t) => rank[t.severity!]);
    expect(seq).toEqual([...seq].sort((a, b) => b - a));
  });
});

describe('search', () => {
  it('matches Greek text without accents ("λακουβα" finds "λακούβα")', async () => {
    const id = await seed({ captionEl: 'Μια τεράστια λακούβα στη μέση του δρόμου.' });
    expect(await ids({ q: 'λακουβα' })).toContain(id);
    expect(await ids({ q: 'ΛΑΚΟΥΒΑ' })).toContain(id);
  });

  it('combines English search with the Severity filter', async () => {
    const hazard = await seed({
      severity: 'hazard',
      captionEn: 'A scooter parked across the ramp.',
    });
    const nuisance = await seed({
      severity: 'nuisance',
      jokeEn: 'The scooter has found its home.',
    });
    const unrelated = await seed({ severity: 'hazard', captionEn: 'A missing drain cover.' });
    const got = await ids({ q: 'scooter', severity: ['hazard'] });
    expect(got).toContain(hazard);
    expect(got).not.toContain(nuisance);
    expect(got).not.toContain(unrelated);
    expect(await ids({ q: 'scooters' })).toEqual(expect.arrayContaining([hazard, nuisance]));
  });

  it('tolerates small typos', async () => {
    const id = await seed({ captionEn: 'Scaffolding left on the pavement for months.' });
    expect(await ids({ q: 'scafolding' })).toContain(id);
  });

  it('searches Category names, Neighbourhood names and the Remark, in both languages', async () => {
    const id = await seed({
      category: 'hostile-crossing',
      nbhd: plaka,
      remark: 'Ο φανάρι δεν ανάβει ποτέ',
      captionEn: 'Nothing to see.',
      captionEl: 'Τίποτα.',
    });
    expect(await ids({ q: 'hostile crossing' })).toContain(id);
    expect(await ids({ q: 'εχθρικη διαβαση' })).toContain(id);
    expect(await ids({ q: 'plaka' })).toContain(id);
    expect(await ids({ q: 'πλακα' })).toContain(id);
    expect(await ids({ q: 'φαναρι' })).toContain(id);
  });

  it('follows Overrides: an overridden Caption is what gets searched', async () => {
    const id = await seed({ captionEn: 'Original caption about a bench.' });
    await pg.db
      .update(cityNote)
      .set({ overrideCaption: { en: 'Owner text about a flamingo.' } })
      .where(eq(cityNote.id, id));
    expect(await ids({ q: 'flamingo' })).toContain(id);
  });

  it('ranks by relevance when searching', async () => {
    const strong = await seed({ captionEn: 'Bollard bollard bollard everywhere.' });
    const weak = await seed({ captionEn: 'A bench.', remark: 'one bollard nearby' });
    const got = await ids({ q: 'bollard' }, 'relevance');
    expect(got.indexOf(strong)).toBeLessThan(got.indexOf(weak));
  });
});

/** A District or Quarter row, or a Municipality, with the parents given. */
async function area(
  table: 'municipality' | 'district' | 'quarter',
  slug: string,
  el: string,
  en: string,
  parents: Record<string, number> = {},
) {
  const row: Record<string, string | number> = {
    slug,
    names: JSON.stringify({ el, en }),
    source: 'test',
    source_version: '1',
    geom: `SRID=4326;MULTIPOLYGON(((23.69 37.89,23.71 37.89,23.71 37.91,23.69 37.89)))`,
    ...parents,
  };
  const columns = Object.keys(row);
  const res = await pg.pool.query<{ id: number }>(
    `insert into ${table} (${columns.join(', ')})
     values (${columns.map((_, i) => `$${i + 1}`).join(', ')}) returning id`,
    Object.values(row),
  );
  return res.rows[0]!.id;
}

describe('places and addresses', () => {
  let inKolonaki: string;
  let inPiraeus: string;
  let inDistrict: string;

  beforeAll(async () => {
    const athens = await area('municipality', 'athens', 'ΑΘΗΝΑΙΩΝ', 'Athens');
    const piraeus = await area('municipality', 'pireas', 'ΠΕΙΡΑΙΩΣ', 'Pireas');
    const first = await area(
      'district',
      'dk-1',
      '1η Δημοτική Κοινότητα',
      '1st Municipal Community',
      {
        municipality_id: athens,
      },
    );
    const kolonaki = await area('quarter', 'kolonaki', 'ΚΟΛΩΝΑΚΙ', 'Kolonaki', {
      district_id: first,
      municipality_id: athens,
    });
    inKolonaki = await seed({
      muni: athens,
      district: first,
      quarter: kolonaki,
      severity: 'dangerous',
      address: {
        addressRoadLocal: 'Σπύρου Τρικούπη',
        addressRoadLatin: 'Spyrou Trikoupi',
        addressHouseNumber: '12',
        addressPostcode: '106 83',
        geocodeResult: {
          quarter: null,
          neighbourhood: null,
          raw: { local: 'rawsecret', en: null },
        },
      },
    });
    inDistrict = await seed({ muni: athens, district: first, severity: 'nuisance' });
    inPiraeus = await seed({ muni: piraeus, severity: 'dangerous' });
  });

  it.each(['trikoupi', 'τρικουπη', 'Σπύρου Τρικούπη', '106 83', '10683', 'kolonaki', 'κολωνακι'])(
    'finds a City Note by %j',
    async (q) => {
      const got = await ids({ q });
      expect(got).toContain(inKolonaki);
      expect(got).not.toContain(inPiraeus);
    },
  );

  it('finds by Municipality and District names, with filters', async () => {
    expect(await ids({ q: 'pireas' })).toContain(inPiraeus);
    const got = await ids({ q: 'municipal community', severity: ['nuisance'] });
    expect(got).toContain(inDistrict);
    expect(got).not.toContain(inKolonaki);
  });

  it('shows the address and every level publicly, but no raw lookup answer', async () => {
    expect(await getPublicCityNote(pg.db, inKolonaki)).toMatchObject({
      addressRoadLocal: 'Σπύρου Τρικούπη',
      addressRoadLatin: 'Spyrou Trikoupi',
      addressHouseNumber: '12',
      addressPostcode: '106 83',
      municipalitySlug: 'athens',
      districtSlug: 'dk-1',
      quarterSlug: 'kolonaki',
      neighbourhoodSlug: null,
    });
    const view = await pg.pool.query('select * from public_city_note where id = $1', [inKolonaki]);
    expect(JSON.stringify(view.rows[0])).not.toContain('rawsecret');
  });

  it('keeps the address of a City Note that is not public out of search', async () => {
    const address = { addressRoadLocal: 'Μυστική', addressRoadLatin: 'Mystiki' };
    const hidden = await seed({ hidden: true, address });
    const review = await seed({ status: 'needs-review', address });
    const got = await ids({ q: 'mystiki' });
    expect(got).not.toContain(hidden);
    expect(got).not.toContain(review);
  });

  it('adds up places across levels, combined with the other filters', async () => {
    const places = parseFilters(new URLSearchParams('quarter=kolonaki&muni=pireas'));
    expect((await ids(places)).sort()).toEqual([inKolonaki, inPiraeus].sort());
    expect(await ids({ ...places, severity: ['dangerous'], q: 'trikoupi' })).toEqual([inKolonaki]);
    expect(await ids({ district: ['dk-1'], severity: ['nuisance'] })).toEqual([inDistrict]);
    const feed = await mapFeed(pg.db, ZONE, places);
    expect(feed.features.map((f) => f.id).sort()).toEqual([inKolonaki, inPiraeus].sort());
  });

  it('offers only places with published City Notes, each under its parent', async () => {
    await area('municipality', 'empty', 'ΑΔΕΙΟΣ', 'Empty');
    const options = await listPlaceOptions(pg.db, 'en');
    expect(options.municipality.map((o) => o.slug)).toEqual(['athens', 'pireas']);
    expect(options.municipality[0]).toMatchObject({ count: 2, parent: null });
    expect(options.district).toMatchObject([
      { slug: 'dk-1', parent: { slug: 'athens', names: { el: 'ΑΘΗΝΑΙΩΝ', en: 'Athens' } } },
    ]);
    expect(options.quarter).toMatchObject([{ slug: 'kolonaki', parent: { slug: 'dk-1' } }]);
    expect(options.neighbourhood.map((o) => o.slug)).toEqual(
      expect.arrayContaining(['exarcheia', 'plaka']),
    );
    expect(options.neighbourhood.every((o) => o.count > 0 && o.parent === null)).toBe(true);
  });
});

describe('map feed', () => {
  it('returns compact points with Origin and ignores the bbox', async () => {
    const id = await seed({ category: 'illegal-dumping', at: [23.6, 37.9] });
    const feed = await mapFeed(pg.db, ZONE, { ...EMPTY_FILTERS, bbox: [23.7, 37.95, 23.8, 38.0] });
    const f = feed.features.find((x) => x.id === id)!;
    expect(f.geometry.coordinates).toEqual([23.6, 37.9]);
    expect(f.properties).toEqual({
      id,
      origin: 'misuse',
      category: 'illegal-dumping',
      ridiculousness: 'mild',
    });
    expect(Object.keys(f.properties)).toHaveLength(4);
  });
});

describe('a city with English only', () => {
  let one: Awaited<ReturnType<typeof startMigratedDb>>;
  beforeAll(async () => {
    one = await startMigratedDb(fixtureCity());
  });
  afterAll(async () => one?.stop());

  it('searches and shows its one language, with dates in its own time zone', async () => {
    const id = randomUUID();
    await one.db.insert(cityNote).values({
      id,
      status: 'published',
      // 23:30 on 31 May in Springfield, 1 June in Athens.
      capturedAt: new Date('2026-05-31T23:30:00-05:00'),
      location: { x: -89.65, y: 39.8 },
      locationSource: 'device',
      originalExt: 'jpg',
      addressRoadLocal: 'Evergreen Terrace',
      addressRoadLatin: 'Evergreen Terrace',
    });
    const [j] = await one.db
      .insert(judgement)
      .values({
        noteId: id,
        model: 'stub',
        promptVersion: 'p',
        taxonomyVersion: 't',
        category: 'pothole',
        caption: { en: 'Potholes everywhere.' },
        joke: { en: 'A joke.' },
      })
      .returning();
    await one.db.update(cityNote).set({ currentJudgementId: j!.id }).where(eq(cityNote.id, id));
    const found = async (q: string, to?: string) =>
      (
        await listWall(
          one.db,
          'America/Chicago',
          { ...EMPTY_FILTERS, q, ...(to && { to }) },
          'newest',
        )
      ).items.map((t) => t.id);
    for (const q of ['pothole', 'evergreen terraces', 'potole'])
      expect(await found(q), q).toEqual([id]);
    expect(await found('pothole', '2026-05-31')).toEqual([id]);
    expect((await getPublicCityNote(one.db, id))!.caption).toEqual({ en: 'Potholes everywhere.' });
    const names = await one.pool.query("select names from category_name where id = 'pothole'");
    expect(names.rows).toEqual([{ names: { en: 'Pothole' } }]);
  });
});
