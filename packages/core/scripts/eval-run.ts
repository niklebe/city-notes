// @feature Analysis Evaluation (analysis-evaluation)
// @feature City Note Analysis (city-note-analysis)
// An Evaluation Run: every Case of the Evaluation Set through L1 and L2, scored against its
// expected Category and Attributes. Costs real money (Jev credits, Anthropic tokens), bounded by
// --max-usd, and never repeats an answer it already paid for (answers/ in the set folder).
//   pnpm eval:run [--city athens] [--dir eval-sets] [--max-usd 1] [--l1 jev|haiku]
//                 [--l1-model ID] [--l2-model ID] [--compare <run folder>]
// Reads keys and models from the repo-root .env, as the worker does. Writes nothing to the database.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import {
  createAnthropicClient,
  createHaikuTriage,
  createSonnetJudge,
} from '../src/analysis/anthropic';
import { createJevTriage } from '../src/analysis/jev';
import { l1FallbackPromptVersion } from '../src/analysis/prompts';
import { resolveCity } from '../src/city';
import { createFileCache } from '../src/eval/cache';
import { parseLabels } from '../src/eval/labels';
import { renderReport, summarise, type ResultsFile } from '../src/eval/report';
import { runEvaluation, type RunCase } from '../src/eval/run';
import { recordOf } from '../src/eval/score';
import { processPhoto } from '../src/pipeline/image';
import { readHostEnv } from '../src/testing/env-file';
import { L1_PROMPT_VERSION, TAXONOMY_VERSION } from '../src/versions';

const { values: a } = parseArgs({
  options: {
    city: { type: 'string' },
    dir: { type: 'string', default: path.resolve(import.meta.dirname, '../../../eval-sets') },
    'max-usd': { type: 'string', default: '1' },
    l1: { type: 'string', default: 'jev' },
    'l1-model': { type: 'string' },
    'l2-model': { type: 'string' },
    compare: { type: 'string' },
  },
});

const env = {
  ...readHostEnv(path.resolve(import.meta.dirname, '../../../.env')),
  ...process.env,
} as Record<string, string | undefined>;
const need = (name: string) => {
  const v = env[name];
  if (!v) throw new Error(`${name} is not set (root .env)`);
  return v;
};
const city = resolveCity(a.city ?? env.CITY);
const maxUsd = Number(a['max-usd']);
if (!(maxUsd > 0)) throw new Error('--max-usd must be a positive number');
if (a.l1 !== 'jev' && a.l1 !== 'haiku') throw new Error('--l1 must be jev or haiku');

const setDir = path.resolve(a.dir!, city.id);
const labelsPath = path.join(setDir, 'labels.yaml');
if (!existsSync(labelsPath)) throw new Error(`no ${labelsPath}: run pnpm eval:export first`);
const labels = parseLabels(readFileSync(labelsPath, 'utf8'));
if (!labels.length) throw new Error('labels.yaml has no Cases');

// The analysis photo: exported ones are already the worker's JPEG; hand-added originals go
// through the ingest path once, and the result is kept next to the original.
const runCases: RunCase[] = [];
for (const c of labels) {
  const file = path.join(setDir, c.photo);
  let jpeg: Buffer;
  if (c.source === 'hand') {
    const prepared = `${file}.analysis.jpg`;
    if (existsSync(prepared)) jpeg = readFileSync(prepared);
    else {
      jpeg = (await processPhoto(readFileSync(file))).analysisJpeg;
      writeFileSync(prepared, jpeg);
    }
  } else jpeg = readFileSync(file);
  runCases.push({ id: c.id, jpeg, remark: c.remark });
}

const anthropic = createAnthropicClient(need('ANTHROPIC_API_KEY'));
const l2Model = a['l2-model'] ?? env.L2_MODEL ?? 'claude-sonnet-5-5';
const l2 = createSonnetJudge({ client: anthropic, model: l2Model, city });
const l1 =
  a.l1 === 'jev'
    ? {
        model: createJevTriage({
          endpoint: need('JEV_BASE_URL'),
          apiKey: need('JEV_API_KEY'),
          model: a['l1-model'] ?? need('L1_MODEL'),
        }),
        promptVersion: L1_PROMPT_VERSION,
      }
    : {
        model: createHaikuTriage({
          client: anthropic,
          model: a['l1-model'] ?? env.L1_FALLBACK_MODEL ?? 'claude-haiku-5-5',
          city,
        }),
        promptVersion: l1FallbackPromptVersion(city),
      };
const l1High = Number(env.L1_HIGH_CONFIDENCE ?? 0.85);

const outcome = await runEvaluation(
  runCases,
  {
    l1,
    l2,
    l2PromptVersion: l2.promptVersion!,
    taxonomyVersion: TAXONOMY_VERSION,
    l1High,
    cache: createFileCache(path.join(setDir, 'answers')),
    maxUsd,
  },
  (done, n) => console.log(`  ${n}/${runCases.length} ${done.id} ${done.category ?? '-'}`),
);

console.log(
  `${runCases.length} Cases; calls needed: ${outcome.plan.l1Calls} L1 (${l1.model.id}), ${outcome.plan.l2Calls} L2 (${l2.id}); ` +
    `estimate $${outcome.estimateUsd.toFixed(4)}, limit $${maxUsd}`,
);
if (outcome.status === 'refused') {
  console.error(
    `Refused: the estimate is over the limit and no model was called. Raise it with --max-usd ${Math.ceil(outcome.estimateUsd * 10) / 10}.`,
  );
  process.exitCode = 1;
} else {
  const results: ResultsFile = {
    version: 1,
    createdAt: new Date().toISOString(),
    city: city.id,
    taxonomyVersion: TAXONOMY_VERSION,
    models: { l1: l1.model.id, l2: l2.id },
    promptVersions: { l1: l1.promptVersion, l2: l2.promptVersion! },
    l1High,
    spentUsd: outcome.spentUsd,
    estimateUsd: outcome.estimateUsd,
    limitUsd: maxUsd,
    calls: outcome.calls,
    cases: labels.map((c, i) => recordOf(c, outcome.cases[i]!)),
  };

  let previous: ResultsFile | undefined;
  if (a.compare) {
    const dir = existsSync(a.compare) ? a.compare : path.join(setDir, 'runs', a.compare);
    previous = JSON.parse(readFileSync(path.join(dir, 'results.json'), 'utf8')) as ResultsFile;
  }

  const runDir = path.join(setDir, 'runs', results.createdAt.replace(/[:.]/g, '-'));
  mkdirSync(runDir, { recursive: true });
  writeFileSync(path.join(runDir, 'results.json'), JSON.stringify(results, null, 2));
  writeFileSync(path.join(runDir, 'report.md'), renderReport(results, previous));
  console.log(summarise(results));
  console.log(`Report: ${path.join(runDir, 'report.md')}`);
}
