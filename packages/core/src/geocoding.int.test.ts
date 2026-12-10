// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The geocode job and the sweep against real Postgres/PostGIS and Redis, with a fake geocoder.
import { athens } from './testing/cities';
import { randomUUID } from 'node:crypto';
import { QueueEvents } from 'bullmq';
import { eq, sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { cityNote } from './db/schema';
import { type GeocodeAnswer, type Geocoder } from './geocoder';
import { createGeocodeWorker, runGeocode } from './geocoding';

import { seedPlaces } from './places-seed';
import { createGeocodeQueue, enqueueGeocode, geocodeJobId, type GeocodeQueue } from './queues';
import { startMigratedDb } from './testing/postgres';
import { startRedis } from './testing/redis';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
let rd: Awaited<ReturnType<typeof startRedis>>;
let queue: GeocodeQueue;
const connection = () => ({ url: rd.url, maxRetriesPerRequest: null });

beforeAll(async () => {
  [pg, rd] = await Promise.all([startMigratedDb(), startRedis()]);
  await seedPlaces(pg.pool, athens());
  queue = createGeocodeQueue(connection());
});
afterAll(async () => {
  await queue?.close();
  await Promise.all([pg?.stop(), rd?.stop()]);
});
const revalidated: string[][] = [];
beforeEach(async () => {
  await queue.obliterate({ force: true });
  await queue.removeRateLimitKey();
  await pg.db.execute(sql`delete from city_note`);
  revalidated.length = 0;
});

const PIRAEUS = { lon: 23.6465, lat: 37.9429 };

const answer: GeocodeAnswer = {
  roadLocal: 'Βασιλέως Γεωργίου Α΄',
  roadLatin: 'Vasileos Georgiou A΄',
  houseNumber: '5',
  postcode: '185 35',
  quarter: null,
  neighbourhood: { local: 'Τερψιθέα', latin: 'Terpsithea' },
  raw: { local: { a: 1 }, en: { a: 2 } },
};

function fake(reverse: Geocoder['reverse'] = async () => answer) {
  const asked: Array<[number, number]> = [];
  return {
    asked,
    deps: {
      db: pg.db,
      city: athens(),
      geocoder: {
        reverse: async (lon: number, lat: number) => {
          asked.push([lon, lat]);
          return reverse(lon, lat);
        },
      },
      revalidate: async (tags: string[]) => void revalidated.push(tags),
    },
  };
}

async function insert(extra: Partial<typeof cityNote.$inferInsert> = {}) {
  const id = randomUUID();
  await pg.db.insert(cityNote).values({
    id,
    status: 'published',
    capturedAt: new Date(),
    location: { x: PIRAEUS.lon, y: PIRAEUS.lat },
    locationSource: 'device',
    originalExt: 'jpg',
    ...extra,
  });
  return id;
}

const read = async (id: string) =>
  (await pg.db.select().from(cityNote).where(eq(cityNote.id, id)))[0]!;

describe('geocode job', () => {
  it('stores the address, places the City Note and refreshes the public cache', async () => {
    const id = await insert();
    const { deps, asked } = fake();
    expect(await runGeocode(deps, id)).toBe('done');
    const row = await read(id);
    expect(row).toMatchObject({
      status: 'published',
      addressRoadLocal: answer.roadLocal,
      addressRoadLatin: answer.roadLatin,
      addressHouseNumber: '5',
      addressPostcode: '185 35',
      geocodedLocation: { x: PIRAEUS.lon, y: PIRAEUS.lat },
      geocodeResult: { neighbourhood: answer.neighbourhood, quarter: null, raw: answer.raw },
    });
    expect(row.geocodedAt).toBeInstanceOf(Date);
    expect(row.geocodeAttemptedAt).toBeInstanceOf(Date);
    expect(row.neighbourhoodId).not.toBeNull();
    expect(row.municipalityId).not.toBeNull();
    expect(asked).toEqual([[PIRAEUS.lon, PIRAEUS.lat]]);
    expect(revalidated).toEqual([['city-notes', `city-note-${id}`]]);
  });
});

describe('geocode worker', () => {
  let worker: ReturnType<typeof createGeocodeWorker> | undefined;
  let events: QueueEvents | undefined;
  afterEach(async () => {
    await worker?.close();
    await events?.close();
  });

  it('runs a queued lookup once and keeps no job behind', async () => {
    const id = await insert();
    events = new QueueEvents(queue.name, { connection: { url: rd.url } });
    await events.waitUntilReady();
    await enqueueGeocode(queue, id, PIRAEUS);
    await enqueueGeocode(queue, id, PIRAEUS);
    expect(await queue.getJobCountByTypes('waiting')).toBe(1);
    const job = (await queue.getJob(geocodeJobId(id, PIRAEUS.lon, PIRAEUS.lat)))!;
    const finished = job.waitUntilFinished(events, 30_000);
    const { deps } = fake();
    worker = createGeocodeWorker(deps, connection());
    await finished;
    expect((await read(id)).addressPostcode).toBe('185 35');
    expect(await queue.getJob(job.id!)).toBeUndefined();
  });
});
