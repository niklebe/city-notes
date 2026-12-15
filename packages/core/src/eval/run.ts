// @feature Analysis Evaluation (analysis-evaluation)
// An Evaluation Run: every Case goes through L1 (Attributes), the skip rule, then L2 (Category),
// with the same adapters as the worker. Answers come from the cache when the inputs are
// unchanged; calls stop once the spending limit is spent (design D2, D5, D6).
import type { JudgeModel, JudgementResult, TriageModel, TriageResult } from '../analysis/types';
import { ModelError } from '../analysis/types';
import { isConfidentNoProblem } from '../pipeline/triage';
import type { AttributeId, AttributeValue } from '../taxonomy';
import { cacheKey, type AnswerCache, type CacheKeyParts } from './cache';
import { createBudget, estimateUsd, type Plan } from './budget';

export type RunCase = {
  id: string;
  /** The analysis JPEG, as the worker would send it. */
  jpeg: Buffer;
  remark?: string;
};

export type L1Setup = { model: TriageModel; promptVersion: string };

export type RunOptions = {
  l1: L1Setup;
  l2: JudgeModel;
  l2PromptVersion: string;
  taxonomyVersion: string;
  /** The worker's `L1_HIGH_CONFIDENCE`. */
  l1High: number;
  cache: AnswerCache;
  maxUsd: number;
  concurrency?: number;
};

type Stored<T> = Omit<T, 'raw'>;
export type L1Answer = Stored<TriageResult>;
export type L2Answer = Stored<JudgementResult>;

export type CaseOutcome = {
  id: string;
  /** Category from L2, or `unclassifiable` when L1 skipped it. */
  category?: string;
  attributes?: Record<AttributeId, AttributeValue>;
  /** True when the skip rule ended the Case at L1. */
  skippedL2: boolean;
  /** Layers whose answer came from a call, not the cache. */
  called: ('l1' | 'l2')[];
  costUsd: number;
  errors: string[];
  /** True when the spending limit stopped a call this Case needed. */
  notRun: boolean;
};

export type RunOutcome =
  | { status: 'refused'; plan: Plan; estimateUsd: number }
  | {
      status: 'done';
      plan: Plan;
      estimateUsd: number;
      spentUsd: number;
      calls: Plan;
      cases: CaseOutcome[];
    };

const keyOf = (o: RunOptions, c: RunCase, layer: 'l1' | 'l2'): string => {
  const parts: CacheKeyParts =
    layer === 'l1'
      ? {
          photo: c.jpeg,
          layer,
          model: o.l1.model.id,
          promptVersion: o.l1.promptVersion,
          taxonomyVersion: o.taxonomyVersion,
        }
      : {
          photo: c.jpeg,
          layer,
          model: o.l2.id,
          promptVersion: o.l2PromptVersion,
          taxonomyVersion: o.taxonomyVersion,
          remark: c.remark,
        };
  return cacheKey(parts);
};

/** Counts the calls the cache cannot answer. Every L1 miss is assumed to need L2 too (D6). */
export function planRun(cases: RunCase[], o: RunOptions): Plan {
  const plan: Plan = { l1Calls: 0, l2Calls: 0 };
  for (const c of cases) {
    const l1 = o.cache.get<L1Answer>(keyOf(o, c, 'l1'));
    if (!l1) plan.l1Calls++;
    const needsL2 = !l1 || !isConfidentNoProblem(l1, o.l1High);
    if (needsL2 && !o.cache.get(keyOf(o, c, 'l2'))) plan.l2Calls++;
  }
  return plan;
}

const strip = <T extends { raw?: unknown }>(r: T): Stored<T> => {
  const { raw: _raw, ...rest } = r;
  return rest;
};

export async function runEvaluation(
  cases: RunCase[],
  o: RunOptions,
  onCase?: (done: CaseOutcome, n: number) => void,
): Promise<RunOutcome> {
  const plan = planRun(cases, o);
  const estimate = estimateUsd(plan, { l1: o.l1.model.id, l2: o.l2.id });
  if (estimate > o.maxUsd) return { status: 'refused', plan, estimateUsd: estimate };

  const budget = createBudget(o.maxUsd);
  const calls: Plan = { l1Calls: 0, l2Calls: 0 };
  const results: CaseOutcome[] = new Array(cases.length);

  async function runCase(c: RunCase): Promise<CaseOutcome> {
    const out: CaseOutcome = {
      id: c.id,
      skippedL2: false,
      called: [],
      costUsd: 0,
      errors: [],
      notRun: false,
    };

    // L1: the Attributes (and the input of the skip rule).
    const k1 = keyOf(o, c, 'l1');
    let l1 = o.cache.get<L1Answer>(k1);
    if (!l1) {
      if (budget.exhausted()) out.notRun = true;
      else {
        try {
          calls.l1Calls++;
          const r = await o.l1.model.triage({ jpeg: c.jpeg });
          budget.add(r.costUsd);
          out.costUsd += r.costUsd;
          out.called.push('l1');
          l1 = strip(r);
          o.cache.put(k1, l1);
        } catch (err) {
          out.errors.push(
            `L1: ${err instanceof ModelError ? `${err.kind}: ` : ''}${(err as Error).message}`,
          );
        }
      }
    }
    if (l1) out.attributes = l1.attributes;

    if (l1 && isConfidentNoProblem(l1, o.l1High)) {
      out.skippedL2 = true;
      out.category = 'unclassifiable';
      return out;
    }

    // L2: the Category.
    const k2 = keyOf(o, c, 'l2');
    const l2 = o.cache.get<L2Answer>(k2);
    if (l2) {
      out.category = l2.output.category;
    } else if (budget.exhausted()) {
      out.notRun = true;
    } else {
      try {
        calls.l2Calls++;
        const r = await o.l2.judge({ jpeg: c.jpeg, remark: c.remark });
        budget.add(r.costUsd);
        out.costUsd += r.costUsd;
        out.called.push('l2');
        o.cache.put(k2, strip(r));
        out.category = r.output.category;
      } catch (err) {
        out.errors.push(
          `L2: ${err instanceof ModelError ? `${err.kind}: ` : ''}${(err as Error).message}`,
        );
      }
    }
    return out;
  }

  let next = 0;
  let finished = 0;
  const worker = async () => {
    while (next < cases.length) {
      const i = next++;
      results[i] = await runCase(cases[i]!);
      onCase?.(results[i]!, ++finished);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, o.concurrency ?? 2) }, worker));

  return {
    status: 'done',
    plan,
    estimateUsd: estimate,
    spentUsd: budget.spentUsd,
    calls,
    cases: results,
  };
}
