// @feature Design Review (public-visual-design)
// What every part of the design review capture shares: the City Entry, the host env of the
// review stack, and where the evidence goes (design-review/<date>/ at the repo root, or
// REVIEW_OUT).
import path from 'node:path';
import { resolveCity } from '@city-notes/core/city';
import { envExample } from '../playwright.config';

export const env = envExample as Record<string, string>;
export const city = resolveCity(env.CITY);

const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD, local time
export const OUT = path.resolve(
  process.env.REVIEW_OUT ?? path.resolve(import.meta.dirname, '../../../design-review', today),
);

/** REVIEW_SCREENS=wall,details captures only those screens; unset captures all. */
const only = process.env.REVIEW_SCREENS?.split(',')
  .map((s) => s.trim())
  .filter(Boolean);
export const wanted = (screen: string) => !only?.length || only.includes(screen);
