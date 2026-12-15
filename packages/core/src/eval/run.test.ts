// @feature Analysis Evaluation (analysis-evaluation)
// Guards the money: paid answers are never repeated, and the spending limit holds (spec: Paid
// calls are never repeated, Spending limit). Fake adapters count their calls.
import { describe, expect, it } from 'vitest';
import type { JudgeModel, TriageModel } from '../analysis/types';
import { ATTRIBUTE_IDS } from '../taxonomy';
import { createMemoryCache } from './cache';
import { runEvaluation, type RunCase, type RunOptions } from './run';

function fakes(costUsd: number) {
  const calls = { l1: 0, l2: 0 };
  const l1: TriageModel = {
    id: 'fake-l1',
    async triage() {
      calls.l1++;
      return {
        model: 'fake-l1',
        calibrated: true,
        problemVisible: true,
        family: 'surface',
        attributes: Object.fromEntries(ATTRIBUTE_IDS.map((a) => [a, 'no'])),
        facesVisible: false,
        platesVisible: false,
        confidences: { problem_visible: 0.9 },
        raw: {},
        usage: { inputTokens: 1, outputTokens: 1 },
        costUsd,
      } as never;
    },
  };
  const judge = (promptVersion: string): JudgeModel => ({
    id: 'fake-l2',
    promptVersion,
    async judge() {
      calls.l2++;
      return {
        model: 'fake-l2',
        output: { category: 'pothole' },
        raw: {},
        usage: { inputTokens: 1, outputTokens: 1 },
        costUsd,
      } as never;
    },
  });
  return { calls, l1, judge };
}

const cases: RunCase[] = ['a', 'b', 'c'].map((id) => ({ id, jpeg: Buffer.from(`photo-${id}`) }));

const options = (f: ReturnType<typeof fakes>, over: Partial<RunOptions> = {}): RunOptions => ({
  l1: { model: f.l1, promptVersion: 'l1p' },
  l2: f.judge('l2p-1'),
  l2PromptVersion: 'l2p-1',
  taxonomyVersion: 'tax',
  l1High: 0.85,
  cache: createMemoryCache(),
  maxUsd: 1,
  ...over,
});

describe('Evaluation Run never repeats a paid call', () => {
  it('reuses every answer, and calls only L2 again after an L2 prompt version change', async () => {
    const f = fakes(0.001);
    const o = options(f);
    await runEvaluation(cases, o);
    expect(f.calls).toEqual({ l1: 3, l2: 3 });

    await runEvaluation(cases, o);
    expect(f.calls).toEqual({ l1: 3, l2: 3 });

    await runEvaluation(cases, { ...o, l2: f.judge('l2p-2'), l2PromptVersion: 'l2p-2' });
    expect(f.calls).toEqual({ l1: 3, l2: 6 });
  });

  it('refuses when the estimate is over the limit, and stops calling once it is spent', async () => {
    const f = fakes(0.5);
    const refused = await runEvaluation(cases, options(f, { maxUsd: 0.0001 }));
    expect(refused.status).toBe('refused');
    expect(f.calls).toEqual({ l1: 0, l2: 0 });

    // Each call costs 0.5 against a limit of 0.6: one at a time, the third call is never made.
    const done = await runEvaluation(cases, options(f, { maxUsd: 0.6, concurrency: 1 }));
    expect(f.calls.l1 + f.calls.l2).toBe(2);
    expect(done.status === 'done' && done.cases.some((c) => c.notRun)).toBe(true);
  });
});
