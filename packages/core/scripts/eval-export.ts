// @feature Analysis Evaluation (analysis-evaluation)
// Exports an Evaluation Set from City Notes: published, not Hidden, with a current Judgement. The
// analysis photo goes to photos/<id>.jpg, and labels.yaml gets one entry per City Note not in it
// yet. Existing entries, and every edit the Owner made to them, are left as they are.
//   pnpm eval:export [--city athens] [--dir eval-sets] [--database-url ...] [--s3-endpoint ...]
// Free to run: it only reads the database and the photos bucket. Defaults are the local stack's
// published ports (the root .env, compose hosts mapped as run-sample.ts does). For a restored
// backup, pass --database-url and the --s3-* flags. Writes nothing to the database or the bucket.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { createDb } from '../src/db';
import { cityNote, judgement, triage } from '../src/db/schema';
import { mergeLabels, parseLabels, type EvalCase } from '../src/eval/labels';
import { createStorage, analysisJpegKey } from '../src/storage';
import { readHostEnv } from '../src/testing/env-file';
import { ATTRIBUTE_IDS, CATEGORY_IDS } from '../src/taxonomy';

// Defaults: the local stack as the root .env describes it, with compose hosts mapped to the
// published ports on this machine (the same as run-sample.ts). Flags override each of them.
const envPath = path.resolve(import.meta.dirname, '../../../.env');
const dev = existsSync(envPath) ? readHostEnv(envPath) : {};

const { values: a } = parseArgs({
  options: {
    city: { type: 'string', default: process.env.CITY ?? 'athens' },
    dir: { type: 'string', default: path.resolve(import.meta.dirname, '../../../eval-sets') },
    'database-url': {
      type: 'string',
      default: dev.DATABASE_URL ?? 'postgres://city_notes:city_notes@localhost:5432/city_notes',
    },
    's3-endpoint': { type: 'string', default: dev.S3_ENDPOINT ?? 'http://localhost:9000' },
    's3-bucket': { type: 'string', default: dev.S3_BUCKET_PHOTOS ?? 'city-notes-photos' },
    's3-access-key-id': { type: 'string', default: dev.S3_ACCESS_KEY_ID ?? 'city-notes-s3' },
    's3-secret-access-key': {
      type: 'string',
      default: dev.S3_SECRET_ACCESS_KEY ?? 'city-notes-s3-secret',
    },
    's3-region': { type: 'string', default: dev.S3_REGION ?? 'fsn1' },
  },
});

const setDir = path.resolve(a.dir!, a.city!);
const labelsPath = path.join(setDir, 'labels.yaml');
const labelsText = existsSync(labelsPath) ? readFileSync(labelsPath, 'utf8') : '';
const have = new Set(parseLabels(labelsText).map((c) => c.id));

const { db, pool } = createDb(a['database-url']!, { max: 2 });
const host = new URL(a['s3-endpoint']!).hostname;
const storage = createStorage({
  S3_ENDPOINT: a['s3-endpoint']!,
  S3_REGION: a['s3-region']!,
  S3_ACCESS_KEY_ID: a['s3-access-key-id']!,
  S3_SECRET_ACCESS_KEY: a['s3-secret-access-key']!,
  S3_BUCKET_PHOTOS: a['s3-bucket']!,
  S3_FORCE_PATH_STYLE: host === 'localhost' || host === '127.0.0.1',
});

const rows = await db
  .select({
    id: cityNote.id,
    remark: cityNote.remark,
    overrideCategory: cityNote.overrideCategory,
    overrideAttributes: cityNote.overrideAttributes,
    category: judgement.category,
    attributes: triage.attributes,
  })
  .from(cityNote)
  .innerJoin(judgement, eq(judgement.id, cityNote.currentJudgementId))
  .leftJoin(triage, eq(triage.id, cityNote.currentTriageId))
  .where(
    and(
      eq(cityNote.status, 'published'),
      isNull(cityNote.hiddenAt),
      isNotNull(cityNote.currentJudgementId),
    ),
  )
  .orderBy(cityNote.capturedAt);

mkdirSync(path.join(setDir, 'photos'), { recursive: true });
const incoming: EvalCase[] = [];
let skipped = 0;
for (const r of rows) {
  if (have.has(r.id)) continue;
  const known = (o: Record<string, string> | null | undefined) =>
    Object.fromEntries(
      Object.entries(o ?? {}).filter(([k]) => (ATTRIBUTE_IDS as readonly string[]).includes(k)),
    );
  if (!(CATEGORY_IDS as readonly string[]).includes(r.category)) {
    console.warn(`skip ${r.id}: Category "${r.category}" is not in the current Taxonomy`);
    skipped++;
    continue;
  }
  const jpeg = await storage.getBuffer(analysisJpegKey(r.id));
  if (!jpeg) {
    console.warn(`skip ${r.id}: no analysis photo in the bucket`);
    skipped++;
    continue;
  }
  writeFileSync(path.join(setDir, 'photos', `${r.id}.jpg`), jpeg);
  const stored = { category: r.category, attributes: known(r.attributes) };
  const overridden = r.overrideAttributes ?? {};
  incoming.push({
    id: r.id,
    source: 'city-note',
    photo: `photos/${r.id}.jpg`,
    ...(r.remark ? { remark: r.remark } : {}),
    category: (r.overrideCategory ?? r.category) as EvalCase['category'],
    attributes: { ...stored.attributes, ...known(overridden) } as EvalCase['attributes'],
    checked: Boolean(r.overrideCategory) || Object.keys(overridden).length > 0,
    stored: stored as EvalCase['stored'],
  });
}

const merged = mergeLabels(labelsText, incoming);
writeFileSync(labelsPath, merged.text);
const cases = parseLabels(merged.text);
console.log(
  `${a.city}: ${merged.added.length} added, ${have.size} already there, ${skipped} skipped; ` +
    `${cases.length} Cases (${cases.filter((c) => c.checked).length} checked) in ${labelsPath}`,
);
await pool.end();
