// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The geocode job and the sweep against real Postgres/PostGIS and Redis, with a fake geocoder.
import { athens } from './testing/cities';
import { randomUUID } from 'node:crypto';
import { QueueEvents } from 'bullmq';
import { eq, sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { cityNote } from './db/schema';
import {
  GeocoderError,
  GeocoderRateLimitError,
  type GeocodeAnswer,
  type Geocoder,
} from './geocoder';
import { createGeocodeWorker, runGeocode, sweepAddresses } from './geocoding';
import { moveLocation } from './location';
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

  it('records a point with nothing there as looked up, and never asks again', async () => {
    const id = await insert();
    const { deps, asked } = fake(async () => ({
      ...answer,
      roadLocal: null,
      roadLatin: null,
      houseNumber: null,
      postcode: null,
      neighbourhood: null,
    }));
    expect(await runGeocode(deps, id)).toBe('done');
    expect(await runGeocode(deps, id)).toBe('already-done');
    expect(await read(id)).toMatchObject({ addressRoadLocal: null });
    expect((await read(id)).geocodedAt).not.toBeNull();
    expect(asked).toHaveLength(1);
    expect((await sweepAddresses({ db: pg.db, geocodeQueue: queue })).queued).toEqual([]);
  });

  it('leaves the Status alone when the provider is down', async () => {
    const id = await insert({ status: 'analysing' });
    const { deps } = fake(async () => {
      throw new GeocoderError('geocoder: HTTP 503');
    });
    await expect(runGeocode(deps, id)).rejects.toThrow('503');
    const row = await read(id);
    expect(row).toMatchObject({ status: 'analysing', geocodedAt: null, addressRoadLocal: null });
    expect(row.geocodeAttemptedAt).not.toBeNull();
    expect(revalidated).toEqual([]);
  });

  it('drops an answer for a point the pin has left', async () => {
    const id = await insert();
    const { deps } = fake(async () => {
      await moveLocation(pg.db, athens(), id, { lon: 23.649, lat: 37.9445 }, async () => {});
      return answer;
    });
    expect(await runGeocode(deps, id)).toBe('stale');
    expect(await read(id)).toMatchObject({
      addressRoadLocal: null,
      geocodedAt: null,
      geocodeResult: null,
      neighbourhoodId: null,
    });
  });

  it('tells the web app on a retry when the first attempt could not', async () => {
    const id = await insert();
    const { deps, asked } = fake();
    await expect(
      runGeocode(
        {
          ...deps,
          revalidate: async () => {
            throw new Error('web is down');
          },
        },
        id,
      ),
    ).rejects.toThrow('web is down');
    expect(await runGeocode(deps, id)).toBe('already-done');
    expect(revalidated).toHaveLength(1);
    expect(asked).toHaveLength(1);
  });

  it('ignores a City Note that does not exist', async () => {
    const { deps, asked } = fake();
    expect(await runGeocode(deps, randomUUID())).toBe('missing');
    expect(asked).toEqual([]);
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

  it('rests the queue on 429 without using up an attempt', async () => {
    const id = await insert();
    const { deps, asked } = fake(async () => {
      throw new GeocoderRateLimitError('geocoder: rate limited (429)');
    });
    await enqueueGeocode(queue, id, PIRAEUS);
    worker = createGeocodeWorker(deps, connection());
    await expect.poll(() => queue.getRateLimitTtl(), { timeout: 20_000 }).toBeGreaterThan(600_000);
    await expect.poll(() => queue.getJobCountByTypes('waiting'), { timeout: 5_000 }).toBe(1);
    const job = (await queue.getJob(geocodeJobId(id, PIRAEUS.lon, PIRAEUS.lat)))!;
    expect(job.attemptsMade).toBe(0);
    expect(asked).toHaveLength(1);
    expect((await read(id)).status).toBe('published');
  });
});

describe('address sweep', () => {
  const sweep = (now?: Date) => sweepAddresses({ db: pg.db, geocodeQueue: queue }, now);
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);

  it('queues City Notes without a completed lookup, whatever their Status', async () => {
    const never = await insert({ status: 'failed' });
    const long = await insert({ geocodeAttemptedAt: hoursAgo(7) });
    await insert({ geocodeAttemptedAt: hoursAgo(5) });
    await insert({ geocodedAt: new Date() });
    expect((await sweep()).queued).toEqual([never, long]);
    expect(await queue.getJob(geocodeJobId(never, PIRAEUS.lon, PIRAEUS.lat))).toBeDefined();
    expect(await queue.getJobCountByTypes('waiting')).toBe(2);
  });

  it('queues at most 20 a run', async () => {
    for (let i = 0; i < 23; i++) await insert();
    expect((await sweep()).queued).toHaveLength(20);
    expect(await queue.getJobCountByTypes('waiting')).toBe(20);
  });
});
