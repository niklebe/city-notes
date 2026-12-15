// @feature Analysis Evaluation (analysis-evaluation)
// The answer store: every paid model answer is kept, keyed by its inputs, so a run with nothing
// changed makes no calls (spec: Paid calls are never repeated). Errors are never stored.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export type Layer = 'l1' | 'l2';

export type CacheKeyParts = {
  photo: Buffer;
  layer: Layer;
  model: string;
  promptVersion: string;
  taxonomyVersion: string;
  /** Only L2 reads the Remark. */
  remark?: string;
};

export type AnswerCache = {
  get<T>(key: string): T | undefined;
  put(key: string, value: unknown): void;
};

export function cacheKey(p: CacheKeyParts): string {
  return createHash('sha256')
    .update(
      JSON.stringify([
        createHash('sha256').update(p.photo).digest('hex'),
        p.layer,
        p.model,
        p.promptVersion,
        p.taxonomyVersion,
        p.layer === 'l2' ? (p.remark ?? '') : '',
      ]),
    )
    .digest('hex');
}

/** Files in `<dir>/<key>.json`, written the moment an answer arrives. */
export function createFileCache(dir: string): AnswerCache {
  return {
    get(key) {
      try {
        return JSON.parse(readFileSync(path.join(dir, `${key}.json`), 'utf8'));
      } catch {
        return undefined;
      }
    },
    put(key, value) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(path.join(dir, `${key}.json`), JSON.stringify(value));
    },
  };
}

export function createMemoryCache(): AnswerCache {
  const m = new Map<string, string>();
  return {
    get: (key) => (m.has(key) ? JSON.parse(m.get(key)!) : undefined),
    put: (key, value) => void m.set(key, JSON.stringify(value)),
  };
}
