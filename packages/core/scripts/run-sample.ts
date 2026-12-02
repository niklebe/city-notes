// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// End-to-end Analysis run on a folder of photos against the real models and the compose stack.
// Each photo becomes a City Note around the city's pin start and goes through
// ingest -> triage -> judge -> settle in-process (other jobs in the dev queue are untouched).
// The City Notes are kept so they show up in the Owner review queue.
//   pnpm --filter @city-notes/core exec tsx scripts/run-sample.ts <photo-dir> [--json out.json]
// Costs real money (Jev credits, Anthropic tokens). Reads the repo-root .env.
import { randomUUID } from 'node:crypto';
import { readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DelayedError } from 'bullmq';
import { eq } from 'drizzle-orm';
import { Redis } from 'ioredis';
import sharp from 'sharp';
import {
  createAnthropicClient,
  createHaikuTriage,
  createSonnetJudge,
} from '../src/analysis/anthropic';
import { createJevTriage } from '../src/analysis/jev';
import { resolveCity } from '../src/city';
import { createDb } from '../src/db';
import { prepareDatabase } from '../src/db/prepare';
import { cityNote, judgement, neighbourhood, triage } from '../src/db/schema';
import { parseEnv, workerEnvSchema } from '../src/env';
import type { PipelineDeps } from '../src/pipeline/context';
import { runStage } from '../src/pipeline/flow';
import {
  createAnalysisQueue,
  createGeocodeQueue,
  stageJobId,
  STAGES,
  type Stage,
} from '../src/queues';
import { createStorage, originalKey } from '../src/storage';
import { readHostEnv } from '../src/testing/env-file';

const dotenv = readHostEnv(path.resolve(import.meta.dirname, '../../../.env'));
const env = parseEnv(workerEnvSchema, { ...dotenv, ...process.env });
const photoDir = process.argv[2];
if (!photoDir) throw new Error('usage: run-sample.ts <photo-dir> [--json out.json]');
const jsonOut = process.argv.includes('--json')
  ? process.argv[process.argv.indexOf('--json') + 1]
  : null;

const city = resolveCity(env.CITY);
await prepareDatabase(env.DATABASE_URL, city, {
  migrationsFolder: path.resolve(import.meta.dirname, '../drizzle'),
});
const { db, pool } = createDb(env.DATABASE_URL);
const storage = createStorage(env);
const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const queue = createAnalysisQueue(redis);
const geocodeQueue = createGeocodeQueue(redis);
const anthropic = createAnthropicClient(env.ANTHROPIC_API_KEY);
const deps: PipelineDeps = {
  db,
  city,
  storage,
  redis,
  queue,
  geocodeQueue,
  l1: createJevTriage({ endpoint: env.JEV_BASE_URL, apiKey: env.JEV_API_KEY, model: env.L1_MODEL }),
  l1Fallback: createHaikuTriage({ client: anthropic, model: env.L1_FALLBACK_MODEL, city }),
  l2: createSonnetJudge({ client: anthropic, model: env.L2_MODEL, city }),
  config: {
    l1High: env.L1_HIGH_CONFIDENCE,
    l1Low: env.L1_LOW_CONFIDENCE,
    l2DailyCap: env.L2_DAILY_CAP,
  },
  revalidate: async () => {},
};

// Spread the City Notes ~100 m apart so none counts as a duplicate by place.
const [lon, lat] = city.map.pinStart;
const BASE = { lon, lat };

type Row = Record<string, unknown>;
const results: Row[] = [];
const files = readdirSync(photoDir)
  .filter((f) => /\.jpe?g$/i.test(f))
  .sort();
for (const [i, file] of files.entries()) {
  const id = randomUUID();
  const photo = await sharp(path.join(photoDir, file))
    .rotate()
    .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }) // as the phone does
    .jpeg({ quality: 85 })
    .toBuffer();
  await storage.put(originalKey(id, 'jpg'), photo, 'image/jpeg');
  await db.insert(cityNote).values({
    id,
    capturedAt: new Date(),
    location: { x: BASE.lon + (i % 5) * 0.0012, y: BASE.lat + Math.floor(i / 5) * 0.001 },
    locationSource: 'device',
    accuracyM: 8,
    originalExt: 'jpg',
  });

  const t0 = Date.now();
  let error: string | undefined;
  try {
    for (let stage: Stage | null = 'ingest'; stage;) {
      await runStage(
        deps,
        stage,
        { noteId: id },
        {
          run: null,
          isLastAttempt: true, // one attempt each: a failure shows up as `failed`
          delayUntil: async () => {
            throw new DelayedError();
          },
        },
      );
      const next: Stage | undefined = STAGES[STAGES.indexOf(stage) + 1];
      const job = next ? await queue.getJob(stageJobId(id, next)) : undefined;
      await job?.remove();
      stage = job ? next! : null;
    }
  } catch (err) {
    error = (err as Error).message;
  }

  const [n] = await db
    .select({ note: cityNote, t: triage, j: judgement, nb: neighbourhood.names })
    .from(cityNote)
    .leftJoin(triage, eq(triage.id, cityNote.currentTriageId))
    .leftJoin(judgement, eq(judgement.id, cityNote.currentJudgementId))
    .leftJoin(neighbourhood, eq(neighbourhood.id, cityNote.neighbourhoodId))
    .where(eq(cityNote.id, id));
  const r = {
    file,
    id,
    seconds: Math.round((Date.now() - t0) / 100) / 10,
    status: n!.note.status,
    reason: n!.note.reviewReason,
    agreement: n!.note.agreement,
    flags: n!.note.qualityFlags,
    duplicateOf: n!.note.duplicateOf,
    neighbourhood: n!.nb?.[city.defaultLanguage],
    l1Model: n!.t?.model,
    l1Problem: n!.t?.problemVisible,
    l1Family: n!.t?.family,
    l1FamilyConf: n!.t?.confidences?.family,
    l1Error: n!.t?.errorClass,
    l1Cost: n!.t?.costUsd ?? 0,
    l2Model: n!.j?.model,
    category: n!.j?.category,
    severity: n!.j?.severity,
    ridiculousness: n!.j?.ridiculousness,
    l2Conf: n!.j?.confidence,
    l2Error: n!.j?.errorClass,
    l2Cost: n!.j?.costUsd ?? 0,
    caption: n!.j?.caption,
    joke: n!.j?.joke,
    error,
  };
  results.push(r);
  console.log(
    `${String(i + 1).padStart(2)} ${file.padEnd(44)} ${String(r.status).padEnd(12)} ${String(r.reason ?? '').padEnd(18)} L1 ${r.l1Family ?? r.l1Error} ${r.l1FamilyConf?.toFixed(2) ?? ''} | L2 ${r.category ?? r.l2Error} ${r.l2Conf ?? ''} | $${(r.l1Cost + r.l2Cost).toFixed(4)} ${r.seconds}s${error ? ` ERROR ${error}` : ''}`,
  );
}

const sum = (k: 'l1Cost' | 'l2Cost') => results.reduce((a, r) => a + (r[k] as number), 0);
const by = (k: string) =>
  results.reduce<Record<string, number>>(
    (a, r) => ((a[String(r[k])] = (a[String(r[k])] ?? 0) + 1), a),
    {},
  );
const summary = {
  photos: results.length,
  status: by('status'),
  reasons: by('reason'),
  agreement: by('agreement'),
  l1Models: by('l1Model'),
  costUsd: { l1: sum('l1Cost'), l2: sum('l2Cost'), total: sum('l1Cost') + sum('l2Cost') },
  perNoteUsd: (sum('l1Cost') + sum('l2Cost')) / results.length,
  meanSeconds: results.reduce((a, r) => a + (r.seconds as number), 0) / results.length,
};
console.log(JSON.stringify(summary, null, 2));
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ summary, results }, null, 2));

await Promise.all([queue.close(), geocodeQueue.close()]);
redis.disconnect();
await pool.end();
