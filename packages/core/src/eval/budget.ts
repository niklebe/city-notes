// @feature Analysis Evaluation (analysis-evaluation)
// The estimate shown before a run and the spending limit enforced during it (design D6).
import { costOf } from '../analysis/anthropic';

/**
 * Per-call token estimates, from the recorded fixtures' `usage` in `src/analysis/__fixtures__/`
 * (one photo, rounded up; L2 with a Remark is a few hundred tokens more).
 */
export const TOKENS = {
  l1: { input: 3400, output: 160 },
  l2: { input: 4700, output: 400 },
} as const;

/**
 * Jev, per photo: two requests at 1 credit each on the thejevai.com gateway ($10 per 100,000
 * credits = $0.0002), or about 2,000 input tokens at $0.042 per million direct. Rounded up.
 */
export const JEV_USD_PER_CALL = 0.0003;

const isJev = (model: string) => /jev/i.test(model);

/** Anthropic price list first; an unlisted model is priced like Sonnet, so the estimate errs high. */
function priceOf(model: string, layer: 'l1' | 'l2'): number {
  if (isJev(model)) return JEV_USD_PER_CALL;
  const t = TOKENS[layer];
  return costOf(model, t.input, t.output) || costOf('claude-sonnet-5-5', t.input, t.output);
}

export type Plan = { l1Calls: number; l2Calls: number };

export function estimateUsd(plan: Plan, models: { l1: string; l2: string }): number {
  return plan.l1Calls * priceOf(models.l1, 'l1') + plan.l2Calls * priceOf(models.l2, 'l2');
}

/** Cost actually spent, summed from each result's `costUsd`. */
export function createBudget(limitUsd: number) {
  let spent = 0;
  return {
    limitUsd,
    add(costUsd: number) {
      spent += costUsd;
    },
    get spentUsd() {
      return spent;
    },
    exhausted: () => spent >= limitUsd,
  };
}
