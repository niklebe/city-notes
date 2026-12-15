// @feature Design Review (public-visual-design)
// After a capture: gather every shot's measurements into OUT/measurements.json, with a summary
// of what to look at first, and remove the seeded rows.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { city, env, OUT } from './context';
import { reviewSeeder } from './seed';
import type { Measurement } from './shoot';

const id = (m: Measurement) => `${m.screen}/${m.lang}-${m.theme}-${m.width}`;

export default async function globalTeardown() {
  const seeder = reviewSeeder(env, city);
  try {
    await seeder.reset();
  } finally {
    await seeder.close();
  }
  if (!existsSync(OUT)) return;

  const shots: Measurement[] = [];
  for (const screen of readdirSync(OUT, { withFileTypes: true })) {
    // design/ holds the layers for FigCraft (REVIEW_DESIGN), not measurements.
    if (!screen.isDirectory() || screen.name === 'design') continue;
    for (const f of readdirSync(path.join(OUT, screen.name)))
      if (f.endsWith('.json'))
        shots.push(JSON.parse(readFileSync(path.join(OUT, screen.name, f), 'utf8')));
  }
  shots.sort((a, b) => id(a).localeCompare(id(b)));

  const axe: Record<string, { impact: string | null; help: string; shots: string[] }> = {};
  for (const m of shots)
    for (const v of m.axe)
      (axe[v.id] ??= { impact: v.impact, help: v.help, shots: [] }).shots.push(id(m));

  const summary = {
    shots: shots.length,
    failedToPrepare: shots.filter((m) => m.prepareError).map((m) => `${id(m)}: ${m.prepareError}`),
    httpErrors: shots
      .filter((m) => m.status && m.status >= 400)
      .map((m) => `${id(m)}: ${m.status}`),
    overflow: shots.filter((m) => m.overflow).map((m) => id(m)),
    smallTargets: shots
      .filter((m) => m.smallTargets.length)
      .map((m) => `${id(m)}: ${m.smallTargets.length}`),
    axe,
    consoleErrors: shots.filter((m) => m.consoleErrors.length).map((m) => id(m)),
    repeatedLoads: shots.filter((m) => m.loads > 1).map((m) => `${id(m)}: ${m.loads}`),
  };
  writeFileSync(
    path.join(OUT, 'measurements.json'),
    JSON.stringify(
      { generatedAt: new Date().toISOString(), city: city.id, summary, shots },
      null,
      2,
    ),
  );
  console.log(`design review evidence: ${OUT}`);
}
