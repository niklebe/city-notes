// @feature Analysis Evaluation (analysis-evaluation)
// The Markdown report of an Evaluation Run, and the `results.json` it is made from.
import type { Plan } from './budget';
import { changedCases, scoreRun, type CaseRecord, type Scores } from './score';

export type ResultsFile = {
  version: 1;
  createdAt: string;
  city: string;
  taxonomyVersion: string;
  models: { l1: string; l2: string };
  promptVersions: { l1: string; l2: string };
  l1High: number;
  spentUsd: number;
  estimateUsd: number;
  limitUsd: number;
  calls: Plan;
  cases: CaseRecord[];
};

const pct = (x: number | null) => (x === null ? 'n/a' : `${(x * 100).toFixed(1)}%`);
const usd = (x: number) => `$${x.toFixed(4)}`;
const delta = (cur: number | null, prev: number | null) =>
  cur === null || prev === null
    ? ''
    : ` (${cur >= prev ? '+' : ''}${((cur - prev) * 100).toFixed(1)} pts)`;

function scoreTables(s: Scores, prev?: Scores): string[] {
  const out: string[] = [];
  out.push(
    `Cases scored: **${s.n}**`,
    '',
    `- Category accuracy: **${pct(s.categoryAccuracy)}**${delta(s.categoryAccuracy, prev?.categoryAccuracy ?? null)}`,
    `- Origin accuracy: **${pct(s.originAccuracy)}**${delta(s.originAccuracy, prev?.originAccuracy ?? null)}`,
    '',
  );
  if (s.categories.length) {
    out.push(
      '| Category | Support | Predicted | Precision | Recall |',
      '|---|---:|---:|---:|---:|',
    );
    for (const c of s.categories)
      out.push(
        `| ${c.category} | ${c.support} | ${c.predicted} | ${pct(c.precision)} | ${pct(c.recall)} |`,
      );
    out.push('');
  }
  if (s.confusions.length) {
    out.push('Most frequent confusions (expected → answered):', '');
    for (const c of s.confusions) out.push(`- ${c.expected} → ${c.got}: ${c.count}`);
    out.push('');
  }
  if (s.attributes.length) {
    out.push(
      '| Attribute | Cases | Unsure | Agreement | "yes" precision | "yes" recall |',
      '|---|---:|---:|---:|---:|---:|',
    );
    const before = new Map(prev?.attributes.map((a) => [a.attribute, a]));
    for (const a of s.attributes)
      out.push(
        `| ${a.attribute} | ${a.n} | ${a.unsure} | ${pct(a.agreement)}${delta(a.agreement, before.get(a.attribute)?.agreement ?? null)} | ${pct(a.yesPrecision)} | ${pct(a.yesRecall)} |`,
      );
    out.push('');
  }
  return out;
}

export function renderReport(run: ResultsFile, previous?: ResultsFile): string {
  const now = scoreRun(run.cases);
  const before = previous ? scoreRun(previous.cases) : undefined;
  const checked = run.cases.filter((c) => c.checked).length;
  const lines: string[] = [
    `# Evaluation Run, ${run.city}, ${run.createdAt}`,
    '',
    `- L1: \`${run.models.l1}\`, prompt \`${run.promptVersions.l1}\``,
    `- L2: \`${run.models.l2}\`, prompt \`${run.promptVersions.l2}\``,
    `- Taxonomy: \`${run.taxonomyVersion}\`; skip rule at L1_HIGH_CONFIDENCE ${run.l1High}`,
    `- Cases: ${run.cases.length} (${checked} checked, ${run.cases.length - checked} unchecked)`,
    `- Calls this run: ${run.calls.l1Calls} L1, ${run.calls.l2Calls} L2; spent ${usd(run.spentUsd)} of ${usd(run.limitUsd)} (estimate ${usd(run.estimateUsd)})`,
  ];
  if (previous) lines.push(`- Compared with the run of ${previous.createdAt}`);
  lines.push('', '## Checked Cases (accuracy)', '');
  lines.push(
    ...(now.checked.n || checked
      ? scoreTables(now.checked, before?.checked)
      : ['No checked Cases.', '']),
  );
  lines.push('## Unchecked Cases (agreement with the stored Analysis)', '');
  lines.push(
    ...(now.drift.n
      ? scoreTables(now.drift, before?.drift)
      : ['No unchecked Cases with stored values.', '']),
  );

  const notRun = run.cases.filter((c) => c.notRun || c.errors.length);
  if (notRun.length) {
    lines.push('## Not run or failed', '');
    for (const c of notRun)
      lines.push(
        `- ${c.id}: ${c.notRun ? 'spending limit reached' : ''}${c.notRun && c.errors.length ? '; ' : ''}${c.errors.join('; ')}`,
      );
    lines.push('');
  }

  if (previous) {
    const changes = changedCases(previous.cases, run.cases);
    lines.push('## Changed since the earlier run', '');
    if (!changes.length) lines.push('No Case changed.', '');
    else {
      lines.push('| Case | Answer | Before | Now | |', '|---|---|---|---|---|');
      for (const c of changes)
        lines.push(`| ${c.id} | ${c.what} | ${c.from ?? '-'} | ${c.to ?? '-'} | ${c.verdict} |`);
      lines.push('');
    }
  }
  return lines.join('\n');
}

/** The few lines printed after a run. */
export function summarise(run: ResultsFile): string {
  const s = scoreRun(run.cases).checked;
  return [
    `Cases ${run.cases.length}; checked scored ${s.n}; Category accuracy ${pct(s.categoryAccuracy)}, Origin accuracy ${pct(s.originAccuracy)}`,
    `Calls ${run.calls.l1Calls} L1 + ${run.calls.l2Calls} L2; spent ${usd(run.spentUsd)}`,
  ].join('\n');
}
