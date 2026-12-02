// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// The Analysis pipeline against real Postgres/PostGIS, S3 and Redis, with stub models.
import { athens } from '../testing/cities';
import { randomUUID } from 'node:crypto';
import { DelayedError, QueueEvents } from 'bullmq';
import { eq, sql } from 'drizzle-orm';
import sharp from 'sharp';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  ModelError,
  type JudgeModel,
  type JudgementOutput,
  type TriageModel,
  type TriageResult,
} from '../analysis/types';
import { cityNote, judgement, neighbourhood, triage as triageTable } from '../db/schema';
import { seedPlaces } from '../places-seed';
import {
  createAnalysisQueue,
  createGeocodeQueue,
  enqueueStage,
  stageJobId,
  type AnalysisQueue,
  type GeocodeQueue,
  type Stage,
} from '../queues';
import { analysisJpegKey, originalKey, variantKey } from '../storage';
import { ATTRIBUTE_IDS } from '../taxonomy';
import { startMigratedDb } from '../testing/postgres';
import { testPhoto } from '../testing/photos';
import { startRedis } from '../testing/redis';
import { startS3 } from '../testing/s3';
import type { PipelineDeps, StageContext } from './context';
import { createAnalysisWorker, retryAnalysis, runStage, sweep } from './flow';
import { l2CapKey } from './judge';
import { L1_SKIP_MODEL } from './triage';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;
let s3: Awaited<ReturnType<typeof startS3>>;
let rd: Awaited<ReturnType<typeof startRedis>>;
let queue: AnalysisQueue;
let geocodeQueue: GeocodeQueue;

beforeAll(async () => {
  [pg, s3, rd] = await Promise.all([startMigratedDb(), startS3(), startRedis()]);
  await seedPlaces(pg.pool, athens());
  queue = createAnalysisQueue({ url: rd.url, maxRetriesPerRequest: null });
  geocodeQueue = createGeocodeQueue({ url: rd.url, maxRetriesPerRequest: null });
});
afterAll(async () => {
  await queue?.close();
  await geocodeQueue?.close();
  await Promise.all([pg?.stop(), s3?.stop(), rd?.stop()]);
});
beforeEach(async () => {
  await queue.obliterate({ force: true });
  await rd.redis.del(l2CapKey(new Date()));
});

// ---- stub models -----------------------------------------------------------------------------

const attrs = Object.fromEntries(ATTRIBUTE_IDS.map((a) => [a, 'no'])) as TriageResult['attributes'];

function triageResult(over: Partial<TriageResult> = {}): TriageResult {
  return {
    model: 'stub-jev',
    calibrated: true,
    problemVisible: true,
    family: 'road-surface',
    attributes: attrs,
    facesVisible: false,
    platesVisible: false,
    confidences: { problem_visible: 0.97, family: 0.95 },
    raw: { stub: true },
    usage: { inputTokens: 10, outputTokens: 0, credits: 2 },
    costUsd: 0.0002,
    ...over,
  };
}

const goodOutput: JudgementOutput = {
  observation: 'A deep pothole in the asphalt.',
  category: 'pothole',
  severity: 'hazard',
  ridiculousness: 'notable',
  caption: { el: 'Λακούβα στον δρόμο.', en: 'Pothole in the road.' },
  joke: {
    el: 'Η λακούβα έχει πια δική της ταχυδρομική διεύθυνση.',
    en: 'The pothole now has its own postcode.',
  },
  confidence: 'high',
  remark_conflict: false,
  unclassifiable_reason: null,
};

type Script<T> = Array<T | ModelError>;

function scripted<T>(script: Script<T>) {
  const calls: number[] = [];
  return {
    calls,
    next(): T {
      calls.push(Date.now());
      const step = script.length > 1 ? script.shift()! : script[0]!;
      if (step instanceof ModelError) throw step;
      return step;
    },
  };
}

function stubL1(script: Script<TriageResult>) {
  const s = scripted(script);
  const m: TriageModel & { calls: number[] } = {
    id: 'stub-jev',
    calls: s.calls,
    triage: async () => s.next(),
  };
  return m;
}

function stubL2(script: Script<JudgementOutput>) {
  const s = scripted(script);
  const m: JudgeModel & { calls: number[] } = {
    id: 'stub-sonnet',
    calls: s.calls,
    judge: async () => ({
      model: 'stub-sonnet',
      output: s.next(),
      raw: { stub: true },
      usage: { inputTokens: 1000, outputTokens: 200 },
      costUsd: 0.006,
    }),
  };
  return m;
}

const revalidated: string[][] = [];
function deps(over: Partial<PipelineDeps> = {}): PipelineDeps {
  return {
    db: pg.db,
    city: athens(),
    storage: s3.storage,
    redis: rd.redis,
    queue,
    geocodeQueue,
    l1: stubL1([triageResult()]),
    l1Fallback: null,
    l2: stubL2([goodOutput]),
    config: { l1High: 0.85, l1Low: 0.6, l2DailyCap: 100, l1BackoffMs: 1 },
    revalidate: async (tags) => {
      revalidated.push(tags);
    },
    ...over,
  };
}

const ctx = (over: Partial<StageContext> = {}): StageContext => ({
  run: null,
  isLastAttempt: false,
  delayUntil: async () => {
    throw new DelayedError();
  },
  ...over,
});

// Syntagma Square, inside the City of Athens.
const SYNTAGMA = { lon: 23.7348, lat: 37.9755 };

async function createNote(
  opts: { photo?: Buffer; lon?: number; lat?: number; capturedAt?: Date; remark?: string } = {},
) {
  const id = randomUUID();
  const photo = opts.photo ?? (await testPhoto(1));
  await s3.storage.put(originalKey(id, 'jpg'), photo, 'image/jpeg');
  await pg.db.insert(cityNote).values({
    id,
    status: 'uploaded',
    capturedAt: opts.capturedAt ?? new Date(),
    location: { x: opts.lon ?? SYNTAGMA.lon, y: opts.lat ?? SYNTAGMA.lat },
    locationSource: 'device',
    originalExt: 'jpg',
    remark: opts.remark ?? null,
  });
  return id;
}

const noteRow = async (id: string) =>
  (await pg.db.select().from(cityNote).where(eq(cityNote.id, id)))[0]!;

/** Run stages in-process, following `next`, until the flow stops. */
async function runAll(d: PipelineDeps, id: string, from: Stage = 'ingest') {
  const seen: Stage[] = [];
  let stage: Stage | null = from;
  while (stage) {
    seen.push(stage);
    await runStage(d, stage, { noteId: id }, ctx());
    const waiting = await queue.getJobs(['waiting']);
    const job = waiting.find((j) => j.data.noteId === id);
    stage = (job?.name as Stage) ?? null;
    await job?.remove();
  }
  return seen;
}

// ---- 6.3 flow and sweep ----------------------------------------------------------------------

describe('queue and sweep', () => {
  it('adding the same stage job twice yields one job', async () => {
    const id = randomUUID();
    await enqueueStage(queue, id, 'ingest');
    await enqueueStage(queue, id, 'ingest');
    expect(await queue.getJobCountByTypes('waiting')).toBe(1);
    expect((await queue.getJob(stageJobId(id, 'ingest')))?.data).toEqual({ noteId: id, run: null });
  });

  it('requeues a City Note stuck in analysing whose job was lost', async () => {
    const id = await createNote();
    await runStage(deps(), 'ingest', { noteId: id }, ctx()); // ingested, triage queued
    await queue.obliterate({ force: true }); // the queue loses the job
    await pg.db
      .update(cityNote)
      .set({ statusChangedAt: sql`now() - interval '20 minutes'` })
      .where(eq(cityNote.id, id));

    const { requeued } = await sweep({ db: pg.db, queue, geocodeQueue });
    expect(requeued).toEqual([id]);
    const run = (await noteRow(id)).analysisRun!;
    expect(run).toMatch(/^s/);
    const job = await queue.getJob(stageJobId(id, 'triage', run));
    expect(job?.data).toEqual({ noteId: id, run });

    // A second sweep straight away leaves it alone (fresh status time, live job).
    expect((await sweep({ db: pg.db, queue, geocodeQueue })).requeued).toEqual([]);
  });

  it('leaves a stuck City Note alone while its job is delayed (backoff or daily cap)', async () => {
    const id = await createNote();
    await queue.add(
      'ingest',
      { noteId: id, run: null },
      { jobId: stageJobId(id, 'ingest'), delay: 3_600_000 },
    );
    await pg.db
      .update(cityNote)
      .set({ status: 'analysing', statusChangedAt: sql`now() - interval '40 minutes'` })
      .where(eq(cityNote.id, id));
    expect((await sweep({ db: pg.db, queue, geocodeQueue })).requeued).not.toContain(id);
  });

  it('ignores jobs from an older run', async () => {
    const id = await createNote();
    await pg.db.update(cityNote).set({ analysisRun: 'r2' }).where(eq(cityNote.id, id));
    expect(await runStage(deps(), 'ingest', { noteId: id, run: null }, ctx())).toBe('stale');
    expect((await noteRow(id)).ingestedAt).toBeNull();
  });
});

// ---- 6.4 ingest ------------------------------------------------------------------------------

describe('ingest (L0)', () => {
  it('stores EXIF-free variants and the analysis JPEG, and records place and phash', async () => {
    const id = await createNote();
    await runStage(deps(), 'ingest', { noteId: id }, ctx());
    const n = await noteRow(id);
    expect(n.status).toBe('analysing');
    expect(n.ingestedAt).not.toBeNull();
    expect(n.phash).not.toBeNull();
    expect(n.qualityFlags).toEqual([]);
    expect(n.neighbourhoodId).not.toBeNull();
    for (const w of [320, 800, 1600]) {
      const m = await sharp((await s3.storage.getBuffer(variantKey(id, w)))!).metadata();
      expect([m.format, m.width, m.exif]).toEqual(['webp', w, undefined]);
    }
    expect(await s3.storage.exists(analysisJpegKey(id))).toBe(true);
    expect(await queue.getJob(stageJobId(id, 'triage'))).toBeDefined();
  });

  it('links a near-identical photo 5 m away to the earlier City Note, not a different one', async () => {
    const first = await createNote({
      photo: await testPhoto(7),
      capturedAt: new Date(Date.now() - 60_000),
    });
    // ~5 m north (1e-5 deg latitude is about 1.1 m).
    const second = await createNote({
      photo: await testPhoto(7, { brightness: 1.04, quality: 70 }),
      lat: SYNTAGMA.lat + 0.000045,
    });
    const other = await createNote({ photo: await testPhoto(11), lat: SYNTAGMA.lat + 0.00003 });
    const far = await createNote({ photo: await testPhoto(7), lat: SYNTAGMA.lat + 0.001 }); // ~110 m
    for (const id of [first, second, other, far])
      await runStage(deps(), 'ingest', { noteId: id }, ctx());
    expect((await noteRow(first)).duplicateOf).toBeNull();
    expect((await noteRow(second)).duplicateOf).toBe(first);
    expect((await noteRow(other)).duplicateOf).toBeNull();
    expect((await noteRow(far)).duplicateOf).toBeNull();
  });

  it('sends an undecodable photo to review', async () => {
    const id = await createNote({ photo: Buffer.from('definitely not a jpeg') });
    await runStage(deps(), 'ingest', { noteId: id }, ctx());
    expect(await noteRow(id)).toMatchObject({
      status: 'needs-review',
      reviewReason: 'unreadable_photo',
    });
  });
});

// ---- 6.6 triage ------------------------------------------------------------------------------

describe('triage (L1)', () => {
  it('a confident "no problem" goes to review as unclassifiable without calling L2', async () => {
    const id = await createNote();
    const l2 = stubL2([goodOutput]);
    const d = deps({
      l1: stubL1([
        triageResult({
          problemVisible: false,
          family: 'none',
          confidences: { problem_visible: 0.93, family: 0.9 },
        }),
      ]),
      l2,
    });
    expect(await runAll(d, id)).toEqual(['ingest', 'triage', 'settle']);
    expect(l2.calls).toHaveLength(0);
    const n = await noteRow(id);
    expect(n).toMatchObject({ status: 'needs-review', reviewReason: 'no_problem_visible' });
    const [j] = await pg.db.select().from(judgement).where(eq(judgement.id, n.currentJudgementId!));
    expect(j).toMatchObject({ model: L1_SKIP_MODEL, category: 'unclassifiable', costUsd: 0 });
  });

  it('an unsure "no problem" still goes to L2', async () => {
    const id = await createNote();
    const l2 = stubL2([goodOutput]);
    const d = deps({
      l1: stubL1([
        triageResult({
          problemVisible: false,
          family: 'none',
          confidences: { problem_visible: 0.55, family: 0.4 },
        }),
      ]),
      l2,
    });
    expect(await runAll(d, id)).toEqual(['ingest', 'triage', 'judge', 'settle']);
    expect(l2.calls).toHaveLength(1);
    // L1 said "none", L2 said pothole: the layers disagree.
    expect(await noteRow(id)).toMatchObject({
      status: 'needs-review',
      reviewReason: 'layer_disagreement',
    });
  });

  it('uses the fallback when the primary fails, and records which model answered', async () => {
    const id = await createNote();
    const d = deps({
      l1: stubL1([new ModelError('transient', 'jev down')]),
      l1Fallback: {
        id: 'stub-haiku',
        triage: async () => triageResult({ model: 'stub-haiku', calibrated: false }),
      },
    });
    await runAll(d, id);
    const n = await noteRow(id);
    const [t] = await pg.db
      .select()
      .from(triageTable)
      .where(eq(triageTable.id, n.currentTriageId!));
    expect(t).toMatchObject({ model: 'stub-haiku', calibrated: false });
    expect(n.status).toBe('published');
  });

  it('when L1 cannot run at all on the last attempt, L2 still runs and L3 says not_checked', async () => {
    const id = await createNote();
    await runStage(deps(), 'ingest', { noteId: id }, ctx());
    const d = deps({ l1: stubL1([new ModelError('transient', 'down')]) });
    await expect(runStage(d, 'triage', { noteId: id }, ctx())).rejects.toThrow('down');
    await runStage(d, 'triage', { noteId: id }, ctx({ isLastAttempt: true }));
    await runStage(d, 'judge', { noteId: id }, ctx());
    await runStage(d, 'settle', { noteId: id }, ctx());
    expect(await noteRow(id)).toMatchObject({
      status: 'needs-review',
      reviewReason: 'not_checked',
      agreement: 'not_checked',
    });
  });

  it('never pays twice for a stored Triage', async () => {
    const id = await createNote();
    const l1 = stubL1([triageResult()]);
    const d = deps({ l1 });
    await runStage(d, 'ingest', { noteId: id }, ctx());
    await runStage(d, 'triage', { noteId: id }, ctx());
    await runStage(d, 'triage', { noteId: id }, ctx());
    expect(l1.calls).toHaveLength(1);
  });
});

// ---- 6.7 judge -------------------------------------------------------------------------------

describe('judge (L2)', () => {
  it('retries invalid output once, then sends the City Note to review with the raw output stored', async () => {
    const id = await createNote();
    const bad = new ModelError('invalid-output', 'schema mismatch', {
      raw: { category: 'spaceship' },
    });
    const l2 = stubL2([bad]);
    await runAll(deps({ l2 }), id);
    expect(l2.calls).toHaveLength(2);
    const n = await noteRow(id);
    expect(n).toMatchObject({ status: 'needs-review', reviewReason: 'invalid_output' });
    const [j] = await pg.db.select().from(judgement).where(eq(judgement.id, n.currentJudgementId!));
    expect(j!.errorClass).toBe('invalid-output');
    expect(j!.raw).toMatchObject({ raw: { category: 'spaceship' } });
  });

  it('recovers when the retry returns valid output', async () => {
    const id = await createNote();
    const l2 = stubL2([new ModelError('invalid-output', 'bad'), goodOutput]);
    await runAll(deps({ l2 }), id);
    expect(l2.calls).toHaveLength(2);
    expect((await noteRow(id)).status).toBe('published');
  });

  it('passes the Remark and Neighbourhood to L2 and routes a Remark conflict to review', async () => {
    const id = await createNote({ remark: 'Μια τέλεια λεία άσφαλτος' });
    let seen: unknown;
    const l2: JudgeModel = {
      id: 'stub-sonnet',
      judge: async (input) => {
        seen = { remark: input.remark, nb: input.neighbourhood };
        return {
          model: 'stub-sonnet',
          output: { ...goodOutput, remark_conflict: true },
          raw: {},
          usage: { inputTokens: 1, outputTokens: 1 },
          costUsd: 0,
        };
      },
    };
    await runAll(deps({ l2 }), id);
    const [nb] = await pg.db
      .select({ names: neighbourhood.names })
      .from(neighbourhood)
      .where(eq(neighbourhood.id, (await noteRow(id)).neighbourhoodId!));
    expect(seen).toMatchObject({ remark: 'Μια τέλεια λεία άσφαλτος', nb: nb!.names });
    expect(await noteRow(id)).toMatchObject({
      status: 'needs-review',
      reviewReason: 'remark_conflict',
    });
  });
});

// ---- 6.8 settle ------------------------------------------------------------------------------

describe('settle (L3)', () => {
  it('publishes when the layers agree and asks the web app to revalidate', async () => {
    const id = await createNote();
    revalidated.length = 0;
    expect(await runAll(deps(), id)).toEqual(['ingest', 'triage', 'judge', 'settle']);
    const n = await noteRow(id);
    expect(n).toMatchObject({ status: 'published', reviewReason: null, agreement: 'agree' });
    expect(revalidated).toContainEqual(['city-notes', `city-note-${id}`]);
    const pub = await pg.pool.query(
      "select category, caption ->> 'en' as caption from public_city_note where id = $1",
      [id],
    );
    expect(pub.rows[0]).toEqual({ category: 'pothole', caption: 'Pothole in the road.' });
  });
});

// ---- 6.9 retries, failed, daily cap ----------------------------------------------------------

describe('retries and the daily cap', () => {
  let worker: ReturnType<typeof createAnalysisWorker> | undefined;
  let events: QueueEvents | undefined;
  afterEach(async () => {
    await worker?.close();
    await events?.close();
    worker = undefined;
    events = undefined;
  });

  it('a rate-limit error is retried and the City Note stays analysing', async () => {
    const id = await createNote();
    const d = deps({ l2: stubL2([new ModelError('rate-limit', '429', { retryAfterMs: 1000 })]) });
    await runStage(d, 'ingest', { noteId: id }, ctx());
    await runStage(d, 'triage', { noteId: id }, ctx());
    await expect(runStage(d, 'judge', { noteId: id }, ctx())).rejects.toThrow('429');
    expect((await noteRow(id)).status).toBe('analysing');
  });

  it('5 transient failures make the City Note failed (real worker, fast backoff)', async () => {
    const id = await createNote();
    const l2 = stubL2([new ModelError('transient', 'overloaded')]);
    events = new QueueEvents(queue.name, { connection: { url: rd.url } });
    await events.waitUntilReady();
    worker = createAnalysisWorker(deps({ l2 }), { url: rd.url, maxRetriesPerRequest: null }, 2, {
      retryDelay: () => 20,
    });
    const failed = new Promise<void>((resolve) =>
      events!.on('failed', ({ jobId }) => jobId.includes('_judge_') && resolve()),
    );
    await enqueueStage(queue, id, 'ingest');
    await failed;
    expect(l2.calls).toHaveLength(5);
    expect(await noteRow(id)).toMatchObject({
      status: 'failed',
      reviewReason: 'retries_exhausted:transient',
    });
  });

  it('a full pass through the real worker publishes the City Note', async () => {
    const id = await createNote();
    events = new QueueEvents(queue.name, { connection: { url: rd.url } });
    await events.waitUntilReady();
    worker = createAnalysisWorker(deps(), { url: rd.url, maxRetriesPerRequest: null }, 2);
    const settled = new Promise<void>((resolve) =>
      events!.on('completed', ({ jobId }) => jobId.includes('_settle_') && resolve()),
    );
    await enqueueStage(queue, id, 'ingest');
    await settled;
    expect((await noteRow(id)).status).toBe('published');
  });

  it('over the daily L2 cap the judge job is delayed to the next UTC day, not failed', async () => {
    const id = await createNote();
    const l2 = stubL2([goodOutput]);
    await rd.redis.set(l2CapKey(new Date()), '1');
    events = new QueueEvents(queue.name, { connection: { url: rd.url } });
    await events.waitUntilReady();
    worker = createAnalysisWorker(
      deps({ l2, config: { l1High: 0.85, l1Low: 0.6, l2DailyCap: 1 } }),
      { url: rd.url, maxRetriesPerRequest: null },
      2,
    );
    const delayed = new Promise<number>((resolve) =>
      events!.on(
        'delayed',
        ({ jobId, delay }) => jobId.includes('_judge_') && resolve(Number(delay)),
      ),
    );
    await enqueueStage(queue, id, 'ingest');
    const until = await delayed;
    const tomorrow = new Date();
    tomorrow.setUTCHours(24, 0, 0, 0);
    expect(until).toBeGreaterThanOrEqual(tomorrow.getTime());
    expect(until).toBeLessThan(tomorrow.getTime() + 11 * 60_000);
    expect(l2.calls).toHaveLength(0);
    expect((await noteRow(id)).status).toBe('analysing');
    expect(await rd.redis.get(l2CapKey(new Date()))).toBe('1');
  });
});

// ---- Owner Retry (used by 6.10) --------------------------------------------------------------

describe('retryAnalysis', () => {
  it('re-analyses with a new Judgement and keeps the earlier one', async () => {
    const id = await createNote();
    await runAll(deps(), id);
    const before = await noteRow(id);
    const { run } = (await retryAnalysis(pg.db, queue, id)) as { run: string };
    expect((await noteRow(id)).status).toBe('analysing');
    const job = await queue.getJob(stageJobId(id, 'ingest', run));
    await job!.remove();
    let stage: Stage | null = 'ingest';
    while (stage) {
      await runStage(deps(), stage, { noteId: id, run }, ctx({ run }));
      const next = (await queue.getJobs(['waiting'])).find((j) => j.data.noteId === id);
      stage = (next?.name as Stage) ?? null;
      await next?.remove();
    }
    const after = await noteRow(id);
    expect(after.status).toBe('published');
    expect(after.currentJudgementId).not.toBe(before.currentJudgementId);
    const all = await pg.db.select().from(judgement).where(eq(judgement.noteId, id));
    expect(all).toHaveLength(2);
  });
});
