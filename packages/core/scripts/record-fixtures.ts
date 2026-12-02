// @feature City Note Analysis (city-note-analysis)
// @feature City Configuration (city-configuration)
// Records real model responses for the adapter contract tests.
//   pnpm --filter @city-notes/core exec tsx scripts/record-fixtures.ts <photo-dir>
// Costs real money (Jev credits, Anthropic tokens). Reads keys from the repo-root .env.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  createAnthropicClient,
  createHaikuTriage,
  createSonnetJudge,
} from '../src/analysis/anthropic';
import { createJevTriage } from '../src/analysis/jev';
import { resolveCity } from '../src/city';

const root = path.resolve(import.meta.dirname, '../../..');
const env = Object.fromEntries(
  readFileSync(path.join(root, '.env'), 'utf8')
    .split('\n')
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [
      l.slice(0, l.indexOf('=')),
      l
        .slice(l.indexOf('=') + 1)
        .replace(/\s+#.*$/, '')
        .trim(),
    ]),
);
const city = resolveCity(env.CITY);
const outDir = path.resolve(import.meta.dirname, '../src/analysis/__fixtures__');
const photoDir = process.argv[2];
if (!photoDir) throw new Error('usage: record-fixtures.ts <photo-dir>');

/** Saves every response of one adapter call as [{status, body}, ...] in call order. */
function capturing(name: string): typeof fetch {
  const calls: { status: number; body: unknown }[] = [];
  return async (input, init) => {
    const res = await fetch(input, init);
    const text = await res.clone().text();
    calls.push({ status: res.status, body: JSON.parse(text) });
    writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(calls, null, 2));
    return res;
  };
}

let total = 0;
for (const file of readdirSync(photoDir).filter((f) => f.endsWith('.jpg'))) {
  const name = file.replace(/\.jpg$/, '');
  const jpeg = await sharp(path.join(photoDir, file))
    .rotate()
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toBuffer();

  const jev = createJevTriage({
    endpoint: env.JEV_BASE_URL!,
    apiKey: env.JEV_API_KEY!,
    model: env.L1_MODEL!,
    fetchImpl: capturing(`${name}.jev`),
  });
  const t = await jev.triage({ jpeg });
  console.log(
    `${name} jev   problem=${t.problemVisible} family=${t.family} conf=${t.confidences.family?.toFixed(2)} $${t.costUsd.toFixed(5)}`,
  );

  const haiku = createHaikuTriage({
    client: createAnthropicClient(env.ANTHROPIC_API_KEY!, capturing(`${name}.haiku`)),
    model: env.L1_FALLBACK_MODEL!,
    city,
  });
  const h = await haiku.triage({ jpeg });
  console.log(
    `${name} haiku problem=${h.problemVisible} family=${h.family} $${h.costUsd.toFixed(5)}`,
  );

  const sonnet = createSonnetJudge({
    client: createAnthropicClient(env.ANTHROPIC_API_KEY!, capturing(`${name}.sonnet`)),
    model: env.L2_MODEL!,
    city,
  });
  const j = await sonnet.judge({ jpeg });
  console.log(
    `${name} sonnet ${j.output.category} ${j.output.severity}/${j.output.ridiculousness} conf=${j.output.confidence} $${j.costUsd.toFixed(5)}`,
  );
  for (const l of city.languages)
    console.log(`   ${l}: ${j.output.caption[l]} | ${j.output.joke[l]}`);
  total += t.costUsd + h.costUsd + j.costUsd;
}
console.log(`total ≈ $${total.toFixed(4)}`);
