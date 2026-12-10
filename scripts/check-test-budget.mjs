// @feature Platform Infrastructure (platform-infrastructure)
// The test budget: never more than 100 tests. Counts what the runners themselves list, so every
// `it.each` row counts. Listing starts no containers or servers. Raising a cap or the total
// needs the Owner's approval (CLAUDE.md, "Testing").
import { execFileSync } from 'node:child_process';

const TOTAL = 100;
const CAPS = { unit: 44, integration: 44, e2e: 12 };

function list(args) {
  const output = execFileSync('pnpm', args, {
    encoding: 'utf8',
    env: { ...process.env, CITY: process.env.CITY || 'athens' },
    maxBuffer: 64 * 1024 * 1024,
  });
  return JSON.parse(output);
}

// Without --staticParse=false a table counts as one test.
const vitest = (project) =>
  list(['exec', 'vitest', 'list', '--project', project, '--json', '--staticParse=false']).length;

function playwright() {
  const report = list([
    '--filter',
    '@city-notes/web',
    'exec',
    'playwright',
    'test',
    '--list',
    '--reporter=json',
  ]);
  const count = (suite) =>
    (suite.specs ?? []).reduce((sum, spec) => sum + spec.tests.length, 0) +
    (suite.suites ?? []).reduce((sum, child) => sum + count(child), 0);
  return report.suites.reduce((sum, suite) => sum + count(suite), 0);
}

const counts = { unit: vitest('unit'), integration: vitest('integration'), e2e: playwright() };
const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
const rows = [
  ...Object.entries(counts).map(([name, n]) => [name, n, CAPS[name]]),
  ['total', total, TOTAL],
];

for (const [name, n, cap] of rows) {
  console.log(`${n > cap ? 'OVER' : 'ok  '}  ${name}: ${n} of ${cap}`);
}
if (rows.some(([, n, cap]) => n > cap)) {
  console.error('Test budget exceeded. Remove or replace tests; do not fold cases together.');
  process.exit(1);
}
