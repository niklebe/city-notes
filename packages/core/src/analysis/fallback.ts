// @feature City Note Analysis (city-note-analysis)
// L1 with a fallback: if the primary (Jev) fails, the fallback (Haiku) answers the same
// questions. If both fail, L1 is "not checked" and L2 still runs (spec: provider outage).
import { ModelError, type ModelImage, type TriageModel, type TriageResult } from './types';

export type TriageOutcome =
  | { ok: true; result: TriageResult; usedFallback: boolean; primaryError?: ModelError }
  | { ok: false; errors: ModelError[] };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function triageWithFallback(
  primary: TriageModel,
  fallback: TriageModel | null,
  image: ModelImage,
  opts: { primaryAttempts?: number; backoffMs?: number } = {},
): Promise<TriageOutcome> {
  const attempts = opts.primaryAttempts ?? 2;
  let lastPrimary: ModelError | undefined;
  for (let i = 0; i < attempts; i++) {
    try {
      return { ok: true, result: await primary.triage(image), usedFallback: false };
    } catch (err) {
      lastPrimary = err instanceof ModelError ? err : new ModelError('transient', String(err));
      const retryable = lastPrimary.kind === 'transient' || lastPrimary.kind === 'rate-limit';
      if (!retryable) break;
      if (i < attempts - 1) await sleep((opts.backoffMs ?? 1000) * 2 ** i);
    }
  }
  if (!fallback) return { ok: false, errors: [lastPrimary!] };
  try {
    return {
      ok: true,
      result: await fallback.triage(image),
      usedFallback: true,
      primaryError: lastPrimary,
    };
  } catch (err) {
    const e = err instanceof ModelError ? err : new ModelError('transient', String(err));
    return { ok: false, errors: [lastPrimary!, e] };
  }
}
