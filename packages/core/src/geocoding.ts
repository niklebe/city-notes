// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The `geocode` job (design.md D6): look up the street address of a City Note's public Location
// and place it again. It never touches the Status, so an outage of the provider holds nothing
// back. Postgres says what is done: a completed lookup is never repeated for the same point, and
// the sweep queues whatever is still missing.
import { Worker, type ConnectionOptions, type Job } from 'bullmq';
import { and, eq, isNull, lt, or, sql } from 'drizzle-orm';
import type { Db } from './db';
import { cityNote } from './db/schema';
import { GeocoderRateLimitError, type Geocoder } from './geocoder';
import { recomputePlace, type PlaceCity } from './location';
import { cacheTags } from './pipeline/context';
import { enqueueGeocode, GEOCODE_QUEUE, type GeocodeJobData, type GeocodeQueue } from './queues';

/** At most one job per this long, across every worker (each job makes up to two requests). */
export const GEOCODE_LIMITER = { max: 1, duration: 2_500 };
/** How long the queue rests after the provider answers 429. */
export const RATE_LIMIT_PAUSE_MS = 15 * 60_000;
export const SWEEP_LOOKUP_LIMIT = 20;
/** The sweep leaves a City Note alone this long after an attempt. */
export const SWEEP_RETRY_AFTER_MS = 6 * 3600_000;

export type GeocodingDeps = {
  db: Db;
  geocoder: Geocoder;
  city: PlaceCity;
  revalidate: (tags: string[]) => Promise<void>;
};

/**
 * Look up one City Note. `stale` means the pin moved while the provider was answering: the answer
 * belongs to the old point and is dropped.
 */
export async function runGeocode(
  deps: GeocodingDeps,
  noteId: string,
): Promise<'done' | 'already-done' | 'stale' | 'missing'> {
  const asked = await deps.db
    .update(cityNote)
    .set({ geocodeAttemptedAt: sql`now()` })
    .where(and(eq(cityNote.id, noteId), isNull(cityNote.geocodedAt)))
    .returning({ location: cityNote.location });
  if (!asked[0]) {
    const [note] = await deps.db
      .select({ id: cityNote.id })
      .from(cityNote)
      .where(eq(cityNote.id, noteId));
    if (!note) return 'missing';
    // A retry after the answer was stored but the web app could not be told.
    await deps.revalidate(cacheTags(noteId));
    return 'already-done';
  }
  const { x: lon, y: lat } = asked[0].location;
  const answer = await deps.geocoder.reverse(lon, lat);

  const stored = await deps.db.transaction(async (tx) => {
    const updated = await tx
      .update(cityNote)
      .set({
        addressRoadLocal: answer.roadLocal,
        addressRoadLatin: answer.roadLatin,
        addressHouseNumber: answer.houseNumber,
        addressPostcode: answer.postcode,
        geocodedAt: sql`now()`,
        geocodedLocation: { x: lon, y: lat },
        geocodeResult: {
          quarter: answer.quarter,
          neighbourhood: answer.neighbourhood,
          raw: answer.raw,
        },
      })
      .where(
        and(
          eq(cityNote.id, noteId),
          sql`ST_X(${cityNote.location}) = ${lon} and ST_Y(${cityNote.location}) = ${lat}`,
        ),
      )
      .returning({ id: cityNote.id });
    if (!updated[0]) return false;
    await recomputePlace(tx, noteId, deps.city);
    return true;
  });
  if (!stored) return 'stale';
  await deps.revalidate(cacheTags(noteId));
  return 'done';
}

/** Queue lookups for City Notes that still have none, the longest waiting first. */
export async function sweepAddresses(
  deps: { db: Db; geocodeQueue: GeocodeQueue },
  now = new Date(),
) {
  const due = await deps.db
    .select({ id: cityNote.id, location: cityNote.location })
    .from(cityNote)
    .where(
      and(
        isNull(cityNote.geocodedAt),
        or(
          isNull(cityNote.geocodeAttemptedAt),
          lt(cityNote.geocodeAttemptedAt, new Date(now.getTime() - SWEEP_RETRY_AFTER_MS)),
        ),
      ),
    )
    .orderBy(sql`${cityNote.geocodeAttemptedAt} asc nulls first`, cityNote.uploadedAt)
    .limit(SWEEP_LOOKUP_LIMIT);
  for (const n of due) {
    await enqueueGeocode(deps.geocodeQueue, n.id, { lon: n.location.x, lat: n.location.y });
  }
  return { queued: due.map((n) => n.id) };
}

export function createGeocodeWorker(
  deps: GeocodingDeps,
  connection: ConnectionOptions,
  opts: { limiter?: typeof GEOCODE_LIMITER; rateLimitPauseMs?: number } = {},
) {
  const worker: Worker<GeocodeJobData> = new Worker<GeocodeJobData>(
    GEOCODE_QUEUE,
    async (job: Job<GeocodeJobData>) => {
      try {
        return await runGeocode(deps, job.data.noteId);
      } catch (err) {
        if (!(err instanceof GeocoderRateLimitError)) throw err;
        await worker.rateLimit(opts.rateLimitPauseMs ?? RATE_LIMIT_PAUSE_MS);
        throw Worker.RateLimitError();
      }
    },
    { connection, concurrency: 1, limiter: opts.limiter ?? GEOCODE_LIMITER },
  );
  return worker;
}
